module Zen {

    /**
     * Represents the configuration for an instance of the MessageProxyBehavior class.
     */
    export class MessageProxyBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Input message codes to listen for.
         */
        public inputs: string[];

        /**
         * The list of cases to evaluate when an input message is received.  This supports the legacy format of specifying
         * "conditions", "outputs" and/or "outputsOnFailure" directly (next to "inputs"), which will result in a single "case"
         * created from those.
         */
        public cases: MessageProxyCaseConfig[];

        /**
         * (Optional) If true, after posting the message(s) for the first case that has passing conditions, the rest of the cases
         * will not be evaluated (no messages will be sent for them).  Defaults to false (all cases are always evaluated).
         */
        public stopOnFirstPassingCase = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.inputs = jsonConfiguration.inputs ?? [];

            this.cases = ( jsonConfiguration.cases as any[] )?.map( ( eachCase ) => new MessageProxyCaseConfig( eachCase ) );
            if ( Utilities.exists( this.cases ) ) {
                assert( !Utilities.exists( jsonConfiguration.conditions ), `If "cases" is specified, cannot also specify "conditions"` );
                assert( !Utilities.exists( jsonConfiguration.outputs ), `If "cases" is specified, cannot also specify "outputs"` );
                assert( !Utilities.exists( jsonConfiguration.outputsOnFailure ), `If "cases" is specified, cannot also specify "outputsOnFailure"` );
            } else {
                this.cases = [new MessageProxyCaseConfig( jsonConfiguration )];
            }

            this.stopOnFirstPassingCase = jsonConfiguration.stopOnFirstPassingCase ?? this.stopOnFirstPassingCase;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageProxyBehaviorConfig, MessageProxyBehavior, "messageProxy" ) );
}