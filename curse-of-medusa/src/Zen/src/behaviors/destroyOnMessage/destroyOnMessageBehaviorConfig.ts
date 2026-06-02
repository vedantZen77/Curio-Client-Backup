/// <reference path="../triggerOnMessage/triggerOnMessageBehaviorConfig.ts" />
/// <reference path="../behaviorFactory.ts" />
/// <reference path="../../managers/behaviorManager.ts" />
/// <reference path="destroyOnMessageBehavior.ts" />

module Zen {

    /**
     * Configuration class for DestroyOnMessageBehavior.
     */
    export class DestroyOnMessageBehaviorConfig extends TriggerOnMessageBehaviorConfig {
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( DestroyOnMessageBehaviorConfig, 
                                     DestroyOnMessageBehavior, 
                                     "destroyOnMessage" ) );
}