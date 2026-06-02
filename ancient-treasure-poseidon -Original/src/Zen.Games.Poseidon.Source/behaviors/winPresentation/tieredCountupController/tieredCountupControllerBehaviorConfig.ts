module Game {

    /**
     * Represents the configuration for an instance of the TieredCountUpScaleBehavior class.
     */
    export class TieredCountUpControllerBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The bet multiples at which each win tier occurs.
         */
        public winTiers: number[];

        /**
         * The delay in seconds to use before triggering the tween for each tier.
         *
         * If the triggered numeric win tier exceeds the number of values configured for this field, the last value in the array
         * will be used.
         */
        public tierTweenDelays: number[];

        /**
         * Configs of tweens that should be run on the owning object when a count up starts at each tier. The win tier hit (e.g.
         * the 3rd element in the {@link winTiers} array) will trigger the equivalent tween (the 3rd element in this array).
         *
         * If the triggered numeric win tier exceeds the number of values configured for this field, the last value in the array
         * will be used.
         */
        public tierTweens: Zen.ITweenConfig[];

        /**
         * The message packages to post for each tier when the countup starts.
         */
        public tierStartMessages: Zen.MessagePackage[][] = [];

        /**
         * The message packages to post when the tier's tween behavior (from the associated tier index in {@link tierTweenBehaviors})
         * completes.
         */
        public tierTweenCompleteMessages: Zen.MessagePackage[][] = [];

        /**
         * The message packages to post for each tier when the countup lingers.
         */
        public tierLingerMessages: Zen.MessagePackage[][] = [];

        /**
         * The message packages to post for each tier when the countup completes.
         */
        public tierCompleteMessages: Zen.MessagePackage[][] = [];

        /**
         * The duration the owner's visibility should hold for before fading out when the count-up is interrupted via spin.
         */
        public interruptHoldDuration: number;

        /**
         * The duration the owning object's fade out should take once it is being hidden after a spin interrupt.
         */
        public fadeOutDuration: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Verify that the required fields exist.
            if ( !Zen.Utilities.exists( jsonConfiguration.winTiers ) ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "winTiers" );
            }

            // Copy in data since it has already been verified.
            this.winTiers = jsonConfiguration.winTiers;
            this.tierTweenDelays = jsonConfiguration.tierTweenDelays;
            this.tierTweens = jsonConfiguration.tierTweens;
            this.interruptHoldDuration = Zen.Utilities.valueOrDefault( jsonConfiguration.interruptHoldDelay, 0.5 );
            this.fadeOutDuration = Zen.Utilities.valueOrDefault( jsonConfiguration.fadeOutDuration, 0.1 );

            // Parse out the tier messages.
            if ( Zen.Utilities.exists( jsonConfiguration.tierStartMessages ) ) {
                for ( const tierStartMessage of jsonConfiguration.tierStartMessages ) {
                    this.tierStartMessages.push( Zen.MessagePackage.fromJsonArray( Zen.ArrayUtilities.wrapAsArray( tierStartMessage ) ) );
                }
            }
            if ( Zen.Utilities.exists( jsonConfiguration.tierTweenCompleteMessages ) ) {
                for ( const tierTweenCompleteMessage of jsonConfiguration.tierTweenCompleteMessages ) {
                    this.tierTweenCompleteMessages.push( Zen.MessagePackage.fromJsonArray( Zen.ArrayUtilities.wrapAsArray( tierTweenCompleteMessage ) ) );
                }
            }
            if ( Zen.Utilities.exists( jsonConfiguration.tierLingerMessages ) ) {
                for ( const tierLingerMessage of jsonConfiguration.tierLingerMessages ) {
                    this.tierLingerMessages.push( Zen.MessagePackage.fromJsonArray( Zen.ArrayUtilities.wrapAsArray( tierLingerMessage ) ) );
                }
            }
            if ( Zen.Utilities.exists( jsonConfiguration.tierCompleteMessages ) ) {
                for ( const tierCompleteMessage of jsonConfiguration.tierCompleteMessages ) {
                    this.tierCompleteMessages.push( Zen.MessagePackage.fromJsonArray( Zen.ArrayUtilities.wrapAsArray( tierCompleteMessage ) ) );
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( TieredCountUpControllerBehaviorConfig, TieredCountUpControllerBehavior,
        "tieredCountUpController" ) );
}