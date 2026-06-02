module Zen {

    /**
     * A simple data object that defines the data shape of a MessagePackage.
     */
    export interface IMessagePackage {

        /**
         * Message code address to send the message on. Ones with a null code will not be posted went using standard package posting methods.
         */
        code: string;

        /**
         * (Optional) Data object to send in the message as a parcel.
         */
        parcel?: any;

        /**
         * (Optional) Message service type to use. Should default to MessagePostType.POST.
         */
        postType?: MessagePostType;

        /**
         * (Optional) Whether or not complex string replacements should be run against this package before it is processed.
         */
        doComplexParsing?: boolean;
    }
}