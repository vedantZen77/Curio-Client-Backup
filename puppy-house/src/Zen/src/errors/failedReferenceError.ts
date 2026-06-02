module Zen {

    /**
     * Helper error type to be thrown when an object fails to get an entity or object reference.
     */
    export class FailedReferenceError extends Error {

        /**
         * @param throwingObject The object which is throwing the error. Used for getting entity and class name references.
         * @param failedReference The name of the reference which failed to be retrieved.
         * @param additionalInfo Optional. Additional info to append to the error.
         */
        public constructor( throwingObject: any, failedReference: string, additionalInfo?: any ) {

            // Build an error message based on the passed data.
            let errorMessage = ObjectUtilities.getClassName( throwingObject ) + " ";
            if ( throwingObject.name !== undefined ) {
                errorMessage += "'" + throwingObject.name + "' ";
            }
            errorMessage += "failed to get reference to object named '" + failedReference + "'. ";

            super( errorMessage );
            this.name = "FailedReferenceError";

            // Log additional info if provided
            if ( Utilities.exists( additionalInfo ) ) {
                zenDiagnostics.error( errorMessage, additionalInfo );
            }
        }
    }
}