module Zen {

    /**
     * Represents the configuration for a single case of a MessageProxyBehavior.
     */
    export class MessageProxyCaseConfig extends BaseConfig {

        /**
         * Output messages codes that will be posted when an input is received. If condition(s)
         * are configured, they must all pass in order for these messages to be sent.
         */
        public outputs: MessagePackage[];

        /**
         * (Optional) Optional conditions that must pass in order for outputs to be sent. If
         * conditions do not pass, messages configured in outputsOnFailure will be sent instead.
         */
        public conditions: Conditional;

        /**
         * (Optional) Messages that will be sent if configured condition(s) do not pass.
         */
        public outputsOnFailure: MessagePackage[];

        public constructor( jsonConfiguration: any ) {
            super();
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.outputs = MessagePackage.fromJsonArray( jsonConfiguration.outputs, MessagePostType.POST_PRIORITY );
            this.outputsOnFailure = MessagePackage.fromJsonArray( jsonConfiguration.outputsOnFailure, MessagePostType.POST_PRIORITY );
            if ( Utilities.exists( jsonConfiguration.conditions ) ) {
                this.conditions = new Conditional( jsonConfiguration.conditions );
            }
        }
    }
}