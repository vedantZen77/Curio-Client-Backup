module Zen.Messages.Data {

    /**
     * Enumeration of data messages
     */
    export enum Operations {

        /**
         * Message posted to set a value via the DataManager
         * Parcel is of the form { dataKey: string, dataParam?: string, value: any }
         */
        DO_SET_VALUE = "Zen.Messages.Data.Operations.DO_SET_VALUE"
    }
}
