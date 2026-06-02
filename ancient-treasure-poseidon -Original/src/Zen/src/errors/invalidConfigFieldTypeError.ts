module Zen {

    /**
     * Helper error type to be thrown when a field is configured with an invalid type.
     */
    export class InvalidConfigFieldTypeError extends Error {

        /**
         * @param throwingObject The object which is throwing the error. Used for getting a class name reference.
         * @param invalidConfig The configuration containing the invalid value.
         * @param invalidField The field which is configured incorrectly.
         * @param additionalInfo Optional. Additional info to append to the error.
         */
        public constructor( throwingObject: any, invalidConfig: any, invalidField: string, correctType: any, additionalInfo?: any ) {
            let errorMessage = `${ObjectUtilities.getClassName( throwingObject )} with name '${invalidConfig.name}' has invalid value `;
            errorMessage += `${invalidConfig[invalidField]} for field '${invalidField}'. It should be of type `;
            errorMessage += ( typeof correctType === "string" ? correctType : correctType.name ) + ". ";

            super( errorMessage );
            this.name = "InvalidConfigFieldTypeError";

            // Log additional info if provided
            if ( Utilities.exists( additionalInfo ) ) {
                zenDiagnostics.error( errorMessage, additionalInfo );
            }
        }
    }
}