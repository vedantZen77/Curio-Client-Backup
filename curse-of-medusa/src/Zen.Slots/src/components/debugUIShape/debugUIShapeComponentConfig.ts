module Zen.Console {

    /**
     * Represents the configuration for a debug shape component.
     */
    export class DebugUIShapeComponentConfig extends Zen.GraphicsComponentConfig {
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new Zen.ComponentFactory( DebugUIShapeComponentConfig, DebugUIShapeComponent, "debugShape" ) );
}