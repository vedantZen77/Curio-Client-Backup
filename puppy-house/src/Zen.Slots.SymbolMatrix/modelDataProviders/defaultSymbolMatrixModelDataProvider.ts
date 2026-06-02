module Zen.Slots {

    /**
     * The default data provider, which queries reels state directly.
     */
    export class DefaultSymbolMatrixModelDataProvider extends BaseSymbolMatrixModelDataProvider {

        /**
         * The reel strips present in this provider.
         */
        public get reelStrips(): Dictionary<string[]> {
            // console.log("Reel strips - ", Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.SlotData.REELS));
            return Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.SlotData.REELS );
        }

        /**
         * The reel state present in this provider.
         */
        public get initialReelState(): IReelState {
            return Zen.DataManager.getValue<Zen.Slots.IReelState>( Zen.Slots.SlotData.INITIAL_STATE );
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelDataProviderTypes.DEFAULT;
        }
    }
}