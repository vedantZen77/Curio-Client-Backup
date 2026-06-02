module Zen {

    /**
     * An IDebugLogger may be implemented by a class and then added to the Log class to capture any logging messages,
     * and then store/display that logging information in whichever way is intended by the IDebugLogger. For example,
     * a IDebugLogger might output to the web browser's console or perform a request on an external REST service.
     */
    export interface IDebugLogger extends IDestroyable {

        /**
         * Outputs an ERROR debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        error( message: string, caller?: any ): void;

        /**
         * Outputs a WARN debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        warn( message: string, caller?: any ): void;

        /**
         * Outputs a INFO debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        info( message: string, caller: any ): void;

        /**
         * Outputs a DEBUG debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        debug( message: string, caller?: any ): void;

        /**
         * Outputs a DATA debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        data( message: string, caller?: any ): void;

        /**
         * Outputs a thin div line.
         */
        div(): void;

        /**
         * Outputs a header.
         * @param message   Header message.
         * @param caller    Header caller.
         */
        header( message: string, caller?: any ): void;

        /**
         * Outputs a footer.
         * @param message   Footer message.
         * @param caller    Footer caller.
         */
        footer( message: string, caller?: any ): void;
    }
}
