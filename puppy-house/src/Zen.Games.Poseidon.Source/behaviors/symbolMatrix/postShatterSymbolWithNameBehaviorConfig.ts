module Game {

    /**
     * Represents the configuration for an instance of the PostShatterSymbolWithNameBehavior class.
     */
    export class PostShatterSymbolWithNameBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The symbol name that triggers a message when shattered
         */
        public triggerSymbol: string;

        /**
         * The Message Packages to post when the `triggerSymbol` is shattered.
         */
        public onTriggeredMessages: Zen.IMessagePackage[];

        /**
         * Optional list of game states where this behavior should not post messages.
         */
        public disableInGameStates: string[];

        /**
         * The default post type that should be used when message packages that don't
         * explicitly configure the post type are parsed.
         */
        public defaultPostType: Zen.MessagePostType = Zen.MessagePostType.POST_PRIORITY;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.retrieveRequiredFields( jsonConfiguration, ["triggerSymbol"] );
            this.retrieveOptionalFields( jsonConfiguration, ["onTriggeredMessages"],
                ( fieldValue ) => Zen.MessagePackage.fromJsonArray( fieldValue, this.defaultPostType ) );
            this.retrieveOptionalFields( jsonConfiguration, ["disableInGameStates"] );

            
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        PostShatterSymbolWithNameBehaviorConfig, PostShatterSymbolWithNameBehavior, "postShatterSymbolWithNameBehavior" ) );
}