module Zen.Slots {

    /**
     * The base class for a Symbol Matrix Modifier.
     */
    export abstract class BaseSymbolMatrixModifier extends BaseSubscribable implements ISymbolMatrixModifier {

        /**
         * Reference to the parent symbol matrix.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * Configuration interface for a SymbolMatrixModifier.
         */
        protected _modifierConfig: IBaseSymbolMatrixModifierConfig;

        /**
         * Name of this SymbolMatrix modifier.
         */
        public name: string;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;
            super.destroy();
        }

        /**
         * Factory product type.
         */
        public abstract get type(): string;

        /**
         * Applies factory product params.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this._modifierConfig = params;
            this.name = params.type;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            this._matrix = matrix;
        }

        /**
         * Modifier update routine.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {

        }
    }
}
