module Zen {

    /**
     * Represents the configuration of a list of spin button indices that map to a transform
     */
    export interface ISpinButtonIndicesTransform {

        /**
         * List of spin button indices that map to the transform
         */
        indices: number[];

        /**
         * The transform used when the spin button is a particular index
         */
        transform: Transform;
    }

    /**
     * Represents the configuration for spin button device overrides. The portrait and landscape fields 
     * within the mobile object will not be merged immediately, but instead will be sent to the object when the 
     * orientation changes via its handleDeviceOverride() function or when the spin button position is changed on mobile
     */
    export interface ISpinButtonDeviceOverrides {

        /**
         * The overrides for mobile. Any fields other than "landscape" and "portrait" will act as config overrides at
         * configuration time.
         */
        mobile?: {

            /**
             * Properties to be sent to the object when it changes to landscape orientation. 
             */
            landscape?: ISpinButtonIndicesTransform[];

            /**
             * Properties to be sent to the object when it changes to portrait orientation.
             */
            portrait?: ISpinButtonIndicesTransform[];
        };
    }
}