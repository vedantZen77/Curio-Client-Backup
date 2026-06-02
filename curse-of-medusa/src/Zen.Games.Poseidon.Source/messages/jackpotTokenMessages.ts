module Game.JackpotToken {

    /**
     * Free spin operations.
     */
    export enum Operations {

        /**
         * Sets up the jackpot handler to a fresh context for receiving new token collections.
         */
        DO_SETUP_TOKEN_COLLECTION = "Game.JackpotToken.Operations.DO_SETUP_TOKEN_COLLECTION",

        /**
         * Flags a landed jackpot token for collection to the pot.
         */
        DO_FLAG_JACKPOT_TOKEN_SYMBOL = "Game.JackpotToken.Operations.DO_FLAG_JACKPOT_TOKEN_SYMBOL",

        /**
         * Notifies the pot that it's prepped for collection.
         */
        DO_JACKPOT_COLLECTION = "Game.JackpotToken.Operations.DO_JACKPOT_COLLECTION",

        /**
         * FIXME: Evaluate whether this is needed to explicitly send. Could just reset this on the trigger anim, as we did in Sisters.
         */
        DO_RESET_TOKEN_COUNT = "Game.JackpotToken.Operations.DO_RESET_TOKEN_COUNT"
    }
}