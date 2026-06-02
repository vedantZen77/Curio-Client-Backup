module Zen.Console {

    export class SetAntiBetValueTextBehaviorConfig extends TriggerOnMessageBehaviorConfig {
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( SetAntiBetValueTextBehaviorConfig, SetAntiBetValueTextBehavior, "setAntiBetValueText" )
    );
}

