module Zen.Slots {

    /**
     * A calculator for grid-based symbol matrices with symbols of dynamic size based on spin result.
     */
    export class SymbolMatrixDynamicSymbolSizeGridCalculator extends BaseSubscribable implements ISymbolMatrixCalculator {

        private _matrixHeightInPixels: number;

        /**
         * The owning symbol matrix.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * The name of this calculator.
         */
        public name: string = SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this._matrix = params.matrix;
            this._matrixHeightInPixels = ( this._matrix.size.y * this._matrix.defaultCellConfig.size.y );
        }

        /**
         * Update routine.
         */
        public update( deltaTime: number ): void {
            // Intentionally blank
        }

        /**
         * Returns the presented height of each group based on the current spin result.
         */
        public getCurrentHeightByGroup(): number[] {
            const heights: number[] = DataManager.getValue<number[]>( Megaways.MegawaysData.REEL_HEIGHTS );
            assert( Utilities.existsAny( heights ), "SymbolMatrixDynamicSymbolSizeGridCalculator:: No reel heights available for symbol size calculation." );

            return heights;
        }

        /**
         * Returns the height in pixels of symbols in the group at the given index based on the current spin result.
         * Note that this could change mid-spin when the spin result comes back.
         */
        public getHeightOfSymbolsInGroupByIndex( index: number ): number {
            return ( this._matrixHeightInPixels / this.getCurrentHeightByGroup()[index] );
        }

        /**
         * Gets the offset that the symbol at the given index within the given group should be placed at.
         * @param groupIndex The index of the group whose size will be used to determine the target offset.
         * @param symbolIndex The index of the symbol in the group whose target offset will be retrieved.
         */
        public getTargetOffsetForSymbol( groupIndex: number, symbolIndex: number ): number {
            return this.getHeightOfSymbolsInGroupByIndex( groupIndex ) * ( symbolIndex - this._matrix.padding.y );
        }

        /**
         * Returns the current "true" dynamic size of a given cell based on the current spin result.
         */
        public getDynamicCellSize( cell: ISymbolMatrixCell ): Zen.Vector3 {
            const baseSize = cell.size.clone();
            const cellPosition = cell.getSymbolMatrix().defaultProjector.unproject3d( cell.index );
            baseSize.y = this.getHeightOfSymbolsInGroupByIndex( cellPosition.x );
            return baseSize;
        }
    }
}
