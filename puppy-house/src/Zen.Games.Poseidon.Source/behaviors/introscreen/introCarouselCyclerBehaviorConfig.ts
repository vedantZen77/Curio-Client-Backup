module Game {

    export class IntroCarouselCyclerBehaviorConfig extends Zen.BaseBehaviorConfig {
        /** Interval in seconds between component swaps */
        public cycleInterval: number;

        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.cycleInterval = jsonConfiguration.cycleInterval || 2.0;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( IntroCarouselCyclerBehaviorConfig, IntroCarouselCyclerBehavior, "introCarouselCycler" )
    );
}

