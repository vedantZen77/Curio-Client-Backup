module Game {

    /**
     * Sends out certain messages as reels land which are meant to be anticipated.
     */
    export class AnticipationControllerBehavior extends Zen.BaseBehavior {

        // Indicates if the required asset sets were loaded at the start of anticipation for the current spin.
        private _requiredAssetsLoaded: boolean;

        private _anticipationActive: boolean = false;
        private _anticipationIdMap: Zen.NumericDictionary<string[]> = {};
        private _nextReelIndexToLand: number;
        private _matrix: Zen.Slots.ISymbolMatrix;
        private readonly _visAreaColumnPrefix: string = "symbolGroup_visAreaColumn_";
        private readonly _animatorPrefix: string = "Animator_";

        /**
         * Casted behavior config.
         */
        protected _config: AnticipationControllerBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         *
         * @param config The configuration to be used for this component.
         */
        public constructor( config: AnticipationControllerBehaviorConfig ) {
            super( config );
            this._config = config;

            this.subscribe( Zen.Slots.ReelMessage.SPIN_START, this.onSpinStart.bind( this ) );
            this.subscribe( Zen.Slots.SymbolMessages.ANIMATOR_COMPLETE, this.onSpinAnimatorCompleted.bind( this ) );
            this.subscribeAll(
                [Zen.Slots.ReelMessage.SIGNAL_QUICK_STOP, Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED], this.onQuickStoppedOrQuickSpun.bind( this )
            );
        }

        /**
         * Performs required logic on this behavior before the first update occurs.
         */
        public preupdate(): void {
            super.preupdate();
            this._matrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         *
         * @returns A clone of this behaviour.
         */
        public clone(): Zen.IBehavior {
            return new AnticipationControllerBehavior( this._config as AnticipationControllerBehaviorConfig );
        }

        /**
         * Called when the spin starts.
         *
         * @param message The triggering message.
         */
        private onSpinStart( message: Zen.IMessage ): void {
            this._nextReelIndexToLand = undefined;

            // If the assets have already been loaded, no need to reset the flag here, but if they were explicitly not
            // loaded in time for the previous spin, reset the flag so the determination can be made correctly for the
            // current spin.
            if ( this._requiredAssetsLoaded === false ) {
                this._requiredAssetsLoaded = undefined;
            }
        }

        /**
         * Called each time a spin animator comes to a stop.
         *
         * @param message The triggering message, which should have a parcel of Zen.Slots.ISymbolMatrixAnimator.
         */
        private onSpinAnimatorCompleted( message: Zen.IMessage ): void {

            // Do nothing if quick stop was already requested.
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.SymbolsData.QUICK_STOP_REQUESTED ) === true ) {
                return;
            }

            this.handleAnticipation( message.parcel as Zen.Slots.ISymbolMatrixAnimator );
        }

        private handleAnticipation( justLandedAnimator: Zen.Slots.ISymbolMatrixAnimator | undefined ): void {

            const justLandedReelIndex = justLandedAnimator?.attachedSymbolGroup.groupIndex;
            this._nextReelIndexToLand = ( justLandedReelIndex ?? -1 ) + 1;
            const nextReelAnticipationIds = this.getReelAnticipationIDs( this._nextReelIndexToLand );

            if ( this.shouldSkipAnticipationDueToAssetDependencies( Zen.Utilities.exists( nextReelAnticipationIds ) ) ) {
                return;
            }

            if ( Array.isArray( nextReelAnticipationIds ) && nextReelAnticipationIds.length > 0 ) {
                this._anticipationIdMap[this._nextReelIndexToLand] = nextReelAnticipationIds;

                // If the next reel has anticipation IDs and anticipation is not active, that means anticipation is starting.
                if ( !this._anticipationActive ) {
                    this.postAnticipationMessages( this._config.messages.post.onAnticipationStarted, this._nextReelIndexToLand );

                } else {

                    // justLandedReelIndex can be undefined in this function, but it shouldn't get here if it is.
                    Zen.assertExists( justLandedReelIndex, "justLandedReelIndex" );

                    // If the next reel has anticipation IDs and anticipation was already active, that means anticipation is
                    // completing for the previous reel.
                    this.completeAnticipation( justLandedReelIndex, false );
                    this._anticipationIdMap[justLandedReelIndex] = undefined;
                }

                // Regardless of if anticipation is just starting or not, this reel IS anticipating.
                // Post the generic reel anticipation and per-reel anticipation.
                this.startAnticipation( this._nextReelIndexToLand );

                // Mark that anticipation is now active for future detection.
                this._anticipationActive = true;

            } else if ( this._anticipationActive ) {

                // If the next reel does NOT have anticipation IDs, but anticipation was active, then anticipation has completed.
                this._anticipationActive = false;
                this._anticipationIdMap = {};

                // justLandedReelIndex can be undefined in this function, but it shouldn't get here if it is.
                Zen.assertExists( justLandedReelIndex, "justLandedReelIndex" );

                this.completeAnticipation( justLandedReelIndex, true );
            }
        }

        /**
         * Called to determine if anticipation should be skipped because asset dependencies were not loaded in time.
         * The asset dependency check is delayed until the reel in question is the first reel that analysis indicates
         * should anticipate.
         *
         * @param currentReelShouldAnticipate Whether analysis indicates that the current reel should anticipate.
         */
        private shouldSkipAnticipationDueToAssetDependencies( currentReelShouldAnticipate: boolean ): boolean {

            // If the determination of whether assets were loaded in time has already been made...
            if ( Zen.Utilities.exists( this._requiredAssetsLoaded ) ) {

                // Skip based on that.
                return !this._requiredAssetsLoaded;
            } else {

                // If this reel should anticipate...
                if ( currentReelShouldAnticipate ) {

                    // Make the determination now.
                    this._requiredAssetsLoaded = this._config.assetDependencies?.every(
                        ( dependency ) => Zen.AssetManager.isAssetSetLoaded( dependency )
                    ) ?? true;

                    // And skip based on that.
                    return !this._requiredAssetsLoaded;
                } else {

                    // Don't make the determination yet.  The return value here isn't really important, because
                    // anticipation hasn't started yet, and won't start with this reel, so there's nothing to skip.
                    Zen.assert( !this._anticipationActive, "Shouldn't be here if anticipation is already active." );
                    return false;
                }
            }
        }

        /**
         * Called when quick stop or quick spin are triggered.
         *
         * @param message The message to be processed.
         */
        private onQuickStoppedOrQuickSpun( message: Zen.IMessage ): void {

            // Disable anticipation if it is currently active.
            if ( this._anticipationActive ) {
                this.completeAnticipation( this._nextReelIndexToLand, true );
                Zen.DataManager.setValue( Zen.Slots.GameData.ANTICIPATION_RESULT, undefined );
            }
        }

        /**
         * Posts the provided message codes. If reelIndex is provided, anticipation ID and reel index will be appended to each
         * message code before posting.
         *
         * @param codes The codes to be posted.
         * @param reelIndex The optional reel index.
         */
        private postAnticipationMessages( codes: string[], reelIndex?: number ): void {
            const anticipationIds = ( Zen.Utilities.exists( reelIndex ) ? this._anticipationIdMap[reelIndex] : undefined );

            for ( let code of ( codes ?? [] ) ) {
                Zen.Message.postPriority( code );

                if ( Zen.Utilities.exists( reelIndex ) ) {
                    Zen.Message.postPriority( `${code}:${reelIndex}` );
                }

                if ( Zen.Utilities.exists( anticipationIds ) ) {
                    for ( const anticipationId of anticipationIds ) {
                        Zen.Message.postPriority( `${code}:${anticipationId}` );

                        if ( Zen.Utilities.exists( reelIndex ) ) {
                            Zen.Message.postPriority( `${code}:${anticipationId}:${reelIndex}` );
                        }
                    }
                }
            }
        }

        /**
         * Starts anticipation for a specific reel.
         *
         * @param reelIndex The reel index which is beginning its anticipation. Used in posting start messages.
         */
        private startAnticipation( reelIndex: number ): void {

            this.setAnimatorConfig( reelIndex );

            this.postAnticipationMessages( this._config.messages.post.onAnticipationStartedOnAnyReel );
            this.postAnticipationMessages( this._config.messages.post.onAnticipationStartedOnExplicitReel, reelIndex );

            if ( !Zen.Utilities.exists( this._config.symbolAnimationStates ) ) {
                return;
            }

            for ( let x = 0; x < reelIndex; x++ ) {
                for ( let y = 0; y < this._matrix.size.y; y++ ) {
                    const cell = this._matrix.getCellAt2d( x, y );
                    const symbol = cell.getSymbol();

                    // Determine what anticipations are active on the given symbol for the newly anticipating reel.
                    const priorSymbolAnticipationIDs = this.getSymbolAnticipationIDs( x, y, reelIndex - 1 );
                    const currentSymbolAnticipationIDs = this.getSymbolAnticipationIDs( x, y, reelIndex );
                    const finishedAnticipationIDs = Zen.ArrayUtilities.exclusion( currentSymbolAnticipationIDs, priorSymbolAnticipationIDs );

                    // Apply outros from completed anticipations.
                    for ( const finishedAnticipations of finishedAnticipationIDs ) {
                        const outroAnimationState = this._config.symbolAnimationStates.outroStateByAnticipationType[finishedAnticipations];

                        if ( outroAnimationState !== undefined ) {
                            this.applyStateWithStaticHandling(
                                symbol,
                                x,
                                outroAnimationState,
                                "OutroState"
                            );
                        }
                    }

                    // Skip if the symbol doesn't currently have any anticipations.
                    if ( currentSymbolAnticipationIDs.length === 0 ) {

                        // Apply the non-anticipated state if one was configured.
                        if ( this._config.symbolAnimationStates.nonAnticipatedState !== undefined ) {
                            this.applyStateWithStaticHandling(
                                symbol,
                                x,
                                this._config.symbolAnimationStates.nonAnticipatedState,
                                "NonAnticipatedState"
                            );
                        }

                        // If the symbol now has applicable anticipation IDs but didn't before, begin its anticipation animations.
                        // Also enforce that if this was the most recently landed reel it should start its animations now too.
                    } else if ( priorSymbolAnticipationIDs.length === 0 || x === reelIndex - 1 ) {
                        symbol.setAnimationState( Zen.Slots.SymbolAnimationStates.ANTICIPATE );
                    }
                }
            }
        }

        /**
         * Resolves anticipation which was running on a specific reel.
         *
         * @param reelIndex The reel index which is having its anticipation resolved. Used in posting completion messages and for determining
         *  which anticipation states are being exited by the actively anticipating symbols.
         * @param anticipationFullyCompleting (Optional) If true, anticipation is fully resolving.
         */
        private completeAnticipation( reelIndex: number, anticipationFullyCompleting: boolean = false ): void {
            this.postAnticipationMessages( this._config.messages.post.onAnticipationCompletedOnAnyReel );
            this.postAnticipationMessages( this._config.messages.post.onAnticipationCompletedOnExplicitReel, reelIndex );

            // Bail out if we're not meant to otherwise finalize anticipation.
            if ( !anticipationFullyCompleting ) {
                return;
            }

            this.postAnticipationMessages( this._config.messages.post.onAnticipationCompleted, reelIndex );

            // If the config provided symbol animation states, then ensure we're cleaning up those states.
            if ( !Zen.Utilities.exists( this._config.symbolAnimationStates ) ) {
                return;
            }

            // Iterate to reset the animation state of all cells.
            for ( let x = 0; x < this._nextReelIndexToLand; x++ ) {
                for ( let y = 0; y < this._matrix.size.y; y++ ) {
                    const symbol = this._matrix.getCellAt2d( x, y ).getSymbol();

                    // Determine which anticipations were active on the given symbol based on what was happening on the last reel.
                    const symbolAnticipations = this.getSymbolAnticipationIDs( x, y, reelIndex );
                        // console.log("Inside anticipation before");
                    if ( symbolAnticipations.length === 0 ) {
                        // console.log("Inside anticipation reset");
                        this.applyStateWithStaticHandling(
                            symbol,
                            x,
                            Zen.Slots.SymbolAnimationStates.STATIC,
                            "CompleteAnticipationReset"
                        );
                    }

                    // Apply the configured outro state based on the previously active symbol anticipations.
                    for ( const anticipationID of symbolAnticipations ) {
                        const outroAnimationState = this._config.symbolAnimationStates.outroStateByAnticipationType[anticipationID];
                        if ( outroAnimationState !== undefined ) {
                        // console.log("Inside anticipation reset 2");
                            this.applyStateWithStaticHandling(
                                symbol,
                                x,
                                outroAnimationState,
                                "CompleteAnticipationOutro"
                            );
                        }
                    }
                }
            }
        }

        /**
         * Returns the anticipation IDs for the provided reel index, if any exist.
         *
         * @param reelIndex The reel index to get anticipation IDs for.
         * @returns The anticipation IDs.
         */
        private getReelAnticipationIDs( reelIndex: number ): string[] {
            const anticipationResult = Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.GameData.ANTICIPATION_RESULT );
            return anticipationResult?.[this._visAreaColumnPrefix + reelIndex.toString()];
        }

        /**
         * Returns the anticipation IDs for the provided symbol, if any exist.
         *
         * @param x The x-location of the symbol to get anticipation IDs for.
         * @param y The y-location of the symbol to get anticipation IDs for.
         * @param reelIndex (Optional) If provided, returns only the anticipations for the given symbol that will be active
         *  for the reel at the specified index.
         * @returns The anticipation IDs.
         */
        private getSymbolAnticipationIDs( x: number, y: number, reelIndex?: number ): string[] {
            const symbolAnticipationMap = Zen.DataManager.getValue<Zen.Dictionary<string[][]>>( Zen.Slots.AnticipationData.SYMBOLS );
            const symbolAnticipations = symbolAnticipationMap?.[this._visAreaColumnPrefix + x.toString()]?.[y];

            if ( reelIndex !== undefined ) {
                const reelAnticipations = this.getReelAnticipationIDs( reelIndex );
                return Zen.ArrayUtilities.intersection( symbolAnticipations, reelAnticipations );
            }

            return symbolAnticipations;
        }

        /**
         * Sets the animator config for the provided reel index to the animator config corresponding to the first
         * anticipation id for that reel.
         * @param reelIndex The reel index for which to swap the animator config.
         */
        private setAnimatorConfig( reelIndex: number ): void {

            // Get the first anticipation id applicable to this reel.
            const anticipationId: string = this._anticipationIdMap[reelIndex][0];

            // Find a matrix animator config associated with this anticipation id.
            const newAnimatorConfig = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixSpinAnimatorConfig>(
                Zen.Slots.SymbolsData.ANIMATOR_CONFIG, anticipationId );

            // If there was one available, set the configuration to this animator.
            if ( Zen.Utilities.exists( newAnimatorConfig ) ) {
                this._matrix.getAnimator( this._animatorPrefix + reelIndex )?.swapConfig( newAnimatorConfig );
            }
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

            // Check if this is a Wild or High symbol (Sym0-Sym5) that should use height-based handling
            const isWildOrHighSymbol = this.isWildOrHighSymbol( symbol );

            // For Low and Scatter symbols (Sym6-Sym13), use direct setAnimationState without height-based handling
            if ( !isWildOrHighSymbol ) {
                symbol.setAnimationState( requestedState );
                return;
            }

            // For Wild and High symbols, use height-based handling when the state requires it
            if ( WinSequenceContext.requiresHeightAwareState( requestedState ) ) {
                const overrideState = this.getHeightOverrideState( symbol, columnIndex );
                const appliedState = overrideState ?? requestedState;

                // console.log(
                //     "[StaticDebug][AnticipationController] STATIC_LIKE_REQUEST",
                //     "| Reason:", logReason,
                //     "| Symbol:", symbol.symbolName,
                //     "| Column:", columnIndex,
                //     "| Requested:", requestedState,
                //     "| Applied:", appliedState
                // );

                symbol.setAnimationState( appliedState );
                return;
            }

            symbol.setAnimationState( requestedState );
        }

        /**
         * Checks if the symbol is a Wild or High symbol (Sym0-Sym5).
         * Low symbols (Sym6-Sym11) and Scatter (Sym13) return false.
         *
         * @param symbol The symbol to check.
         * @returns True if the symbol is Wild or High, false otherwise.
         */
        private isWildOrHighSymbol( symbol: Zen.Slots.IDisplaySymbol ): boolean {
            if ( !symbol ) {
                return false;
            }

            const symbolContent = symbol.symbolContent;
            if ( !symbolContent || !symbolContent.animationStates ) {
                return false;
            }

            // Check if any animation state has keys for Wild (Sym0) or High symbols (Sym1-Sym5)
            // The component names are nested inside state objects, e.g., animationStates["static"]["Sym0"]
            const wildAndHighSymbolKeys = ["Sym0", "Sym1", "Sym2", "Sym3", "Sym4", "Sym5"];
            for ( const stateKey in symbolContent.animationStates ) {
                const stateObject = symbolContent.animationStates[stateKey];
                if ( stateObject && typeof stateObject === "object" ) {
                    if ( wildAndHighSymbolKeys.some( ( key ) => stateObject[key] !== undefined ) ) {
                        return true;
                    }
                }
            }
            return false;
        }

        private getHeightOverrideState(
            symbol: Zen.Slots.IDisplaySymbol,
            columnIndex: number
        ): string | undefined {
            if ( !symbol ) {
                return undefined;
            }

            const currentState = symbol.getAnimationState ? symbol.getAnimationState() : "";
            if ( currentState && /^Height([2-8])$/.test( currentState ) ) {
                return currentState;
            }

            const symbolContent = symbol.symbolContent;
            if ( !symbolContent || !symbolContent.animationStates ) {
                return undefined;
            }

            // Height-based animation states should only apply to Wild (Sym0) and High symbols (Sym1-Sym5)
            // Low symbols (Sym6-Sym11) and Scatter (Sym13) should be processed normally without height-based handling
            // Check if this symbol is Wild or a High symbol by checking if any state has keys for these component names
            const wildAndHighSymbolKeys = ["Sym0", "Sym1", "Sym2", "Sym3", "Sym4", "Sym5"];
            let isWildOrHighSymbol = false;
            for ( const stateKey in symbolContent.animationStates ) {
                const stateObject = symbolContent.animationStates[stateKey];
                if ( stateObject && typeof stateObject === "object" ) {
                    if ( wildAndHighSymbolKeys.some( ( key ) => stateObject[key] !== undefined ) ) {
                        isWildOrHighSymbol = true;
                        break;
                    }
                }
            }

            if ( !isWildOrHighSymbol ) {
                // Not a Wild or High symbol (i.e., it's a Low or Scatter symbol), process normally without height-based states
                return undefined;
            }

            let hasHeightStates = false;
            for ( let height = 2; height <= 8; height++ ) {
                if ( symbolContent.animationStates["Height" + height] ) {
                    hasHeightStates = true;
                    break;
                }
            }

            if ( !hasHeightStates ) {
                return undefined;
            }

            const reelHeights = Zen.DataManager.getValue<number[]>(
                Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS
            );

            if ( !Array.isArray( reelHeights ) ) {
                return undefined;
            }

            const symbolHeight = ( reelHeights[columnIndex] !== undefined ) ? reelHeights[columnIndex] : 4;
            const clampedHeight = Math.max( 2, Math.min( 8, symbolHeight ) );
            const heightStateName = "Height" + clampedHeight;

            if ( symbolContent.animationStates[heightStateName] ) {
                return heightStateName;
            }

            return undefined;
        }
    }
}