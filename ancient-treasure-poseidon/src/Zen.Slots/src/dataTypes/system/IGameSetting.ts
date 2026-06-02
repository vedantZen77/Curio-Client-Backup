module Zen.Slots {

    /**
     * Describes an individual game setting.
     */
    export interface IGameSetting {

        /**
         * Associated data-key of the data manager this setting is associated with.
         */
        dataKey: string;

        /**
         * Code of the message that is sent when this setting should be enabled.
         */
        enabledMessage: string;

        /**
         * Code of the message that is sent when this setting should be disabled.
         */
        disabledMessage: string;
    }
}