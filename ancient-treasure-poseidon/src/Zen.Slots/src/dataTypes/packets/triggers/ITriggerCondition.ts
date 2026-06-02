module Zen.Slots {

    /**
     * Represents a trigger condition and a collection of child conditions and effects, 
     * as provided by the game service adapter.
     * 
     * This could have any number of different definitions; it's up to the game to interpret it
     */
    export interface ITriggerCondition {

        /**
         * The ID of the trigger effect
         */
        readonly id: string;

        /**
         * The type of the trigger effect
         */
        readonly type: string;

        /**
         * Array of child trigger conditions
         */
        readonly conditions: ITriggerCondition[];

        /**
         * Array of triggered effects for this condition.
         * Generally there should be only one, but you never know.
         */
        readonly effects: ITriggeredEffect[];

        /**
         * Any meta data provided as part of the trigger condition.
         * 
         * This is likely VERY game specific.
         */
        readonly metaData?: any;
    }
}