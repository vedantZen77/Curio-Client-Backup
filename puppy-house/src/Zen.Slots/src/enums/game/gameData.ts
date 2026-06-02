module Zen.Slots {

    /**
     * Defines game properties.
     */
    export enum GameData {

        /**
         * Returns TRUE when the game ready event was sent to V, effectively
         * hiding the splash screen and showing the game.
         * @type {boolean}
         */
        GAME_READY = "SlotGame:GameReady",

        /**
         * Returns TRUE when the game is actually ready to be played.
         * Used to prevent situations such as hitting the space bar while the splash screen us up.
         * @type {boolean}
         */
        GAME_PLAYABLE = "SlotGame:GamePlayable",

        /**
         * If the tutorial is available via the ruleset.
         * @type {boolean}
         */
        TUTORIAL_AVAILABLE = "SlotGame:TutorialAvailable",

        /**
         * The bet size of the CURRENT spin action, whether it's a normal spin or a respin.
         */
        CURRENT_BET_SIZE = "SlotGame:CurrentBetSize",

        /**
         * Saved spin information, if any.
         * @type {Zen.Slots.SpinInformation}
         */
        SPIN_INFO = "SlotGame:SpinInformation",

        /**
         * The results of anticipation analysis
         * @type {Dictionary<string[]>} Dictionary of symbol group IDs to array of anticipation IDs for that symbol group
         */
        ANTICIPATION_RESULT = "SlotGame:AnticipationResult",

        /**
         * True if anticipation is currently active and showing.
         * @type {boolean}
         */
        ANTICIPATION_SHOWING = "SlotGame:AnticipationShowing",

        /**
         * Array of anticipation types which are currently visible. Expected to be updated by anticipation animation behavior.
         * @type {string[]}
         */
        ANTICIPATIONS_VISIBLE = "SlotGame:AnticipationsVisible",

        /**
         * True if the a response has been recieved. Reset at the start of a new round.
         * @type {boolean}
         */
        RESPONSE_RECEIVED = "SlotGame:ResponseReceived",

        /**
         * True if a request has been made to shorten the level transition.  Reset at the start of any skippable transition.
         */
        TRANSITION_SKIPPED = "SlotGame:TransitionSkipped",

        /**
         * Indicates the game states for which the console controls should be enabled.
         * @type {string[]}
         */
        CONSOLE_ENABLED_GAME_STATES = "SlotGame:ConsoleEnabledGameStates",

        /**
         * True if the current game state is in the list provided by CONSOLE_ENABLED_GAME_STATES; otherwise, false.
         * @type {boolean}
         */
        SHOULD_ENABLE_CONSOLE = "SlotGame:ShouldEnableConsole",

        /**
         * Indicates which game states define a "base game" round.
         * @type {string[]}
         */
        BASE_GAME_ROUND_GAME_STATES = "SlotGame:BaseGameRoundGameStates",

        /**
         * Indicates if the current state is considered a "base game" state.
         * @type {boolean}
         */
        IS_BASE_GAME_STATE = "SlotGame:IsBaseGameState",

        /**
         * Indicates game states in which a new bet is to be made.
         * @type {string[]}
         */
        NEW_BET_GAME_STATES = "SlotGame:NewBetGameStates",

        /**
         * Indicates if the current state is one which a new bet should be made.
         * @type {boolean}
         */
        IS_NEW_BET_STATE = "SlotGame:IsNewBetState",

        /**
         * Indicates if quick spin (or turbo) is available AND enabled.
         */
        DO_QUICK_SPIN = "DO_QUICK_SPIN",

        /**
         * Indicates if turbo spin is available AND enabled.
         */
        DO_TURBO_SPIN = "DO_TURBO_SPIN",

        /**
         * Indicates if quick stop is available AND requested.
         */
        DO_QUICK_STOP = "DO_QUICK_STOP",

        /**
         * Indicates if quick stop is available AND requested OR
         * if quick/turbo spin is available AND enabled
         */
        DO_QUICK_STOP_OR_QUICK_SPIN = "DO_QUICK_STOP_OR_QUICK_SPIN",

        /**
         * Indicates if quick stop is available AND requested AND
         * if quick/turbo spin is available AND enabled
         */
        DO_QUICK_STOP_AND_QUICK_SPIN = "DO_QUICK_STOP_AND_QUICK_SPIN",

        /**
         * Indicates if in a refresh state.
         */
        IS_REFRESH = "SlotGame:IS_REFRESH",

        /**
         * Indicates if the current bet is valid (within bet bounds)
         */
        IS_BET_VALID = "SlotGame:IS_BET_VALID",

        /**
         * TRUE if reels are in motion
         * @type {boolean}
         */
        IS_SPINNING = "SlotGame:IsSpinning",

        /**
         * The ACTUAL bet size that was used to initiate the spin. In cases such as respins, this might actually
         * differ from the bet settings defined server-side. By default, it's the current bet size (Zen.Slots.BetData.BET_SIZE).
         *
         * This should be set at the start of the spin and maintained all the way through until either the next spin
         * or until the bet size actually changes.
         * @type {number}
         */
        ACTUAL_BET_SIZE = "SlotGame:ActualBetSize",

        /**
         * Indicates if spin conditions are currently invalid.
         */
        INVALID_SPIN_CONDITIONS = "SlotGame:InvalidSpinConditions",

        /**
         * The multiple of {@link Zen.Slots.GameData.ACTUAL_BET_SIZE} that was last won based on the winAmount field in the current
         * {@link Zen.Slots.ISpinResult}. This can return a non-whole number as it solely represents the result of that division.
         * @type {number}
         */
        WIN_MULTIPLE = "SlotGame:WinMultiple",

        /**
         * The multiple of {@link Zen.Slots.GameData.ACTUAL_BET_SIZE} that was last won based on the totalWinAmount field in the current
         * {@link Zen.Slots.ISpinResult}. This can return a non-whole number as it solely represents the result of that division.
         * @type {number}
         */
        TOTAL_WIN_MULTIPLE = "SlotGame:TotalWinMultiple",

        /**
         * Game states that represent free spins (normal, super, or max).
         * @type {string[]}
         */
        FREE_SPINS_GAME_STATES = "SlotGame:FreeSpinsGameStates",

        /**
         * Indicates if the current state is a free spins state.
         * @type {boolean}
         */
        IS_FREE_SPINS_STATE = "SlotGame:IsFreeSpinsState",

        /**
         * Game states that represent free spins option selection.
         * @type {string[]}
         */
        FREE_SPINS_OPTION_GAME_STATES = "SlotGame:FreeSpinsOptionGameStates",

        /**
         * Indicates if the current state is a free spins option state.
         * @type {boolean}
         */
        IS_FREE_SPINS_OPTION_STATE = "SlotGame:IsFreeSpinsOptionState",
    }
}