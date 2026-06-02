module Zen.Slots {

    /**
     * Base class for a Symbol Matrix Model.
     */
    export abstract class BaseSymbolMatrixModel extends BaseSubscribable implements ISymbolMatrixModel {

        /**
         * Reference to the parent symbol matrix.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * Configuration interface for a SymbolMatrixModel.
         */
        protected _config: ISymbolMatrixModelConfig;

        /**
         * The data provider used by this model.
         */
        protected _dataProvider: ISymbolMatrixModelDataProvider;

        /**
         * The name of this model.
         */
        public name: string;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;
            this._config = undefined;
            this._dataProvider = undefined;
            super.destroy();
        }

        /**
         * Factory product type.
         */
        public abstract get type(): string;

        /**
         * Applies the params for this factory product.
         */
        public applyParams( params: ISymbolMatrixModelConfig ): void {
            this._config = params;
            this.name = params.type;
        }

        /**
         * Initializes this model.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            this._matrix = matrix;
        }

    }
}