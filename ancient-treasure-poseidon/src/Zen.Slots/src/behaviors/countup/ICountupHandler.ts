module Zen.Slots {

    /**
     * Object that listens to the current count up state. Called directly by the 
     * rich count up manager to avoid message spam.
     */
    export interface ICountupHandler {

        /**
         * Method called when the associated count up is updated
         * @param value 
         */
        updateValue( value: number ): void;
    }
}