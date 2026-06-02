module Zen {

    /**
     * Represents a base component factory which is used to create components from configuration.
     */
    export class ComponentFactory<T extends BaseComponentConfig, U extends BaseComponent> implements IComponentFactory {

        /**
         * Represents a reference to a component config class constructor via a function definition of the same data shape/signature
         */
        protected _configClass: new ( rawConfig?: any ) => T;

        /**
         * Represents a reference to a component class constructor via a function definition of the same data shape/signature
         */
        protected _componentClass: new ( parsedConfig: T ) => U;

        /**
         * The string to use in configuration to denote that this factory should be used for creating the configured component(s).
         */
        protected _configurationTypeName: string;

        /**
         * 
         * @param configClass A reference to a config class which will be dynamically instantiated by this factory to create component definitions.
         * @param componentClass A reference to a component class which will be dynamically instantiated by this factory when creating component instances.
         * @param configurationTypeName The string which should be used in configuration to denote that this factory instance should be used.
         */
        public constructor( configClass: new ( rawConfig?: any ) => T, componentClass: new ( parsedConfig: T ) => U, configurationTypeName: string ) {
            this._configurationTypeName = configurationTypeName;
            this._configClass = configClass;
            this._componentClass = componentClass;
        }

        /**
         * Gets the configuration type name
         */
        public get configurationTypeName(): string {
            return this._configurationTypeName;
        }

        /**
         * Gets a collection of components which are loaded by this factory from the 
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        public getComponents( configuration: any ): ComponentDictionary {
            let components: ComponentDictionary = {};

            if ( Utilities.exists( configuration[this._configurationTypeName] ) ) {
                for ( let rawConfig of configuration[this._configurationTypeName] ) {
                    if ( components[rawConfig.name] ) {
                        throw new Error( "A component named " + rawConfig.name + " already exists. Component names must be unique." );
                    } else if ( Utilities.exists( Zen.Engine.components[rawConfig.name] ) ) {

                        // Skip components which have already been parsed and registered with the engine so we don't parse them again.
                        // TODO See if there's a more... understandable way to handle this. Should we auto-register the generated definitions?
                        continue;
                    } else {
                        let parsedConfig = new this._configClass();
                        parsedConfig.populateFromJson( rawConfig );

                        // If there are creation conditionals for this, test it and bail out if it isn't met.
                        if ( Utilities.exists( ( parsedConfig as IComponentConfig ).creationConditions ) ) {
                            const creationConditional = new Conditional( ( parsedConfig as IComponentConfig ).creationConditions );

                            if ( !creationConditional.evaluate() ) {
                                continue;
                            }
                        }
                        components[parsedConfig.name] = new ComponentDefinition( this, parsedConfig );
                    }
                }
            }

            return components;
        }

        /**
         * Creates a new component instance from the provided configuration.
         * @param parsedConfig The component configuration.
         * @returns A component instance configured based on the provided JSON object.
         */
        public createComponentInstance( parsedConfig: T ): U {
            return new this._componentClass( parsedConfig ) as U;
        }
    }
}