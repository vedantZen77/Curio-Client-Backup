module Game {

    /**
     * Finds all token symbols on the vis and flags them to be collected with the jackpot handler.
     */
    export class FlagTokensForCollectionAction extends Zen.BaseAction {

        /**
         * The name of the matrix to flag tokens within. Tokens only exist on the bonus matrix in this game.
         */
        private readonly _matrixName: string = GameDataContainer.BONUS_SYMBOL_MATRIX_NAME;

        /**
         * The name of the token symbol to flag.
         */
        private readonly _tokenSymbolName: string = "Wild";

        /**
         * Creates a new FlagTokensForCollectionAction instance.
         */
        public constructor() {
            super();
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            // Setup to listen for the following token collections.
            Zen.Message.postPriority( Game.JackpotToken.Operations.DO_SETUP_TOKEN_COLLECTION );

            // Get the symbol contents of the bonus matrix.
            const matrixContents: string[][] = Zen.DataManager.getValue<string[][]>( Zen.Slots.SymbolsData.MATRIX_CONTENTS_2D,
                {
                    symbolMatrixName: this._matrixName,
                    includePadding: false
                } as Zen.Slots.IMatrixContentRequest );

            // Find all token indices and flag them with the jackpot.
            for ( let index = 0; index < matrixContents.length; index++ ) {
                const symbol: string = matrixContents[index][0];
                if ( symbol === this._tokenSymbolName ) {
                    Zen.Message.postPriority( Game.JackpotToken.Operations.DO_FLAG_JACKPOT_TOKEN_SYMBOL, index );
                }
            }

            // Notify the jackpot that it's ready for collection.
            Zen.Message.postPriority( Game.JackpotToken.Operations.DO_JACKPOT_COLLECTION );

            this.complete();
        }
    }
}