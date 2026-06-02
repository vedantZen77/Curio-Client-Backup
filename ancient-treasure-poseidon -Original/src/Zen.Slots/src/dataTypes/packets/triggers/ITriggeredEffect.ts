module Zen.Slots {

    /**
     * Represents a triggered effect (such as an additional win), as provided by the game service adapter.
     * This could have any number of different definitions; it's up to the game to interpret it
     */
    export interface ITriggeredEffect {

        /**
         * The ID of the trigger effect
         */
        readonly id: string;

        /**
         * The type of the trigger effect
         */
        readonly type: string;

        /**
         * (Optional) The win amount of the effect
         */
        readonly winAmount?: number;

        /**
         * (Optional) The number of times this effect is applied
         */
        readonly numTimesApplied?: number;

        /**
         * (Optional) The number of free spins added
         */
        readonly freeSpinNum?: number;

        /**
         * Any meta data provided as part of the trigger effect.
         * 
         * This is likely VERY game specific.
         */
        readonly metaData?: any;
    }
}