module Game {

    /**
     * Represents the configuration for an instance of the PaylineSummaryBehavior class.
     */
    export class PaylineSummaryBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The number of spine components to create immediately. More will be created dynamically if a
         * summary display is requested which contains more paylines than the current count.
         */
        public initialCount: number;

        /**
         * The name of the spine component to clone for displaying summary paylines.
         */
        public paylineSpineComponentName: string;

        /**
         * The animations to play on any payline when a payline is displayed on it.
         */
        public standardAnimations: string;

        /**
         * The animation to play to cause a spine component to display a specific payline.
         * The index of the payline to be displayed will be appended to this animation name.
         */
        public paylineAnimationPrefix: string;

        /**
         * The messages which should clear out the summary, hiding all paylines.
         */
        public clearMessages: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.paylineSpineComponentName === undefined ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "paylineSpineComponentName",
                    "This should be the name of the spine component used to display paylines." );
            }
            if ( jsonConfiguration.standardAnimations === undefined ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "standardAnimations",
                    "This should be the name of animations to play on all paylines when displaying them for the summary." );
            }

            this.paylineSpineComponentName = jsonConfiguration.paylineSpineComponentName;
            this.standardAnimations = jsonConfiguration.standardAnimations;
            this.paylineAnimationPrefix = Zen.Utilities.valueOrDefault( jsonConfiguration.paylineAnimationPrefix, "Payline" );
            this.initialCount = Zen.Utilities.valueOrDefault( jsonConfiguration.initialCount, 8 );
            this.clearMessages = Zen.Utilities.valueOrDefault( jsonConfiguration.clearMessages, [] );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( PaylineSummaryBehaviorConfig, PaylineSummaryBehavior, "paylineSummary" ) );
}