module Zen {

    /**
     * Interface for a DataOnMessage behavior node.
     */
    export interface IDataOnMessage {

        /**
         * Message to listen for.
         */
        message: string;

        /**
         * Data key to apply to.
         */
        dataKey: string;

        /**
         * Data value to set.
         */
        value: any;
    }
}