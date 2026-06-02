module Game {

    /**
     * Represents the configuration of a FeatureBasedSkinBehavior instance.
     */
    export class FeatureBasedSkinBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {
    }

    // Register a factory for this behavior.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FeatureBasedSkinBehaviorConfig, FeatureBasedSkinBehavior, "featureBasedSkin" ) );
}