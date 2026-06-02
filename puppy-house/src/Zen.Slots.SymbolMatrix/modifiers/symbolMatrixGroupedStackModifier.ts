module Zen.Slots {

    /**
     * The configuration structure for a GroupedStack modifier.
     */
    interface ISymbolMatrixGroupedStackModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * Collection of GroupedStack entry configs.
         */
        entries: ISymbolMatrixGroupedStackModifierEntryConfig[];

        /**
         * Whether to trim the height of the grouped stacks in the spin result to fit within the visible area.
         * Symbols outside the visible area will be left at their default state.
         */
        trimStacksToVisibleArea: boolean;

        /**
         * The name of the empty symbol component to replace removed stack symbol duplicates with.
         * DEFAULT: "Empty"
         */
        emptySymbolName: string;

        /**
         * The string name prefix which each animator in this grid will use. The suffix will be the animator number.
         * DEFAULT: "Animator_"
         */
        animatorNamePrefix: string;

        /**
         * Whether this grid's animators are laid out horizontally.
         * DEFAULT: false
         */
        isHorizontal: boolean;
    }

    /**
     * Configuration for a single GroupedStack modifier config entry.
     */
    interface ISymbolMatrixGroupedStackModifierEntryConfig {

        /**
         * The target symbol name for this configuration entry.
         */
        symbolName: string;

        /**
         * The number of sequential symbols that must exist for this configuration to be applied.
         */
        count: number;

        /**
         * OPTIONAL: The symbol to swap to when the configured `count` is sequentially matched.
         * NOTE: If this is not configured, then animationState must be.
         */
        swapTo?: string;

        /**
         * OPTIONAL: The symbol animation state to play when the configured `count` is sequentially matched.
         * NOTE: If this is not configured, then swapTo must be.
         */
        animationState?: string;
    }

    /**
     * Structure of data for the modified result state of the reels.
     */
    interface IResultSymbolsModified {

        /**
         * The resulting symbol names.
         */
        resultSymbols: string[];

        /**
         * The resulting symbol animation states.
         */
        resultAnimationStates: string[];
    }

    /**
     * A modifier which displays stacked symbols as a single group.
     */
    export class SymbolMatrixGroupedStackModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {

        private _reelOffsets: Zen.Slots.SymbolMatrixReelOffsetsModel;
        private _config: ISymbolMatrixGroupedStackModifierConfig;

        private _reelPadding: number;
        private _visibleReelLength: number;
        private _fullReelLength: number;
        private _numberOfReels: number;

        /**
         * The visible reel results from the spin result.
         */
        public visibleResults: Zen.Slots.ISymbolMatrixPositionSequence[];

        /**
         * Creates a SymbolMatrixGroupedStackModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.POST_SHIFT, this.modify.bind( this ) );
            this._matrix.removeOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
            this._matrix.removeOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.restoreMatrix.bind( this ) );

            this._config = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.GROUPED_STACK;
        }

        /**
         * Initializes this modifier.
         * @param matrix The matrix this modifier will operate on.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Get reel offsets model.
            this._reelOffsets = this._matrix.getModel<Zen.Slots.SymbolMatrixReelOffsetsModel>( Zen.Slots.SymbolMatrixModelTypes.OFFSETS );

            // Add operation listeners.
            this._matrix.addOperationListener( SymbolMatrixOperations.POST_SHIFT, this.modify.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.restoreMatrix.bind( this ) );

            // Determine reel sizing variables based on reel orientation.
            if ( this._config.isHorizontal ) {
                this._reelPadding = this._matrix.padding.x;
                this._visibleReelLength = this._matrix.size.x;
                this._fullReelLength = this._matrix.paddedSize.x;
                this._numberOfReels = this._matrix.size.y;
            } else {
                this._reelPadding = this._matrix.padding.y;
                this._visibleReelLength = this._matrix.size.y;
                this._fullReelLength = this._matrix.paddedSize.y;
                this._numberOfReels = this._matrix.size.x;
            }
        }

        /**
         * Applies factory product params.
         * @param params The parameters to apply to this product.
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._config = params;

            // Ensure config fields have a value.
            this._config.animatorNamePrefix = ( this._config.animatorNamePrefix ?? "Animator_" );
            this._config.isHorizontal = ( this._config.isHorizontal ?? false );
            this._config.emptySymbolName = ( this._config.emptySymbolName ?? "Empty" );
        }

        /**
         * Applies the modification, gets called once per shift for each animator.
         * @params The parameters passed by the operation. Expects a reel animator.
         */
        private modify( params: any ): void {
            const animator: SymbolMatrixSpinAnimator = params.animator;

            // Flag to determine if the current targetCell is in the visible result area.
            let isInVisArea: boolean = false;

            // Test the cell right ABOVE the vis area
            let targetIndex = this._reelPadding - 1;
            let targetCell = animator.attachedCells[targetIndex];
            let targetSymbol: Zen.Slots.IDisplaySymbol = targetCell.getSymbol();
            let targetSymbolName = targetSymbol.symbolName;

            // ===== Handle visible results from the spin packet =====

            // Loop through the visible results
            if ( this.visibleResults ) {
                for ( let result of this.visibleResults ) {

                    // Get reel index of the current animator
                    let reelIndex = animator.attachedSymbolGroup.groupIndex;

                    // Test the visible result position of the lowest padded top position (padding.y - 1)
                    // Skip if this fails.
                    if ( result.position !== this._reelOffsets.getOffsetAt( reelIndex, targetIndex ).y ) {
                        continue;
                    }

                    isInVisArea = true;

                    // Check if this is a symbol we're configured to modify, or else skip.
                    let entry: ISymbolMatrixGroupedStackModifierEntryConfig = this.getMatchedEntryConfig( targetSymbolName, result.count );
                    if ( entry === undefined ) {
                        continue;
                    }

                    // Handle swapping the symbols in the stack
                    this.doSymbolSwap( entry, animator, targetSymbol, targetIndex );

                    return;
                }
            }

            // Target cell was handled in the vis area, so we're done here.
            if ( isInVisArea ) {
                return;
            }

            // ====== Handle symbols on the reel strip =====

            // Otherwise handle outside of the vis.
            // Get sequence count of target cell.
            let sequenceCount = this.getSequenceCount( targetSymbol.symbolName, animator.getSymbolNamesFromCells(), targetIndex, 0 );

            // Only handle sequences greater than 1.
            if ( sequenceCount <= 1 ) {
                return;
            }

            // Check if this is a symbol we're configured to modify, or else skip.
            let entryConfig: ISymbolMatrixGroupedStackModifierEntryConfig = this.getMatchedEntryConfig( targetSymbolName, sequenceCount );
            if ( entryConfig === undefined ) {
                return;
            }

            // Handle swapping the symbols in the stack
            this.doSymbolSwap( entryConfig, animator, targetSymbol, targetIndex );

            return;
        }

        /**
         * Updates the reel target symbols from the spin result.
         * Performs stack modification on existing reel target result.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        private updateReelTargets( params: any ) {

            this.visibleResults = [];

            // Loop through matrix width.
            for ( let i = 0; i < this._numberOfReels; i++ ) {

                // Get each animator.
                const animator: SymbolMatrixSpinAnimator = this._matrix.getAnimator( this._config.animatorNamePrefix + i ) as SymbolMatrixSpinAnimator;

                // Skip if we can't find this animator.
                if ( animator === undefined ) {
                    continue;
                }

                // Find stack symbols within this vis result.
                this.findSequentialVisAreaSymbols( animator );

                // Perform one modification step to update the animator with the modified result.
                this.modify( { animator } );

                // Set the results on the animator.
                const filteredResults = this.filterResultSymbols( animator.resultSymbols );
                animator.resultSymbols = filteredResults.resultSymbols;
                animator.resultAnimationStates = filteredResults.resultAnimationStates;
            }
        }

        /**
         * Restores this symbol matrix from the reel strips.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        private restoreMatrix( params: any ): void {

            // Loop through matrix reels.
            for ( let i = 0; i < this._numberOfReels; i++ ) {

                let symbolResults: string[] = [];

                // Get the restored reel state so far.
                for ( let j = 0; j < this._matrix.paddedSize.y; j++ ) {

                    // Get cell.
                    let cell = this._matrix.getCellAt2d( i, j, true );

                    // Collect symbol names.
                    let symbolName = cell.getSymbol().symbolName;
                    symbolResults[j] = symbolName;
                }

                // Filter the symbols in the cells.
                const filteredResults = this.filterResultSymbols( symbolResults );

                // Swap out all symbols and their animation states with the modified versions.
                for ( let j = 0; j < this._fullReelLength; j++ ) {
                    let cell = this._matrix.getCellAt2d( i, j, true );
                    let symbol = cell.getSymbol();
                    const animationState = filteredResults.resultAnimationStates[j];
                    symbol.swap( filteredResults.resultSymbols[j] );
                    symbol.setAnimationState( animationState ?? SymbolAnimationStates.STATIC );
                }
            }
        }

        /**
         * Filters the symbol result, searching for stacks and overwriting where appropriate.
         * @param resultSymbols The array of names of the spin result symbols.
         */
        private filterResultSymbols( resultSymbols: string[] ): IResultSymbolsModified {
            let filteredResults: string[] = ArrayUtilities.clone( resultSymbols );
            let resultAnimationStates: string[] = [];

            // Make the result animation array the same length as the result symbols.
            for ( const symbol of resultSymbols ) {
                resultAnimationStates.push( undefined );
            }

            let startIndex: number;
            let endIndex: number;

            // Determine what part of the result to filter based on whether to trim the stacks to the vis area.
            if ( this._config.trimStacksToVisibleArea ) {
                startIndex = this._reelPadding + this._visibleReelLength;
                endIndex = this._reelPadding;
            } else {
                startIndex = filteredResults.length;
                endIndex = 0;
            }

            for ( let i = startIndex - 1; i >= endIndex; i-- ) {

                // If we've already emptied the symbol here, skip ahead.
                if ( filteredResults[i] === this._config.emptySymbolName ) {
                    continue;
                }

                // Count how many sequencial symbols of this name we have.
                let sequenceCount: number = this.getSequenceCount( resultSymbols[i], resultSymbols, i, endIndex );

                // If there's only 1 symbol, there's no stack, so skip.
                if ( sequenceCount <= 1 ) {
                    continue;
                }

                // Check if this is a symbol we're configured to modify, or else skip.
                let entry: ISymbolMatrixGroupedStackModifierEntryConfig = this.getMatchedEntryConfig( resultSymbols[i], sequenceCount );
                if ( entry === undefined ) {
                    continue;
                }

                // If we have a symbol configured to swap to, save the new result.
                if ( entry.swapTo !== undefined ) {
                    filteredResults[i] = entry.swapTo;
                }

                // If we have an animation state to swap to, save it.
                if ( entry.animationState !== undefined ) {
                    resultAnimationStates[i] = entry.animationState;
                }

                // Make the matched symbols above this one empty.
                for ( let j = 0; j < sequenceCount - 1; j++ ) {

                    // Empty if it's on the vis, or if we don't care about trimming to the vis.
                    if ( i > this._reelPadding || !this._config.trimStacksToVisibleArea ) {
                        filteredResults[i - j - 1] = this._config.emptySymbolName;
                    }
                }
            }

            return { resultSymbols: filteredResults, resultAnimationStates };
        }

        /**
         * Gets the sequential count for the passed set of symbols from back to front.
         * @param symbolName Symbol name to count.
         * @param symbolNames Set of symbol names to search within.
         * @param startIndex The index in the symbols array to start searching from.
         * @param endIndex The index in the symbols array to stop searching at.
         */
        private getSequenceCount( symbolName: string, symbolNames: string[], startIndex: number, endIndex: number ): number {

            // The original symbol which gave us symbolName is already factored in.
            let count = 1;
            for ( let i = startIndex - 1; i >= endIndex; i-- ) {

                // If the names don't match, the sequence is broken, so return what we have.
                if ( symbolName !== symbolNames[i] ) {
                    return count;
                } else {
                    count++;
                }
            }
            return count;
        }

        /**
         * Finds the stack modifier entry config matching the passed parameters.
         * @param symbolName The name of the target symbol.
         * @param symbolCount The stacked count of the target symbol.
         */
        private getMatchedEntryConfig( symbolName: string, symbolCount: number ): ISymbolMatrixGroupedStackModifierEntryConfig {

            // Check if this is a symbol we're configured to modify.
            for ( let entryConfig of this._config.entries ) {

                // Target symbol doesn't match this config, so skip.
                if ( symbolName.indexOf( entryConfig.symbolName ) <= -1 ) {
                    continue;
                }

                // Sequence count doesn't match this config, so skip.
                if ( symbolCount !== entryConfig.count ) {
                    continue;
                }

                // We have a match.
                return entryConfig;
            }

            return undefined;
        }

        /**
         * Finds the sequential symbols within the vis area on the passed animator.
         * @param animator The matrix animator to search.
         */
        private findSequentialVisAreaSymbols( animator: SymbolMatrixSpinAnimator ): void {

            // Get all visible reel stop positions
            let stops = this.getVisibleReelStops( animator.resultPosition );
            let symbols = this.getVisibleSymbols( animator.resultSymbols );

            // Loop upwards
            for ( let i = symbols.length - 1; i >= 0; i-- ) {

                // Get sequential count
                let sequentialCount = this.getSequenceCount( symbols[i], symbols, i, 0 );

                // Store our vis area results (stop position with sequence count)
                let positionSequence: ISymbolMatrixPositionSequence = { position: stops[i], count: sequentialCount };
                this.visibleResults.push( positionSequence );
            }
        }

        /**
         * As our reel stops are only 1-long, this appends the next reel stop positions to
         * match the size of the visible area.
         * TODO: Migrate to BaseSymbolMatrixAnimator.
         * @param start
         */
        private getVisibleReelStops( start: number ): number[] {
            let output = [start];
            const reelLength = ( this._config.trimStacksToVisibleArea ? this._visibleReelLength : this._fullReelLength );
            for ( let i = 0; i < reelLength; i++ ) {
                output.push( output[i] + 1 );
            }
            return output;
        }

        /**
         * Returns an array of the visible symbols from the passed list of symbols. Our result
         * symbols includes the padded symbols, this returns only those which are visible.
         * TODO: Migrate to BaseSymbolMatrixAnimator.
         * @param resultSymbols
         */
        private getVisibleSymbols( resultSymbols: string[] ): string[] {
            let output = [];
            const reelLength = ( this._config.trimStacksToVisibleArea ? this._visibleReelLength : this._fullReelLength );
            const padding = ( this._config.trimStacksToVisibleArea ? this._reelPadding : 0 );
            for ( let i = 0; i < reelLength; i++ ) {
                output.push( resultSymbols[i + padding] );
            }
            return output;
        }

        /**
         * Performs the swap of stacked symbols being modified.
         * @param entry The modifier config entry handling this case.
         * @param targetSymbol The target symbol object.
         * @param sequenceCount The count of stacked symbols.
         * @param animator The animator owning this symbol.
         * @param targetIndex The index of the target symbol.
         */
        private doSymbolSwap( entry: ISymbolMatrixGroupedStackModifierEntryConfig, animator: any, targetSymbol: IDisplaySymbol, targetIndex: number ): void {

            // If we have nothing configured to swap to for this condition, error.
            if ( entry.swapTo === undefined && entry.animationState === undefined ) {
                zenDiagnostics.error( "SymbolMatrixGroupedStackModifier:: No swap behavior configured for symbol " + entry.symbolName +
                    " count " + entry.count );
                return;
            }

            // If we have a symbol configured to swap to, do so.
            if ( entry.swapTo !== undefined ) {
                const animationState = targetSymbol.getAnimationState();
                targetSymbol.swap( entry.swapTo );
                targetSymbol.setAnimationState( animationState ?? SymbolAnimationStates.STATIC );
            }

            // If we have an animation state configured, play it.
            if ( entry.animationState !== undefined ) {
                targetSymbol.setAnimationState( entry.animationState );
            }

            // Hide symbols above
            for ( let i = 1; i < entry.count; i++ ) {
                animator.attachedCells[targetIndex - i].getSymbol().swap( this._config.emptySymbolName );
            }
        }
    }

    // Auto-register this factory product.
}
