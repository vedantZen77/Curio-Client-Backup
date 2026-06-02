module Game {

    /**
     * Updates symbol animation states for cascade anticipating symbols.
     */
    export class CascadeAnticipationSymbolsBehavior extends Zen.BaseBehavior {

        /**
         * Reference to the symbol matrix to update.
         */
        private _symbolMatrix: Zen.Slots.ISymbolMatrix;

        /**
         * Whether this anticipation is currently active.
         */
        private _anticipationActive: boolean = false;

        /**
         * The default string prefix to the vis area column names.
         */
        private readonly _visAreaColumnPrefix: string = "symbolGroup_visAreaColumn_";

        /**
         * In FreeSpins, there is only retrigger anticipation on the top reel.
         * Tis is the string prefix to the vis area column names.
         */
        private readonly _vizAreaBonusGroupColumnPrefix: string = "symbolGroup_bonusReelIndex_";

        /**
         * Casted config instance for local references.
         */
        protected _config: CascadeAnticipationSymbolsBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: CascadeAnticipationSymbolsBehaviorConfig ) {
            super( config );
            this._config = config as CascadeAnticipationSymbolsBehaviorConfig;
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Sub to start and end messages.
            this.subscribeAll( this._config.anticipationStartedMessages, this.onStarted.bind( this ) );
            this.subscribeAll( this._config.anticipationCompletedMessages, this.onCompleted.bind( this ) );

            // Grab the matrix reference.
            this._symbolMatrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrix );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new CascadeAnticipationSymbolsBehavior( this._config );
        }

        /**
         * Handles the starting of cascade symbol anticipation.
         * @param message The triggering message object. Unused.
         */
        private onStarted( message: Zen.IMessage ): boolean {

            // Return if anticipation was already running.
            if ( this._anticipationActive ) {
                zenDiagnostics.warn( "CascadeAnticipationSymbolsBehavior.onStarted: Attempted to start cascade anticipation when it was already running." );
                return true;
            }

            // Return if not loaded.
            const isLoaded: boolean = this._config.assetDependencies.every(
                ( dependency ) => Zen.AssetManager.isAssetSetLoaded( dependency )
            ) ?? true;
            if ( !isLoaded ) {
                return true;
            }

            // Conditions passed, so activate anticipation.
            this._anticipationActive = true;

            // Update all matrix symbols to their respective animation states.
            for ( let x = 0; x < this._symbolMatrix.size.x; x++ ) {
                for ( let y = 0; y < this._symbolMatrix.size.y; y++ ) {
                    const cell = this._symbolMatrix.getCellAt2d( x, y );
                    const symbol = cell.getSymbol();

                    // Exploded symbols will be undefined, so skip past them.
                    if ( symbol === undefined ) {
                        continue;
                    }

                    const currentSymbolAnticipationIDs = this.getSymbolAnticipationIDs( x, y );

                    // If it's anticipating, set that state.
                    if ( currentSymbolAnticipationIDs.length > 0 ) {
                        symbol.setAnimationState( this._config.anticipatedState );

                        // Otherwise, if we set a non-anticipating state, set it to that.
                    } else if ( this._config.nonAnticipatedState !== undefined ) {
                        symbol.setAnimationState( this._config.nonAnticipatedState );
                    }
                }
            }

            return true;
        }

        /**
         * Returns the anticipation IDs for the provided symbol, if any exist.
         *
         * @param x The x-location of the symbol to get anticipation IDs for.
         * @param y The y-location of the symbol to get anticipation IDs for.
         * @returns The anticipation IDs.
         */
        private getSymbolAnticipationIDs( x: number, y: number ): string[] {
            const symbolAnticipationMap = Zen.DataManager.getValue<Zen.Dictionary<string[][]>>( Zen.Slots.AnticipationData.SYMBOLS );
            let isInFreeSpins: boolean = Zen.DataManager.getValue( General.Data.IS_IN_FREESPINS );
            let prefix: string = ( isInFreeSpins ) ? this._vizAreaBonusGroupColumnPrefix : this._visAreaColumnPrefix;
            return symbolAnticipationMap?.[prefix + x.toString()]?.[y];
        }

        /**
         * Handles the completion of cascade symbol anticipation.
         * @param message The triggering message object. Unused.
         */
        private onCompleted( message: Zen.IMessage ): boolean {

            // Return if anticipation wasn't active. There's nothing to complete.
            if ( !this._anticipationActive ) {
                return true;
            }

            // Deactivate anticipation.
            this._anticipationActive = false;

            // Update all matrix symbols to their respective animation states.
            for ( let x = 0; x < this._symbolMatrix.size.x; x++ ) {
                for ( let y = 0; y < this._symbolMatrix.size.y; y++ ) {
                    const cell = this._symbolMatrix.getCellAt2d( x, y );
                    const symbol = cell.getSymbol();

                    // Exploded symbols will be undefined, so skip past them.
                    if ( symbol === undefined ) {
                        continue;
                    }

                    // Determine what anticipations are active on the given symbol.
                    const currentSymbolAnticipationIDs = this.getSymbolAnticipationIDs( x, y );

                    // If the symbol was anticipating and we defined an outro state, set that state.
                    if ( currentSymbolAnticipationIDs.length > 0 && this._config.outroState !== undefined ) {
                        symbol.setAnimationState( this._config.outroState );

                        // Otherwise set it back to static.
                    } else {
                        symbol.setAnimationState( Zen.Slots.SymbolAnimationStates.STATIC );
                    }
                }
            }

            return true;
        }
    }
}