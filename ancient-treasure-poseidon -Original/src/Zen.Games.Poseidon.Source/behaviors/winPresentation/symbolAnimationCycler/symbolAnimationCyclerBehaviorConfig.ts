module Game {

    /**
     * Represents the configuration for an instance of the SymbolAnimationCyclerBehavior class.
     */
    export class SymbolAnimationCyclerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Message sent when cycling the animations should begin.
         */
        public startCyclingMessages: string[];

        /**
         * Message sent when cycling the animations should stop.
         */
        public stopCyclingMessages: string[];

        /**
         * The minimum amount of time before an individual symbol plays its animation.
         */
        public minCycleTime: number;

        /**
         * The maximum amount of time before an individual symbol plays its animation.
         */
        public maxCycleTime: number;

        /**
         * The animation to be played.
         */
        public animationId: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // startCyclingMessages
            if ( Zen.Utilities.exists( jsonConfiguration.startCyclingMessages ) ) {
                this.startCyclingMessages = jsonConfiguration.startCyclingMessages;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "startCyclingMessages" );
            }

            // stopCyclingMessages
            if ( Zen.Utilities.exists( jsonConfiguration.stopCyclingMessages ) ) {
                this.stopCyclingMessages = jsonConfiguration.stopCyclingMessages;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "stopCyclingMessages" );
            }

            // minCycleTime
            if ( Zen.Utilities.exists( jsonConfiguration.minCycleTime ) ) {
                this.minCycleTime = jsonConfiguration.minCycleTime;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "minCycleTime" );
            }

            // maxCycleTime
            if ( Zen.Utilities.exists( jsonConfiguration.maxCycleTime ) ) {
                this.maxCycleTime = jsonConfiguration.maxCycleTime;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "maxCycleTime" );
            }

            // animationId
            if ( Zen.Utilities.exists( jsonConfiguration.animationId ) ) {
                this.animationId = jsonConfiguration.animationId;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "animationId" );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        SymbolAnimationCyclerBehaviorConfig, SymbolAnimationCyclerBehavior, "symbolAnimationCycler" ) );
}