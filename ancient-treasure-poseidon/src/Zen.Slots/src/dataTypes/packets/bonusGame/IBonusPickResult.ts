module Zen.Slots {

    /**
     * Container for an individual pick result in a bonus game
     */
    export interface IBonusPickResult {

        /**
         * The ID of the result
         */
        readonly id: string;

        /**
         * The raw value of the result
         */
        readonly rawValue: number;

        /**
         * The value of the result
         */
        readonly value: number;

        /**
         * The credit value of the result
         */
        readonly credits: number;

        /**
         * Metadata related to the pick, as provided by the service configuration
         */
        readonly metaData?: any;
    }
}