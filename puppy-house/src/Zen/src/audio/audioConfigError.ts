module Zen {

    /**
     * Represents an error with the audio config.
     */
    export class AudioConfigError extends Error {

        /**
         * Initializes a new AudioConfigError, representing an issue with the core audio config.
         * @param message The error message.
         * @param configSection Optional. The config section containing the error.
         */
        public constructor( message: string, configSection?: any ) {
            super( message );
            this.name = "AudioConfigError";

            // Log additional info if provided
            if ( Utilities.exists( configSection ) ) {
                zenDiagnostics.error( "AudioConfigError: " + message, configSection );
            }
        }
    }
}