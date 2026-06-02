module Zen {

    /**
     * Helper error type to be thrown when a behavior is attached to an invalid entity type.
     */
    export class InvalidAttachmentError extends Error {

        /**
         * @param throwingObject The object which is throwing the error. Used for getting entity and class name references.
         * @param correctType The type of class which the throwing object should be attached to.
         * @param additionalInfo Optional. Additional info to append to the error.
         */
        public constructor( throwingObject: IBehavior, correctType: any, additionalInfo?: any ) {

            // Build an error message based on the passed data.
            let errorMessage = ObjectUtilities.getClassName( throwingObject ) + " '" + throwingObject.name + "' must be attached to object of type ";
            errorMessage += ( typeof correctType === "string" ? correctType : correctType.name ) + " but is instead attached to '";
            errorMessage += throwingObject.owner.name + "' of type " + ObjectUtilities.getClassName( throwingObject.owner ) + ". ";

            super( errorMessage );
            this.name = "InvalidAttachmentError";

            // Log additional info if provided
            if ( Utilities.exists( additionalInfo ) ) {
                zenDiagnostics.error( errorMessage, additionalInfo );
            }
        }
    }
}