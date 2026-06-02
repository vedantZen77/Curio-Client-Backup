module Zen {

    /**
     * Manages component factories and initial load.
     */
    export class ComponentManager {

        private static _factories: Dictionary<IComponentFactory> = {};

        /**
         * Creates a new component manager. This is private so that it adheres to the 
         * singleton pattern.
         */
        private constructor() {
        }

        /**
         * Registers a component factory with this component manager.
         * @param factory The factory instance to be registered.
         */
        public static registerFactory( factory: IComponentFactory ): void {
            if ( ComponentManager._factories[factory.configurationTypeName] !== undefined ) {
                throw new Error( "Duplicate component registration : " + factory.configurationTypeName );
            }
            ComponentManager._factories[factory.configurationTypeName] = factory;
        }

        /**
         * Gets components from the provided configuration.
         * @param configuration The JSON-formatted configuration.
         * @returns A dictionary of the name/components created from configuration.
         */
        public static getComponentsFromConfiguration( configuration: any ): ComponentDictionary {
            let components: ComponentDictionary = {};

            if ( configuration.components ) {
                for ( let key of Object.keys( configuration.components ) ) {
                    if ( ComponentManager._factories[key] !== undefined ) {
                        const extractedComponents = ComponentManager._factories[key].getComponents( configuration.components );
                        for ( const componentName of Object.keys( extractedComponents ) ) {
                            const component = extractedComponents[componentName];

                            if ( components[component.config.name] ) {
                                zenDiagnostics.error( "A component named " + component.config.name + " already exists. Component names must be unique." );
                            }

                            components[component.config.name] = component;
                        }
                    } else {
                        throw new Error( "No component factory found for component type: '" + key + "'" );
                    }
                }
            }

            return components;
        }
    }
}