module Zen.Slots {

    /**
     * A set of enumerations for default symbol animation states. Note that a game can also provide
     * additional animation states, a symbol is not locked to only the enums in this file.
     */
    export enum SymbolAnimationStates {

        /**
         * A static, default state of a symbol.
         */
        STATIC = "static",

        /**
         * The idle animation state of a symbol.
         */
        IDLE = "idle",

        /**
         * Vertical blurred symbol state, when a symbol is spinning up or down.
         */
        VBLUR = "vblur",

        /**
         * Horizontal blurred symbol state, when a symbol is spinning left or right.
         */
        HBLUR = "hblur",

        /**
         * Landing symbol state, when a reel lands.
         */
        LAND = "land",

        /**
         * Summary symbol state, during win presentation summary when a symbol is part of a win.
         */
        SUMMARY = "summary",

        /**
         * Winning symbol state, when a symbol is part of a win.
         */
        WIN = "win",

        /**
         * Non-winning symbol state, when winning symbols are being shown but not part of that win.
         */
        NONWIN = "nonwin",

        /**
         * A trigger animation, typically played when a symbol contributes to a feature trigger.
         */
        TRIGGER = "trigger",

        /**
         * Anticipation animation, played while reels are anticipating.
         */
        ANTICIPATE = "anticipate",

        /**
         * Insert animation, typically played when the entire matrix rolls in from a new spin on cascade games.
         */
        INSERT = "insert",

        /**
         * Release animation, typically played when a new spin is initiated (symbols roll out) on cascade games.
         */
        RELEASE = "release",

        /**
         * Remove animation, typically played wining symbols are removed (shattered) on cascade games.
         */
        REMOVE = "remove",

        /**
         * Insert animation, typically played when existing symbols above removed symbols fall down on cascade games.
         */
        CASCADE = "cascade",

        /**
         * Transit animation, typically played when a symbol passes completely through the vis area in cascade games.
         */
        TRANSIT = "transit"
    }
}