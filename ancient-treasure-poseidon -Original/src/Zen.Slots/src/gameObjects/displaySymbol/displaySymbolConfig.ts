module Zen.Slots {

    /**
     * The configuration for symbol game objects. This class is just here for clarity.
     */
    export class DisplaySymbolConfig extends Zen.GameObjectConfig {
    }

    // Register the factory for this config/object class.
    GameObjectManager.registerFactory( new Zen.GameObjectFactory( DisplaySymbolConfig, DisplaySymbol, "displaySymbol" ) );
}