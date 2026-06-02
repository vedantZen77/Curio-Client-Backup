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
                    // console.log("Cascade anticipation started before");

                    // If it's anticipating, set that state.
                    if ( currentSymbolAnticipationIDs.length > 0 ) {
                    // console.log("Cascade anticipation started inside");
                        this.applyStateWithStaticHandling(
                            symbol,
                            x,
                            this._config.anticipatedState,
                            "AnticipateStart"
                        );

                        // Otherwise, if we set a non-anticipating state, set it to that.
                    } else if ( this._config.nonAnticipatedState !== undefined ) {
                    // console.log("Cascade anticipation started else");
                        this.applyStateWithStaticHandling(
                            symbol,
                            x,
                            this._config.nonAnticipatedState,
                            "NonAnticipatedStart"
                        );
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
                    // console.log("Cascade anticipation symbols behavior before")
                    if ( currentSymbolAnticipationIDs.length > 0 && this._config.outroState !== undefined ) {
                    // console.log("Cascade anticipation symbols behavior inside")
                        this.applyStateWithStaticHandling(
                            symbol,
                            x,
                            this._config.outroState,
                            "OutroState"
                        );

                        // Otherwise set it back to static.
                    } else {
                    // console.log("Cascade anticipation symbols behavior else ");
                        this.applyStateWithStaticHandling(
                            symbol,
                            x,
                            Zen.Slots.SymbolAnimationStates.STATIC,
                            "CascadeCompleteReset"
                        );
                    }
                }
            }

            return true;
        }

        private applyStateWithStaticHandling(
            symbol: Zen.Slots.IDisplaySymbol,
            columnIndex: number,
            requestedState: string,
            logReason: string
        ): void {
            if ( !symbol || !requestedState ) {
                return;
            }

            if ( this.isStaticState( requestedState ) ) {
                // console.log("Inside static state")
                this.applyHeightAwareStaticState( symbol, columnIndex, requestedState, logReason );
            } else {
                symbol.setAnimationState( requestedState );
            }
        }

        private isStaticState( state: string ): boolean {
            return (
              state === "static" ||
              state === Zen.Slots.SymbolAnimationStates.STATIC ||
              state === "win" ||
              state === Zen.Slots.SymbolAnimationStates.WIN ||
              state === "nonwin" ||
              state === Zen.Slots.SymbolAnimationStates.NONWIN
            );
        }

        private applyHeightAwareStaticState(
            symbol: Zen.Slots.IDisplaySymbol,
            columnIndex: number,
            requestedState: string,
            logReason: string
        ): void {
            const currentState = symbol.getAnimationState ? symbol.getAnimationState() : "";
            let appliedState = requestedState;

            const existingHeightState = currentState.match( /^Height([2-8])$/ );
            if ( existingHeightState ) {
                appliedState = currentState;
            } else {
                const symbolContent = symbol.symbolContent;
                let hasHeightStates = false;
                if ( symbolContent?.animationStates ) {
                    for ( let height = 2; height <= 8; height++ ) {
                        if ( symbolContent.animationStates["Height" + height] ) {
                            hasHeightStates = true;
                            break;
                        }
                    }
                }

                if ( hasHeightStates ) {
                    const reelHeights = Zen.DataManager.getValue<number[]>(
                        Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS
                    );
                    if ( Array.isArray( reelHeights ) ) {
                        const symbolHeight = ( reelHeights[columnIndex] !== undefined ) ? reelHeights[columnIndex] : 4;
                        const clampedHeight = Math.max( 2, Math.min( 8, symbolHeight ) );
                        const heightStateName = "Height" + clampedHeight;
                        if ( symbolContent?.animationStates?.[heightStateName] ) {
                            appliedState = heightStateName;
                        }
                    }
                }
            }

            // console.log(
            //     "[CascadeAnticipationSymbolsBehavior] STATIC_REQUEST",
            //     "| Reason:", logReason,
            //     "| Symbol:", symbol.symbolName,
            //     "| Column:", columnIndex,
            //     "| Requested:", requestedState,
            //     "| Applied:", appliedState
            // );

            symbol.setAnimationState( appliedState );
        }
    }
}