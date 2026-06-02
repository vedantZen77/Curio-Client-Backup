module Zen {

    /**
     * A container for a packet request
     */
    export class PacketRequestParcel {

        /**
         * The server request type
         */
        public requestType: string;

        /**
         * (Optional) The verb to send with the request packet
         * Only needs to be specified for features where the requestVerb is different than the requestType
         */
        public requestVerb: string;

        /**
         * (Optional) The name of the feature related to this request
         * Currently only used by Quantum
         */
        public featureName: string;

        /**
         * Optional array of parameters to pass to the packet request, which in turn is used
         * to build the raw packet request data below
         */
        public parameters: string[];

        /**
         * The raw packet request data
         */
        public requestData: any;

        /**
         * The raw packet response data
         */
        public responseData: any;

        /**
         * (Optional) The callback to use for the packet response.
         *
         * If you want this to be called, you must use "Zen.ServerManager.sendRequestParcel" explicitly.
         */
        public callback: ( parcel: PacketRequestParcel ) => void;

        /**
         * The default constructor
         * @param requestType The server request type
         * @param requestData The raw packet data
         */
        public constructor( requestType: string, requestData: any, parameters?: string[] ) {
            this.requestType = requestType;
            this.requestData = requestData;
            this.parameters = parameters;
        }
    }
}