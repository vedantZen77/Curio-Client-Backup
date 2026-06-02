module Zen.Console {

    /**
     * Represents the configuration for a debug shape component.
     */
    export class DynamicUIShapeComponentConfig extends Zen.GraphicsComponentConfig {
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new Zen.ComponentFactory( DynamicUIShapeComponentConfig, DebugUIShapeComponent, "dynamicUIShape" ) );
}