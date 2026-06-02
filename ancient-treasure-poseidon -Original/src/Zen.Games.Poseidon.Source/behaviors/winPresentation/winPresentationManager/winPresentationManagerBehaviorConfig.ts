module Game {

    /**
     * Configuration for a persistent manager that handles a spin result's entire win presentation.
     */
    export class WinPresentationManagerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Incoming message codes which trigger the win presentation to start.
         */
        public doStartMessages: string[];

        /**
         * (Optional) Incoming message codes which indicate that, as far as the win presentation is concerned,
         * the countup has completed.
         */
        public doCountupCompleteMessages: string[];

        /**
         * (Optional) Incoming message codes which signal some win-presentation-terminating interruption has
         * occurred.  Note that the win presentation still has the freedom to determine if it actually
         * terminates or not, but generally it would.
         */
        public doInterruptMessages: string[];

        /**
         * (Optional) Outgoing messages (could be simply codes or MessagePackages) that are posted when the
         * win presentation has reached a point from which outside sequencing can advance.  Note that after
         * these messages have posted the win presentation may continue to run in some fashion.
         */
        public onFinishedMessages: Zen.MessagePackage[];

        /**
         * (Optional) Outgoing messages (could be simply codes or MessagePackages) that are posted once an
         * activated win presentation has fully completed and has no more presenting to do.
         */
        public onClearedMessages: Zen.MessagePackage[];

        /**
         * **NOTE** that in the configuration json this field is defined as an array.  The parsing logic
         * contained here manages translating that array to a key-value map.
         *
         * Map of a driver name to the configuration to construct that driver with.  These configurations
         * must have a type field that has been registered as some constructor to the generic Factory, and
         * may contain additional parameters as determined by that implementation.  A driver is constructed
         * upon starting each win presentation and destroyed upon completion such that the manager only
         * handles one instance at a time.
         */
        public driverConfigs: Zen.Dictionary<any> = {};

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson( json: any ): void {
            super.populateFromJson( json );

            // Required direct assignment fields
            this.retrieveRequiredFields( json, ["doStartMessages"] );

            // Optional direct assignment fields
            this.retrieveOptionalFields( json, ["doCountupCompleteMessages", "doInterruptMessages"] );

            // Optional MessagePackage array fields
            this.retrieveOptionalFields( json, ["onFinishedMessages", "onClearedMessages"],
                ( fieldValue: any ) => Zen.MessagePackage.fromJsonArray( fieldValue, this.defaultPostType ) );

            // Required driverConfigs field (translates from an array to a map by driver name)
            this.retrieveRequiredFields( json, ["driverConfigs"],
                ( fieldValue: any ) => {

                    const configMap: Zen.Dictionary<any> = {};

                    for ( const driverConfig of fieldValue ) {
                        configMap[driverConfig.name] = driverConfig;
                    }

                    return configMap;
                } );
        }
    }

    // Register this factory
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        WinPresentationManagerBehaviorConfig, WinPresentationManagerBehavior, "winPresentationManager" ) );
}