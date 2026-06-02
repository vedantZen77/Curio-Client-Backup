module Game.Jackpot {

    /**
     * Operations for handling token collect jackpot.
     */
    export enum Operations {

        /** Updates the level of tokens in the jackpot from saved data. */
        DO_UPDATE_POT_LEVEL = "Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL",

        /** Shows the text that progressives cannot be won in demo mode. */
        DO_SHOW_PROGRESSIVE_DEMO_TEXT = "Game.Jackpot.Operations.DO_SHOW_PROGRESSIVE_DEMO_TEXT"
    }

    /**
     * Notifications on handling token collect jackpot.
     */
    export enum Notifications {
        /** Notifies that the jackpot has opened to reveal the bonus. Starts transition. */
        ON_JACKPOT_OPEN = "Game.Jackpot.Notifications.ON_JACKPOT_OPEN"
    }
}