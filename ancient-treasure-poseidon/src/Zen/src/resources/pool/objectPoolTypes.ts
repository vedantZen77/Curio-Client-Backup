module Zen.Resources {

    /**
     * ObjectPoolTypes enumeration. If other pools are desired that are not messages,
     * The type should be entered here.
     */
    export enum ObjectPoolTypes {

        /**
         * Message type object.
         */
        MESSAGE = "Message",
    }

    /**
     * Object pool default settings enumeration.
     */
    export enum ObjectPoolDefaults {

        /**
         * Name of the default message pool used.
         */
        MESSAGE = "defaultMessagePool",
    }
}