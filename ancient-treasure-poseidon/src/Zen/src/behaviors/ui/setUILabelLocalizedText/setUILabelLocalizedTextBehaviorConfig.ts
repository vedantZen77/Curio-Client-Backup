module Zen {

    /**
     * Represents the configuration for an instance of the SetUILabelLocalizedTextBehavior class.
     */
    export class SetUILabelLocalizedTextBehaviorConfig extends TriggerOnMessageBehaviorConfig {

    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SetUILabelLocalizedTextBehaviorConfig, SetUILabelLocalizedTextBehavior, "setUILabelLocalizedText" ) );
}