/// <reference path="../sprite/spriteComponentConfig.ts" />

module Zen {

    /**
     * Represents the configuration of a displacement map component.
     * NOTE: Only exists for clarification purposes as this is technically the same as sprite configuration.
     */
    export class DisplacementMapComponentConfig extends SpriteComponentConfig {
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( DisplacementMapComponentConfig, DisplacementMapComponent, "displacementMap" ) );
}
