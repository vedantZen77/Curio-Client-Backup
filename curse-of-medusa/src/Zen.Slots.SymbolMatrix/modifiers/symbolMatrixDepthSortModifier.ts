module Zen.Slots {

    /**
     * Represents what steps this modifier listens to for executing the sort.
     * Currently supports SPIN (reacts to shifts) and SLIDE (reacts to release/insert animator).
     */
    enum SymbolMatrixDepthSortModifierListenerType {

        /**
         * The depth modifier is meant to sort spinning reel symbols
         */
        SPIN = "spin",

        /**
         * The depth modifier is meant to sort off sliding symbols.
         * I.E. reels using release/insert animators, not spinning.
         */
        SLIDE = "slide",
    }

    /**
     * Configuration for a SymbolMatrixDepthSortModifier. 
     */
    interface ISymbolMatrixDepthSortModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * Order of symbols, where the higher the index the higher the depth.
         */
        // tslint:disable-next-line
        depthOrder: Array<string | string[]>;

        /**
         * If true, symbols with the same priority will be sorted with symbols on the left sorted in front of symbols on the right.
         * Default false.
         */
        leftInFront: boolean;

        /**
         * If true, symbols with the same priority will be sorted with symbols above sorted in front of symbols below.
         * Default false.
         */
        topInFront: boolean;

        /**
         * (Optional) Determines when the sort is executed.
         * Currently supports SymbolMatrixDepthSortModifierListenerType.SPIN (reacts to shifts) 
         * and SymbolMatrixDepthSortModifierListenerType.SLIDE (reacts to release/insert animator).
         * Will default to SymbolMatrixDepthSortModifierListenerType.SPIN if not specified.
         */
        listenerType?: SymbolMatrixDepthSortModifierListenerType;
    }

    /**
     * The depth sort modifier allows you to specify a configurable array of symbol names. On each shift,
     * all symbols attached to an animator will be sorted by the array of symbol names, where a higher index
     * results in a higher depth
     */
    export class SymbolMatrixDepthSortModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {
        private _config: ISymbolMatrixDepthSortModifierConfig;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            // Clean up the spin listener. 
            if ( this._config.listenerType === SymbolMatrixDepthSortModifierListenerType.SPIN ) {
                this._matrix.removeOperationListener( SymbolMatrixOperations.SHIFT, this.onShift.bind( this ) );
            } else if ( this._config.listenerType === SymbolMatrixDepthSortModifierListenerType.SLIDE ) {
                // The release listener will be cleared in the base destroy, if it exists.
                this._matrix.removeOperationListener( SymbolMatrixOperations.REPLACE_SYMBOL, this.onSortMessage.bind( this ) );
            }

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.DEPTH_SORT;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Cast config
            this._config = this._modifierConfig as ISymbolMatrixDepthSortModifierConfig;

            if ( !Zen.Utilities.exists( this._config.listenerType ) ) {
                this._config.listenerType = SymbolMatrixDepthSortModifierListenerType.SPIN;
            }

            // Add listeners
            switch ( this._config.listenerType ) {
                case SymbolMatrixDepthSortModifierListenerType.SPIN:
                    this._matrix.addOperationListener( SymbolMatrixOperations.SHIFT, this.onShift.bind( this ) );
                    break;
                case SymbolMatrixDepthSortModifierListenerType.SLIDE:
                    this.subscribe( Zen.Slots.CascadeSymbolPhaseEvent.SYMBOL_RELEASE_STARTED, this.onSortMessage.bind( this ) );
                    this._matrix.addOperationListener( SymbolMatrixOperations.REPLACE_SYMBOL, this.onReplace.bind( this ) );
                    break;
                default:
                    zenDiagnostics.error(
                        "Unknown SymbolMatrixDepthSortModifierListenerType for SymbolMatrixDepthSortModifier.initialize: "
                        + this.name + " and type was " + this._config.listenerType );
                    return;
            }
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.onRestore.bind( this ) );
        }

        /**
         * Shift operation was performed. Used for this._config.listenerType === SymbolMatrixDepthSortModifierListenerType.SPIN
         * @param params (Not Used) The parameters associated with this operation call.
         */
        private onShift( params?: ISymbolMatrixShiftOperationParams ): void {
            this.doSort();
        }

        /**
         * Replace operation was performed. Used for this._config.listenerType === SymbolMatrixDepthSortModifierListenerType.SLIDE
         * @param params (Not Used) The parameters associated with this operation call.
         */
        private onReplace( params?: ISymbolMatrixUpdateSymbolModifierParams ): void {
            this.doSort();
        }

        /**
         * Restore matrix operation invoked.
         * @param params (Not Used) The parameters associated with this operation call.
         */
        private onRestore( params?: ISymbolMatrixRestoreOperationParams ): void {
            this.doSort();
        }

        /**
         * Called when a message is received that triggers a sort.
         * Used for this._config.listenerType === SymbolMatrixDepthSortModifierListenerType.SLIDE.
         * @param message (Not Used) Triggering message data.
         * @returns true
         */
        private onSortMessage( message?: Zen.IMessage ): boolean {
            this.doSort();
            return true;
        }

        private doSort(): void {
            const cells = this._matrix.getCells().slice();
            let missingSymbolFound = false;
            cells.sort( ( cell1, cell2 ) => {
                const symbol1 = cell1.getSymbol();
                const symbol2 = cell2.getSymbol();

                if ( !Zen.Utilities.exists( symbol1 ) || !Zen.Utilities.exists( symbol2 ) ) {
                    missingSymbolFound = true;
                    return -1;
                }

                const sortPriority1 = this.getDepthPriority( symbol1.symbolName );
                const sortPriority2 = this.getDepthPriority( symbol2.symbolName );

                // If the priorities are different, sort based on that
                if ( sortPriority1 !== sortPriority2 ) {
                    return sortPriority1 - sortPriority2;
                }

                const pos1 = this._matrix.defaultProjector.unproject2d( cell1.index );
                const pos2 = this._matrix.defaultProjector.unproject2d( cell2.index );

                if ( pos1.x !== pos2.x ) {

                    // If the x positions are different, sort based on that
                    return this._config.leftInFront ? ( pos2.x - pos1.x ) : ( pos1.x - pos2.x );
                } else {

                    // Sort based on the y positions
                    return this._config.topInFront ? ( pos2.y - pos1.y ) : ( pos1.y - pos2.y );
                }
            } );

            // If there was an undefined symbol found, then do not apply the sort order.
            if ( missingSymbolFound ) {
                return;
            }

            for ( let cellIndex = 0; cellIndex < cells.length; ++cellIndex ) {
                const symbol = cells[cellIndex].getSymbol();
                symbol.getParent().setChildIndex( symbol, cellIndex );
            }
        }

        // Gets the depth priority from the symbol's index within the configured `depthOrder` array.
        // Symbols lowers in the array have a higher priority/index, and are sorted in front.
        private getDepthPriority( symbolName: string ): number {
            for ( let index = 0; index < this._config.depthOrder.length; ++index ) {
                const stringOrArray = this._config.depthOrder[index];
                if ( Array.isArray( stringOrArray ) ) {
                    if ( Zen.ArrayUtilities.contains( stringOrArray, symbolName ) ) {
                        return index;
                    }
                } else {
                    if ( this._config.depthOrder[index] === symbolName ) {
                        return index;
                    }
                }
            }
            return -1;
        }
    }
}
