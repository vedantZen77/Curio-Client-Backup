module Zen {

    /**
     * Represents the configuration for a visibility behavior.
     */
    export class VisibilityBehaviorConfig extends Zen.BaseBehaviorConfig {
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( VisibilityBehaviorConfig, VisibilityBehavior, "visibility" ) );
}