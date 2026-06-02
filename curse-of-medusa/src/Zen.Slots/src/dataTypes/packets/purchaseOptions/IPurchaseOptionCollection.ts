module Zen.Slots {

    /**
     * A collection of information relating to purchase options available for the user to purchase
     * This does NOT indicate if the ability to purchase features has been enabled/or disabled.
     * For that information, see @type {RegulatoryData.PURCHASE_OPTION}
     */
    export interface IPurchaseOptionCollection {

        /**
         * ID of response
         */
        readonly id?: string;

        /**
         * The dictionary of purchase options
         */
        readonly options: NumericDictionary<IPurchaseOption>;

        /**
         * The max cost for any purchase option
         */
        readonly maxCost: number;
    }
}