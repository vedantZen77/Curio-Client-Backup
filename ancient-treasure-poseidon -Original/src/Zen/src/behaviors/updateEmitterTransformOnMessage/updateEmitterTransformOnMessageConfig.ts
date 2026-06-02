/// <reference path="../updateTransformOnMessage/updateTransformOnMessageConfig.ts" />

module Zen {

    /**
     * The configuration class for UpdateEmitterTransformOnMessageConfig
     * it is identical to TriggerOnMessageConfig except that it is not abstract.
     */
    export class UpdateEmitterTransformOnMessageConfig extends UpdateTransformOnMessageConfig {

    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( UpdateEmitterTransformOnMessageConfig,
            UpdateEmitterTransformOnMessageBehavior,
            "updateEmitterTransformOnMessage" ) );
}