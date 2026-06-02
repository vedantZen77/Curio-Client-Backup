module Game.WinPresentation {

    /**
     * Game-specific win presentation data properties.
     */
    export enum Data {

        /**
         * Triggers evaluation of the latest outcome to determine the proper
         * win presentation situation and returns a win presentation driver name
         * to handle that situation through the win presentation.  This data
         * property is read-only and requires a WinPresentationContext to perform
         * the evaluation.
         * @type {string}
         */
        SITUATIONAL_DRIVER_NAME = "Game.WinPresentation.Data.SITUATIONAL_DRIVER_NAME",

        /**
         * TRUE if the win presentation has completed the first pass through the win cycle.
         * @type {boolean}
         */
        FIRST_WIN_CYCLE_COMPLETE = "Game.WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE",

        /**
         * Indicates if symbols on the win presentation layer are active.
         * @type {boolean}
         */
        SYMBOLS_TAKEN_FROM_MATRIX = "Game.WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX",

        /**
         * Dictionary of symbols that have moved to the win presentation layer.
         * @type {Zen.NumericDictionary<Zen.Slots.IDisplaySymbol>}
         */
        SYMBOL_MAP = "Game.WinPresentation.Data.SYMBOL_MAP",

        /**
         * Contains the bet multiplier necessary to obtain a Big Win.
         */
        BIG_WIN_MULTIPLIER = "Game.WinPresentation.Data.BIG_WIN_MULTIPLIER",
    }
}