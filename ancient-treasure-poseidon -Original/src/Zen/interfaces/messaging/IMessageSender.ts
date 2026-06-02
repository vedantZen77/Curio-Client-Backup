module Zen {

    /**
     * Interface for message sender implementors that self publish through a send()
     * method.
     */
    export interface IMessageSender {
        /**
         * Publishes itself through the MessagePublisher
         */
        send(): boolean;
    }
}