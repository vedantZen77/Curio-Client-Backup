module Zen.Slots {

    /**
     * Enumeration of data keys that can be requested from, among other places, the game service adapter
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.SlotData.INITIAL_STATE );
     *      Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
     */
    export enum SlotData {

        /**
         * Get the initial reel state. Used on refresh situations.
         * @type {IReelState}
         */
        INITIAL_STATE = "Slot.InitialState",

        /**
         * Simplified version of initial reel state; only returns array of symbols
         * Used by cascade games that don't care about reel positions.
         * If a spinning reel game attempts to use this, this SHOULD generate an exception.
         * @type {string[]}
         */
        INITIAL_SYMBOLS = "Slot.InitialSymbols",

        /**
         * Get the "spin result", which defines the symbols in the vis area and any
         * wins in the packet response
         * @type {Zen.Slots.ISpinResult}
         */
        SPIN_RESULT = "Slot.SpinResult",

        /**
         * Get the reel state for a given reel set.
         * In ASF, this might be meaningless because the packet may not provide all the information 
         *      for every reel set. Therefore, for now, it is not fully supported.
         * In Recode, the packet does provide that information, so it will provide it accordingly
         * @type {IReelState}
         */
        REEL_SET_STATE = "Slot.ReelSetState",

        /**
         * Get the cost of each reel's respin feature.
         * If the game does not support reel respins, this will generate an exception.
         * In a cascade game, this will also generate an exception.
         * @type {Zen.Slots.IRespinCost[]}
         */
        RESPIN_COSTS = "Slot.Respins",

        /**
         * The ID of the last respin that was made.
         * For single-reel respin, this is the last reel respun
         * For locking reels, this is the mapped ID of which reels were locked
         * @type {string}
         */
        LAST_RESPIN_ID = "Slot.LastRespinID",

        /**
         * Get the number of free spins awarded
         * @type {number}
         */
        FREE_SPINS_AWARDED = "Slot.FreeSpinsAwarded",

        /**
         * Get the number of free spins added this spin
         * @type {number}
         */
        FREE_SPINS_ADDED = "Slot.FreeSpinsAdded",

        /**
         * Get the number of free spins remaining
         * @type {number}
         */
        FREE_SPINS_REMAINING = "Slot.FreeSpinsRemaining",

        /**
         * Get the free spins multiplier
         * @type {number}
         */
        FREE_SPINS_MULTIPLIER = "Slot.FreeSpinsMultiplier",

        /**
         * Get an array of trigger conditions
         * @type {ITriggerCondition[]}
         */
        TRIGGER_CONDITIONS = "Slot.TriggerConditions",

        /**
         * Gets a dictionary of all the reel definitions
         * @type {Dictionary<string[]>}
         */
        REELS = "Slot.Reels",
    }
}