module Zen {

    /**
     * Represents the definition of a single configured behavior and includes all of the context needed to create an instance
     * of this configured behavior.
     */
    export class BehaviorDefinition {

        private _factory: IBehaviorFactory;
        private _config: IBehaviorConfig;

        /**
         * Creates a new behavior definition.
         * @param factory The factory which should be used to stand up instances of this behavior.
         * @param config The parsed behavior config which this definition represents.
         */
        public constructor( factory: IBehaviorFactory, config: IBehaviorConfig ) {
            this._factory = factory;
            this._config = config;
        }

        /**
         * Returns the config which this definition wraps.
         * @returns IBehaviorConfig
         */
        public get config(): IBehaviorConfig {
            return this._config;
        }

        /**
         * Uses this definition's factory to create an instance of the configured behavior.
         * @returns An instance of the configured behavior
         */
        public clone(): IBehavior {
            return this._factory.createBehaviorInstance( this._config );
        }
    }
}