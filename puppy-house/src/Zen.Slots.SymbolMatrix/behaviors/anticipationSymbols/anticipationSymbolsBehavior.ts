module Zen.Slots {

    /**
     * Sends out certain messages as reels land which are meant to be anticipated.
     */
    export class AnticipationSymbolsBehavior extends TriggerOnMessageBehavior {

        /** Whether or not the behavior considers anticipation to be currently running. */
        private _anticipationActive: boolean = false;
        private _anticipationResult: Dictionary<string[][]>;
        private _previousAnticipationsVisible: string[];
        private _isListeningToShift: boolean = false;

        /** The reel groups which have landed so far. */
        private _landedReelGroups: string[] = [];

        /** Casted behavior config. */
        protected _config: AnticipationSymbolsBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: AnticipationSymbolsBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            this.subscribe( this._config.reelStopMessage, this.onReelStop.bind( this ) );
            this.subscribe( this._config.allReelsStoppedMessage, this.onAllReelsStop.bind( this ) );
            this.subscribeAll( this._config.stopMessages, this.stopAnticipation.bind( this ) );
        }

        /**
         * Triggers the behavior of this component. Expected to trigger when anticipation starts.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Gather anticipation data.
            this._anticipationResult = DataManager.getValue<Dictionary<string[][]>>( AnticipationData.SYMBOLS );

            // Allow the post shift hookup without result, there could be another handler (I.E. SistersOfOz Retrigger)
            if ( !this._isListeningToShift && Utilities.exists( this._config.postShiftAnimationSwap ) ) {
                const matrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );
                matrix.addOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onPostShift.bind( this ) );
                this._isListeningToShift = true;
            }

            // Check the result actually exists, there may be an anticipation system outside 
            // this behavior going on that shares triggers
            if ( !Utilities.exists( this._anticipationResult ) ) {
                return;
            }

            // Start symbol anticipation for all landed reels.
            this._anticipationActive = true;

            this.updateAnticipationForAllReels();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new AnticipationSymbolsBehavior( this._config as AnticipationSymbolsBehaviorConfig );
        }

        /**
         * Handles a reel stop. Saves the landed group name, and anticipates symbols on it if we're already anticipating.
         * @param message The incoming message. Expects an ISymbolMatrixAnimator as the parcel.
         */
        private onReelStop( message: IMessage ): boolean {

            // Cast the parcel as a matrix animator.
            const animator = message.parcel as ISymbolMatrixAnimator;
            if ( !Utilities.exists( animator.attachedSymbolGroup ) ) {
                zenDiagnostics.error( "AnticipationSymbolsBehavior:: reelStopMessage must send an ISymbolMatrixAnimator in the parcel." );
            }

            // Save the name.
            const landedGroupName = animator.attachedSymbolGroup.name ?? undefined;
            if ( Utilities.exists( landedGroupName ) && this._landedReelGroups.indexOf( landedGroupName ) < 0 ) {

                // Add this landed group to the collection.
                this._landedReelGroups.push( landedGroupName );

                // If we're already anticipating, update any applicable symbol anticipations on all reels.
                if ( this._anticipationActive ) {
                    this.updateAnticipationForAllReels();
                }
            }

            return true;
        }

        /**
         * Update symbol anticipation for all landed reels.
         */
        private updateAnticipationForAllReels(): void {

            // Loop through all reels and update them.
            for ( let index = 0; index < this._landedReelGroups.length; index++ ) {
                const groupName = this._landedReelGroups[index];
                const isLatestReel = ( index === this._landedReelGroups.length - 1 );

                this.updateAnticipationForReel( groupName, isLatestReel );
            }

            // Save this anticipation context to compare during the next update.
            this._previousAnticipationsVisible = DataManager.getValue<string[]>( GameData.ANTICIPATIONS_VISIBLE );
        }

        /**
         * Updates the symbol anticipation for a single reel.
         * @param groupName The name of the symbol group to update.
         * @param isNewReel Whether this is a newly landed reel, meaning all symbols on it may need to start anticipating, and none need to stop.
         */
        private updateAnticipationForReel( groupName: string, isNewReel: boolean ): void {

            // Get anticipation info for this reel.
            const reelXIndex: number = Object.keys( this._anticipationResult ).indexOf( groupName );
            const anticipationGroup: string[][] = this._anticipationResult[groupName];
            const anticipationsVisible = DataManager.getValue<string[]>( GameData.ANTICIPATIONS_VISIBLE );

            // Determine if visible anticipations have changed since the previous land.
            const numberPreviousAnticipations: number = this._previousAnticipationsVisible?.length ?? 0;
            const numberCurrentAnticipations: number = anticipationsVisible?.length ?? 0;
            const alreadyRunningAnticipations: string[] = ArrayUtilities.intersection( this._previousAnticipationsVisible, anticipationsVisible );
            const anticipationsChanged: boolean = ( numberPreviousAnticipations !== numberCurrentAnticipations ||
                alreadyRunningAnticipations.length !== numberPreviousAnticipations );

            // Loop through all symbols in this reel.
            for ( let index = 0; index < anticipationGroup.length; index++ ) {
                const symbolCell: string[] = anticipationGroup[index];

                // Skip ahead if this symbol doesn't anticipate.
                if ( symbolCell.length <= 0 ) {
                    continue;
                }

                // Get info about the symbol.
                const hasVisibleAnticipations: boolean = ( ArrayUtilities.intersection( symbolCell, anticipationsVisible ).length > 0 );
                const symbol = SymbolMatrix.getInstance( this._config.symbolMatrixName ).getCellAt2d( reelXIndex, index ).getSymbol();

                // Switch this symbol to anticipation state if anticipation started for it.
                const doSymbolAnticipation: boolean = ( ( isNewReel || anticipationsChanged )
                    && hasVisibleAnticipations
                    && symbol.getAnimationState() !== SymbolAnimationStates.ANTICIPATE );
                if ( doSymbolAnticipation ) {
                    symbol.setAnimationState( SymbolAnimationStates.ANTICIPATE );
                    continue;
                }

                // Switch this symbol out of anticipation state if anticipation has been broken for it.
                const doSymbolIdle: boolean = ( ( !isNewReel && anticipationsChanged )
                    && !hasVisibleAnticipations
                    && symbol.getAnimationState() !== SymbolAnimationStates.IDLE );
                if ( doSymbolIdle ) {
                    symbol.setAnimationState( SymbolAnimationStates.IDLE );
                }
            }
        }

        /**
         * Stops the active anticipation.
         * @param message The incoming message.
         */
        private stopAnticipation( message: IMessage ): boolean {

            // Anticipation is no longer active.
            this._anticipationActive = false;

            // Turn off all anticipation states.
            this.stopAnticipationForAllReels();

            // Clear the landed reels, as this anticipation context is done.
            this._landedReelGroups = [];
            this._anticipationResult = undefined;
            this._previousAnticipationsVisible = undefined;

            return true;
        }

        /**
         * Stops anticipation for all reels and resets symbols to default state.
         */
        private stopAnticipationForAllReels(): void {

            // Do nothing if we weren't anticipating.
            if ( !Utilities.exists( this._anticipationResult ) ) {
                return;
            }

            const symbolGroupNames: string[] = Object.keys( this._anticipationResult );

            // Loop through all reels and reset them.
            for ( const groupName of symbolGroupNames ) {
                const reelXIndex: number = symbolGroupNames.indexOf( groupName );
                const anticipationGroup: string[][] = this._anticipationResult[groupName];

                // Loop through all symbols and reset them if they had any anticipation states.
                for ( let index = 0; index < anticipationGroup.length; index++ ) {
                    const symbolCell: string[] = anticipationGroup[index];
                    if ( symbolCell.length > 0 ) {
                        const symbol = SymbolMatrix.getInstance( this._config.symbolMatrixName ).getCellAt2d( reelXIndex, index ).getSymbol();

                        // Switch back to idle state.
                        if ( symbol.getAnimationState() !== SymbolAnimationStates.IDLE ) {
                            symbol.setAnimationState( SymbolAnimationStates.IDLE );
                        }
                    }
                }
            }
        }

        /**
         * Operation: POST_SHIFT
         * @param params The parameters associated with this operation call.
         */
        private onPostShift( params: ISymbolMatrixShiftOperationParams ): void {

            // Check to see if the shifted cell qualifies for a configured "postShiftAnimationSwap"
            // If an entry for the symbol is present, simply swap to the animation state
            let index;
            if ( params.delta.y > 0 ) {
                index = 0;
            } else if ( params.delta.y < 0 ) {
                index = params.animator.attachedCells.length - 1;
            } else {
                zenDiagnostics.error( "AnticipationSymbolsBehavior:onPostShift Only vertical shifts are currently supported." );
            }

            const affectedCell = params.animator.attachedCells[index];
            const affectedSymbol = affectedCell.getSymbol();
            const swapTo = this._config.postShiftAnimationSwap[affectedSymbol.symbolName];

            // If there is an over ride state, do it now
            if ( Utilities.exists( swapTo ) ) {
                affectedSymbol.setAnimationState( swapTo );
            }
        }

        /**
         * Message: All reels stopped.
         * @param message 
         */
        private onAllReelsStop( message: IMessage ): boolean {

            // If anticipation was actually running, stop listening to the shifts.
            if ( this._isListeningToShift ) {
                const matrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );
                matrix.removeOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onPostShift.bind( this ) );
                this._isListeningToShift = false;
                return true;
            }
            return false;
        }
    }
}