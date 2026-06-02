module Game {

    export class IntroSkipPreferenceBehaviorConfig extends Zen.BaseBehaviorConfig {
        /** Message to listen for, typically fired by the Continue button */
        public continueMessageCode: string;
        /** Message fired when the spin button is clicked */
        public spinClickMessageCode: string;
        /** Name of the toggle control to read (must be a direct child of the owner) */
        public toggleControlName: string;

        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.continueMessageCode = jsonConfiguration.continueMessageCode;
            this.spinClickMessageCode = jsonConfiguration.spinClickMessageCode;
            this.toggleControlName = jsonConfiguration.toggleControlName;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( IntroSkipPreferenceBehaviorConfig, IntroSkipPreferenceBehavior, "introSkipPreference" )
    );
}


