module Zen {

    /**
     * Represents a component factory which is used to create components from configuration.
     */
    export interface IComponentFactory {

        /**
         * Gets the configuration type name
         */
        readonly configurationTypeName: string;

        /**
         * Gets a collection of components which are loaded by this factory from the 
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        getComponents( configuration: any ): ComponentDictionary;

        /**
         * Creates a new component instance from the provided configuration.
         * @param parsedConfig The component configuration.
         */
        createComponentInstance( parsedConfig: IComponentConfig ): IComponent;
    }
}