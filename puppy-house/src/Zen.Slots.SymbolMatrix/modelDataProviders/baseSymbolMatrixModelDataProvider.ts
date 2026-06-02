module Zen.Slots {

    /**
     * Base class for a Symbol Matrix Model Data Provider.
     */
    export abstract class BaseSymbolMatrixModelDataProvider extends BaseSubscribable implements ISymbolMatrixModelDataProvider {

        /**
         * Reference to the parent symbol matrix.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * Configuration interface for a SymbolMatrixModelDataProvider.
         */
        protected _config: ISymbolMatrixModelDataProviderConfig;

        /**
         * The name of this model.
         */
        public name: string;

        /**
         * The reel strips present in this provider.
         */
        public abstract get reelStrips(): Dictionary<string[]>;

        /**
         * The initial reel state present in this provider.
         */
        public abstract get initialReelState(): IReelState;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;
            this._config = undefined;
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