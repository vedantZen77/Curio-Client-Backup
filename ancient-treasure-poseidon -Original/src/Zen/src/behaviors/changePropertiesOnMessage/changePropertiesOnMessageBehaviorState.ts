module Zen {

    /**
     * Schema for entries in the configured states array for [[ChangePropertiesOnMessageBehavior]]s.
     */
    export interface IChangePropertiesOnMessageEntry {

        /**
         * Optional. Default false. Whether or not this entry should be applied as soon as the behavior is loaded.
         */
        isDefault?: boolean;

        /** 
         * The messages which should trigger this state. 
         */
        messages: string;

        /** 
         * The properties to set on the owning object when any of the above messages are received, mapped to the value
         * those properties should be set to. Optional if getPropertiesFromParcel is true.
         * 
         * These are only applied if the state has no conditions or its conditions pass.
         */
        properties: Dictionary<any>;

        /** 
         * The properties to set on the owning object when any of the above messages are received, mapped to the value
         * those properties should be set to. Optional if getPropertiesFromParcel is true.
         *
         * These are only applied if the state has conditions which fail to pass.
         */
        propertiesOnConditionsFail: Dictionary<any>;

        /**
         * Optional. Default false. If true, the parcel will ALSO be interpreted as properties to apply to the message
         * just like the properties field above.
         */
        getPropertiesFromParcel?: boolean;

        /**
         * Optional. A set of conditions which must be met for this entry to be valid and the properties to be applied.
         */
        conditions?: {

            /**
             * A mapping of keys to check in the data manager and their expected values.
             */
            dataKeys?: Dictionary<any>;

            /**
             * A mapping of fields to check in the received parcel and their expected values.
             */
            parcel?: Dictionary<any>;
        };
    }
}