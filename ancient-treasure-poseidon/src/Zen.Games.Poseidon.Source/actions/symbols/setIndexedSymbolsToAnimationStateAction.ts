module Game {

    /**
     * Sets the animation state of all symbols indexed to the provided animation state.
     */
    export class SetIndexedSymbolsToAnimationStateAction extends Zen.BaseAction {

        private _matrixName: string;
        private _animationState: string;
        private _symbolIndices: number[];
        private _absoluteIndices: boolean;

        /**
         * Creates a new SetIndexedSymbolsToAnimationStateAction instance.
         * @param matrixName The name of the symbol matrix to apply this action to.
         * @param animationState The animation state to set each symbol to.
         * @param symbolIndices The index of each symbol to be modified.
         * @param absoluteIndices (Optional) Whether the symbol indices are in absolute space (factoring in padding) or
         *      vis area space.  Default false.
         */
        public constructor( matrixName: string, animationState: string, symbolIndices: number[], absoluteIndices: boolean = false ) {

            super();
            this._matrixName = matrixName;
            this._animationState = animationState;
            this._symbolIndices = symbolIndices;
            this._absoluteIndices = absoluteIndices;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this._symbolIndices = undefined;
            super.destroy();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );

            for ( const index of this._symbolIndices ) {

                if ( !Zen.Utilities.exists( index ) ) {
                    continue;
                }

                const cell = matrix.getCellAt( index, this._absoluteIndices );
                const symbol = cell.getSymbol();
                symbol?.setAnimationState( this._animationState );
            }

            this.complete();
        }
    }
}