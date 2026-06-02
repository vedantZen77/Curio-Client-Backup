module Zen {

    /**
     * Helper error type to be thrown when there is a field missing in a Zen configuration.
     */
    export class MissingConfigFieldError extends Error {

        /**
         * @param throwingObject The object which is throwing the error. Used for getting a class name reference.
         * @param entityName The name of the malconfigured entity.
         * @param missingField The field which is missing from the entity.
         * @param additionalInfo Optional. Additional info to append to the error.
         */
        public constructor( throwingObject: any, entityName: string, missingField: string, additionalInfo?: any ) {
            let errorMessage = `${ObjectUtilities.getClassName( throwingObject )} with name '${entityName}' is missing required field ${missingField}. `;

            super( errorMessage );
            this.name = "MissingConfigFieldError";

            // Log additional info if provided
            if ( Utilities.exists( additionalInfo ) ) {
                zenDiagnostics.error( errorMessage, additionalInfo );
            }
        }
    }
}