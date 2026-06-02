module Zen {

    /**
     * The configuration class for UpdateTransformOnMessageConfig
     * it is identical to TriggerOnMessageConfig except that it is not abstract.
     */
    export class UpdateTransformOnMessageConfig extends TriggerOnMessageBehaviorConfig {
        
        private _optionalFields: string[] = [
            "applyAlpha"
        ];

        /**
         * (Optional) Flag of whether the alpha channel should be applied (if it exists).
         * Defaults to off for backwards compatibility.
         */
        public applyAlpha: boolean = false;

        /**
         * Populates the configuration data passed into this object.
         * @param jsonConfiguration {any}
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }

    Zen.BehaviorManager.registerFactory( 
        new Zen.BehaviorFactory( UpdateTransformOnMessageConfig, 
                                 UpdateTransformOnMessageBehavior, 
                                 "updateTransformOnMessage" ) );    
}