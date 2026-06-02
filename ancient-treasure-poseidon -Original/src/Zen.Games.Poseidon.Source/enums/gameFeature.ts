module Game {

    /**
     * Represents the different gameplay features within the game. This is set in the start/finish round contexts based on
     * which feature the round is starting or finishing in respectively.
     */
    export enum GameFeature {

        /**
         * The base game feature.
         */
        BASE_GAME = "Game.GameFeature.BASE_GAME",

        /**
         * The free spins feature.
         */
        FREE_SPINS = "Game.GameFeature.FREE_SPINS",

        /**
         * The pick bonus feature.
         */
        PICK_BONUS = "Game.GameFeature.PICK_BONUS",
    }

}