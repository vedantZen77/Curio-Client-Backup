module Zen.Slots {

    /**
     * Configuration interface for a SymbolMatrixModel config.
     */
    export interface ISymbolMatrixModelConfig {

        /**
         * Model type.
         */
        type: string;

        /**
         * The name of the data provider to use for this model.
         */
        dataProvider: string;

        /**
         * The direction this model works in.
         */
        direction: Zen.Direction;
    }
}