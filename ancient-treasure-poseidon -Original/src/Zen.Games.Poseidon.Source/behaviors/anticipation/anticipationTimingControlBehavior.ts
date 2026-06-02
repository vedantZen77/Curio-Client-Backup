module Game {

    /**
     * AnticipationTimingControlBehavior calculates updated land timings based on anticipation and then switches to them.
     */
    export class AnticipationTimingControlBehavior extends Zen.TriggerOnMessageBehavior {

        private _matrix: Zen.Slots.ISymbolMatrix;
        private _matrixAnimatorNames: string[];

        /**
         * Casted behavior config.
         */
        protected _config: AnticipationTimingControlBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * 
         * @param config The configuration to be used for this component.
         */
        public constructor( config: AnticipationTimingControlBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Get the reference to the applicable symbol matrix.
            this._matrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );
            if ( !Zen.Utilities.exists( this._matrix ) ) {
                zenDiagnostics.error( "AnticipationTimingControlBehavior could not find the symbol matrix named: " + this._config.symbolMatrixName + " when initializing." );
            }

            // Build the names of all matrix animators.
            this._matrixAnimatorNames = [];
            for ( let index: number = 0; index < this._matrix.size.x; ++index ) {
                this._matrixAnimatorNames[index] = this._config.animatorPrefix + index;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         * 
         * @returns A clone of this behavior.
         */
        public clone(): Zen.IBehavior {
            return new AnticipationTimingControlBehavior( this._config );
        }

        /**
         * Clean up the behavior
         */
        public destroy() {
            super.destroy();
            this._config = undefined;
            this._matrixAnimatorNames = undefined;
            this._matrix = undefined;
        }

        /**
         * On anticipation started or any other time altering event, calculate and set the timings.
         * @param userData Optional message parcel data. Not used by this behavior.
         */
        public trigger( userData?: any ): void {

            // Calculate the land timings based on the analyzed anticipation data.
            const timings: number[] = this.calculateLandTimings();

            // If timings is undefined, then there isn't a valid anticipation or timing case to handle. Return.
            if ( timings === undefined ) {
                return;
            }

            // Request a symbol matrix mode change and set the new timings.
            const modeChangeParameters: Zen.Slots.IModeChangeRequest = {
                mode: this._config.symbolMatrixMode,
                symbolMatrixTarget: this._config.symbolMatrixName
            };
            Zen.Message.postPriority( Zen.Slots.SymbolMatrixInputs.REQUEST_MODE_CHANGE, modeChangeParameters );
            const modeTimingParameters: Zen.Slots.ISymbolMatrixSetModeTimingMessageParameters = {
                timings,
                mode: this._config.symbolMatrixMode,
                phase: Zen.Slots.DefaultSymbolMatrixPhases.STOP
            };
            Zen.Message.postPriority( Zen.Slots.SymbolMatrixMode.Messages.Operations.DO_SET_MODE_TIMES, modeTimingParameters );
        }

        /**
         * Calculate the land timings based on the analyzed anticipation data.
         */
        private calculateLandTimings(): number[] {

            // Fetch the anticipation results and see if there is anticipation happening. Return undefined if there is no anticipation.
            const anticipationResult = Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.GameData.ANTICIPATION_RESULT );
            if ( !Zen.Utilities.exists( anticipationResult ) ) {
                return undefined;
            }

            // Get the timing preset group for the current anticipation case. Return undefined if there isn't any.
            const timingPresetGroup: IAnticipationTimingControlTimingPreset[] = this.getMatchingTimingPresetGroup( anticipationResult );
            if ( timingPresetGroup === undefined ) {
                return undefined;
            }

            const symbolGroupInformation = Zen.DataManager.getValue<Zen.Dictionary<Zen.Slots.SymbolGroup[]>>(
                Zen.Slots.SymbolsData.SYMBOL_GROUPS )[this._config.symbolMatrixSymbolGroupSet];
            const timings: number[] = [];
            let currentDelayTotal: number = 0;
            for ( const symbolGroup of symbolGroupInformation ) {

                // Only apply this to the vis area columns. Filter out the top row.
                // Both the left column and horizontal reel have a groupIndex of 0 in the same collection.
                if ( symbolGroup.name.indexOf( "Row" ) >= 0 ) {
                    continue;
                }

                // Search for the appropriate preset for this group, based on whether its conditions pass.
                const preset = this.getMatchingTimingPreset( timingPresetGroup );

                // Pull the symbol group animator and see if it is currently stopping.
                // This will only be possible if swapping the times in the middle of the spin.
                const animator = this._matrix.getAnimator( this._matrixAnimatorNames[symbolGroup.groupIndex] ) as Zen.Slots.SymbolMatrixSpinAnimator;
                if ( animator === undefined || ( animator.isStopped || animator.isStopping ) ) {
                    timings[symbolGroup.groupIndex] = currentDelayTotal;
                    continue;
                }

                const isAnticipatingGroup: boolean = anticipationResult[symbolGroup.name] !== undefined;
                let addedDelay: number = ( isAnticipatingGroup ) ? preset.delay : preset.noHitDelay;
                currentDelayTotal += addedDelay;
                timings[symbolGroup.groupIndex] = currentDelayTotal;
            }
            return timings;

        }

        /**
         * Based off anticipation results, determine the timing preset group to use, if one exists.
         * @param anticipationResult The anticipation analysis result for this spin.
         */
        private getMatchingTimingPresetGroup( anticipationResult: Zen.Dictionary<string[]> ): IAnticipationTimingControlTimingPreset[] {

            // Loop through each timing map to see if it applies.
            for ( const timingMap of this._config.timingMap ) {

                // See if the current anticipation is in this map.
                for ( const anticipationListKey in anticipationResult ) {

                    if ( !anticipationResult.hasOwnProperty( anticipationListKey ) ) {
                        continue;
                    }

                    for ( const anticipationId of anticipationResult[anticipationListKey] ) {

                        // If there was a match, return the information.
                        if ( timingMap.anticipationIDs.indexOf( anticipationId ) >= 0 ) {
                            return this._config.timingPresets[timingMap.timingPresetName];
                        }
                    }
                }
            }

            // No match found, so we don't handle this anticipation case.
            return undefined;
        }

        /**
         * Based off anticipation counts, determine the timing preset to use, if one exists.
         * @param presetGroup The collection of timing presets to look through
         */
        private getMatchingTimingPreset( presetGroup: IAnticipationTimingControlTimingPreset[] ): IAnticipationTimingControlTimingPreset {

            for ( const timingPreset of presetGroup ) {

                // If there is a conditional on this preset, verify it
                if ( Zen.Utilities.exists( timingPreset.conditions ) ) {
                    let conditions = new Zen.Conditional( timingPreset.conditions );
                    if ( !conditions.evaluate() ) {
                        continue;
                    }
                }

                // This is a match!
                return timingPreset;
            }
            zenDiagnostics.error( "AnticipationTimingControlBehavior.getMatchingTimingPreset did not find an expected timing preset! Name is: " + this.name );
            return undefined;
        }
    }

}