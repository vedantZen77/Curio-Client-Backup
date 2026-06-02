module Zen {

    /**
     * Represents a behavior factory which is used to create behaviors from configuration.
     */
    export interface IBehaviorFactory {

        /**
         * Gets the configuration type name
         */
        readonly configurationTypeName: string;

        /**
         * Gets a collection of behaviors which are loaded by this factory from the
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        getBehaviors( configuration: any ): BehaviorDictionary;

        /**
         * Creates a new component instance from the provided configuration.
         * @param parsedConfig The component configuration.
         */
        createBehaviorInstance( parsedConfig: IBehaviorConfig ): IBehavior;
    }
}