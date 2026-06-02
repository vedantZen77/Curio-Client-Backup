module Zen.Slots {

    /**
     * Provides data for a symbol matrix and its data models.
     */
    export interface ISymbolMatrixModelDataProvider extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * The name of this model data provider.
         */
        name: string;

        /**
         * The reel strips present in this provider.
         */
        readonly reelStrips: Zen.Dictionary<string[]>;

        /**
         * The initial reel state present in this provider.
         */
        readonly initialReelState: Zen.Slots.IReelState;

        /**
         * Initializes this model data provider.
         * @param matrix
         */
        initialize( matrix: ISymbolMatrix ): void;
    }
}