/// <reference path="../enums/ASFCollections.ts" />

module Zen.GameServiceAdapter {

    /**
     * Interface for the ASF-specific data containers
     */
    export interface IASFDataContainer {

        /**
         * The unique ID of this data container
         */
        readonly id: ASFCollection;
    }
}