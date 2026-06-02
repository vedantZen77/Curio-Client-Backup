module Zen {

    /**
     * Represents the definition of a single configured component and includes all of the context needed to create an instance
     * of this configured component.
     */
    export class ComponentDefinition {

        private _factory: IComponentFactory;
        private _config: IComponentConfig;

        /**
         * Creates a new component definition.
         * @param factory The factory which should be used to stand up instances of this component.
         * @param config The parsed component config which this definition represents.
         */
        public constructor( factory: IComponentFactory, config: IComponentConfig ) {
            this._factory = factory;
            this._config = config;
        }

        /**
         * Returns the config which this definition wraps.
         * @returns The config which this definition wraps.
         */
        public get config(): IComponentConfig {
            return this._config;
        }

        /**
         * Uses this definition's factory to create an instance of the configured component.
         * @returns An instance of the configured component
         */
        public clone(): IComponent {
            return this._factory.createComponentInstance( this._config );
        }
    }
}