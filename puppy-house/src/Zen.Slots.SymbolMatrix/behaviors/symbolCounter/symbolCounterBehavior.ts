module Zen.Slots {

    /**
     * Data for the parcel sent with an out message.
     */
    export interface ISymbolCounterParcel {

        /**
         * The count of the symbol so far.
         */
        symbolCount: number;

        /**
         * The animator that triggered the counting behavior.  When messages are collapsed for
         * quick modes, the animator is omitted, since multiple animators may have contributed
         * to the symbol count.
         */
        animator?: ISymbolMatrixAnimator;

        /**
         * The first pattern in the `patternMatch` array that matched a symbol.  When messages
         * are collapsed for quick modes, this is currently omitted, but it could be tracked
         * and provided in the future if desired.
         */
        firstMatchingPattern?: string;
    }

    /**
     * Return value of the countMatches function.
     */
    interface IMatchCountResult {

        /**
         * The number of symbols matching one of the patterns in the `patternMatch` array.
         */
        symbolCount: number;

        /**
         * The first pattern in the `patternMatch` array that matched a symbol.
         */
        firstMatchingPattern: string;
    }

    /**
     * Counts the number of symbols and posts configurable messages on each sequential occurance.
     */
    export class SymbolCounterBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Values for tracking the number of symbols landed.
         */
        private _currentCount: number = 0;
        private _lastPostedCount: number = 0;

        /**
         * Values for tracking the span of indices on which the target symbol landed for
         * the previous group to see if they aligned if requiresAlignment is true.
         */
        private _previousFirstInstance: number;
        private _previousLastInstance: number;
        private _countingFailed: boolean = false;

        /**
         * The casted config for this behavior
         */
        protected _config: SymbolCounterBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SymbolCounterBehaviorConfig ) {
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

            for ( let resetMessage of this._config.resetMessages ) {
                this.subscribe( resetMessage, this.onResetMessage.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            const animator: ISymbolMatrixAnimator = userData as ISymbolMatrixAnimator;

            // If counting has failed in some capacity previously, don't continue.
            if ( this._countingFailed ) {
                return;
            }

            // If we were configured to limit which groups to target, validate that now.
            if ( this._config.matchedGroups !== undefined && this._config.matchedGroups.indexOf( animator.attachedSymbolGroup.groupIndex ) === -1 ) {
                return;
            }

            // Get a reference to the configured matrix and bail out if the landed animator doesn't exist on the specified matrix.
            const matrix: ISymbolMatrix = SymbolMatrix.getInstance( this._config.symbolMatrixName );
            if ( matrix.getAnimator( animator.name ) === undefined ) {
                return;
            }

            let visibleSymbolIndices: number[];
            let lastVisAreaSymbolIndex: number;

            // If config specified a token to be used for finding the number of symbols that can fit into the visarea of a reel, 
            // then use it to find the heights of each one. This is particularly useful when the symbol sizes are dynamic
            // and may change with various spins.
            if ( this._config.reelHeightsToken ) {
                let allReelHeights: number[] = DataManager.getValue<number[]>( this._config.reelHeightsToken );
                let currentReelHeight = allReelHeights[animator.attachedSymbolGroup.groupIndex];
                lastVisAreaSymbolIndex = currentReelHeight + matrix.padding.y;
            } else {
                lastVisAreaSymbolIndex = matrix.paddedSize.y - matrix.padding.y;
            }

            // Extract the middle indices of the group excluding the padding based on the matrix's padding settings.
            visibleSymbolIndices = animator.attachedSymbolGroup.symbolIndices.slice( matrix.padding.y, lastVisAreaSymbolIndex );

            // Iterate the extrapolated visible indices and get the relevant cells.
            const visibleSymbolGroup: ISymbolMatrixCell[] = [];
            for ( const symbolIndex of visibleSymbolIndices ) {
                visibleSymbolGroup.push( matrix.getCellAt( symbolIndex, true ) );
            }

            // Check for alignment and bail out if it failed.
            if ( !this.checkAlignment( visibleSymbolGroup ) ) {
                return;
            }

            // Decide whether the output messages should be collapsed based on quick reel cases
            const isQuickStop = Zen.DataManager.getValue( Zen.Slots.GameData.DO_QUICK_STOP );
            const isQuickSpin = Zen.DataManager.getValue( Zen.Slots.GameData.DO_QUICK_SPIN );
            const shouldCollapseMessages = ( isQuickSpin && this._config.collapseInQuickSpin ) || ( isQuickStop && this._config.collapseInQuickStop );

            // Count the symbols that landed
            const matchResult = this.countMatches( visibleSymbolGroup );
            const symbolCount = matchResult.symbolCount;

            // If this group had no symbols in it and we want to skip empty groups, bail out and fail.
            if ( symbolCount === 0 && this._config.stopOnMissedGroup ) {
                this._countingFailed = true;
                return;
            }

            if ( symbolCount > 0 ) {

                // Add the correct amount based on if we count them all or only the first that landed per reel.
                this._currentCount += ( this._config.firstOnly ) ? 1 : symbolCount;

                const parcel: ISymbolCounterParcel = { symbolCount: this._currentCount, animator, firstMatchingPattern: matchResult.firstMatchingPattern };

                // Post messages immediately only if we're not collapsing them until we reset.
                if ( !shouldCollapseMessages ) {

                    // Post messages for any matched group specified in config.
                    Zen.Message.postPackages( this._config.messagesOnAllGroups, parcel );

                    // Posts an outMessage if the current count is no greater than the number of outMessages.
                    if ( this._currentCount <= ( this._config.outMessages?.length ?? 0 ) ) {

                        Zen.Message.postPackage( this._config.outMessages[this._currentCount - 1], parcel );
                        this._lastPostedCount = this._currentCount;
                    }
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new SymbolCounterBehavior( this._config as SymbolCounterBehaviorConfig );
        }

        /**
         * Counts the number of landed symbols with the configured name
         * @param cells The matrix cells to search through
         * @returns A result containing the number of symbols that match one of the patterns,
         *     and the first pattern in the list to have at least one symbol matching it.
         */
        private countMatches( cells: ISymbolMatrixCell[] ): IMatchCountResult {
            let symbolCount = 0;
            let lowestMatchingPatternIndex: number;

            // Iterate through the cells and count any symbol matching one of the patterns.
            // Also record the highest priority matching pattern.
            const numPatterns = this._config.patternMatch.length;
            for ( const cell of cells ) {
                for ( let patternIndex = 0; patternIndex < numPatterns; ++patternIndex ) {
                    const pattern = this._config.patternMatch[patternIndex];
                    if ( cell.getSymbol().symbolName.indexOf( pattern ) !== -1 ) {
                        ++symbolCount;
                        lowestMatchingPatternIndex = ( lowestMatchingPatternIndex !== undefined ) ?
                            Math.min( lowestMatchingPatternIndex, patternIndex ) :
                            patternIndex;
                        break;
                    }
                }
            }

            const firstMatchingPattern = ( lowestMatchingPatternIndex !== undefined ) ?
                this._config.patternMatch[lowestMatchingPatternIndex] :
                undefined;
            return { symbolCount, firstMatchingPattern };
        }

        /**
         * Determines if the symbols in the given symbol group align with any previously landed ones.
         * @param cells The cells to check against any previously landed symbols.
         * @returns True if the symbols aligned or if alignment isn't required, otherwise false. 
         */
        private checkAlignment( cells: ISymbolMatrixCell[] ): boolean {

            // Always "pass alignment" if it isn't required by the config.
            if ( !this._config.requiresAlignment ) {
                return true;
            }

            // Find the first and last row in the group containing the configured matching symbol type.
            let firstInstance: number;
            let lastInstance: number;
            for ( const cell of cells ) {

                // Unproject the index of this cell. NOTE: This assumes a grid projector is used, but then again this behaviour
                // assumes a grid layout, so this is okay for the time being.
                let cellGridPosition: Vector2 = ( cell.getSymbolMatrix().defaultProjector as SymbolMatrixGridProjector ).unproject2d( cell.index );
                for ( const pattern of this._config.patternMatch ) {
                    if ( cell.getSymbol().symbolName.indexOf( pattern ) !== -1 ) {
                        firstInstance = firstInstance || cellGridPosition.y;
                        lastInstance = cellGridPosition.y;
                        break;
                    }
                }
            }

            // Skip validation if this is the first reel being checked.
            if ( this._previousFirstInstance !== undefined ) {

                // Ensure the first and last instance of the target symbol is aligned with that of the previous reel.
                if ( firstInstance !== this._previousFirstInstance || lastInstance !== this._previousLastInstance ) {
                    this._countingFailed = true;
                    return false;
                }
            }

            // Save these indices for the next group.
            this._previousFirstInstance = firstInstance;
            this._previousLastInstance = lastInstance;
            return true;
        }

        private onResetMessage( message: Zen.IMessage ): boolean {

            // If collapsing into one message and this was an expedited spin, post the highest reached
            const isQuickStop = Zen.DataManager.getValue( Zen.Slots.GameData.DO_QUICK_STOP );
            const isQuickSpin = Zen.DataManager.getValue( Zen.Slots.GameData.DO_QUICK_SPIN );
            const shouldCollapseMessages = ( isQuickSpin && this._config.collapseInQuickSpin ) || ( isQuickStop && this._config.collapseInQuickStop );

            if ( shouldCollapseMessages ) {
                const parcel: ISymbolCounterParcel = { symbolCount: this._currentCount };
                Zen.Message.postPackages( this._config.messagesOnAllGroups, parcel );

                // If not already posted...
                if ( this._currentCount !== this._lastPostedCount ) {

                    // If within the range of the number of outMessages...
                    if ( this._currentCount >= 0 && this._currentCount <= ( this._config.outMessages?.length ?? 0 ) ) {
                        Zen.Message.postPackage( this._config.outMessages[this._currentCount - 1], parcel );
                    }
                }
            }

            // Always reset state here regardless of above results.
            this._currentCount = 0;
            this._lastPostedCount = 0;
            this._previousFirstInstance = undefined;
            this._previousLastInstance = undefined;
            this._countingFailed = false;
            return true;
        }
    }
}