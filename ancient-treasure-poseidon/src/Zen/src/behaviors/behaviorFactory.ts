module Zen {

    /**
     * Represents a base behavior factory which is used to create behaviors from configuration.
     */
    export class BehaviorFactory<T extends BaseBehaviorConfig, U extends BaseBehavior> implements IBehaviorFactory {

        /**
         * Represents a reference to a behavior config class constructor via a function definition of the same data shape/signature
         */
        protected _configClass: new ( rawConfig?: any ) => T;

        /**
         * Represents a reference to a behavior class constructor via a function definition of the same data shape/signature
         */
        protected _behaviorClass: new ( parsedConfig: T ) => U;

        /**
         * The string to use in configuration to denote that this factory should be used for creating the configured behavior(s).
         */
        protected _configurationTypeName: string;

        /**
         * 
         * @param configClass A reference to a config class which will be dynamically instantiated by this factory to create behavior definitions.
         * @param behaviorClass A reference to a behavior class which will be dynamically instantiated by this factory when creating behavior instances.
         * @param configurationTypeName The string which should be used in configuration to denote that this factory instance should be used.
         */
        public constructor( configClass: new ( rawConfig?: any ) => T, behaviorClass: new ( parsedConfig: T ) => U, configurationTypeName: string ) {
            this._configurationTypeName = configurationTypeName;
            this._configClass = configClass;
            this._behaviorClass = behaviorClass;
        }

        /**
         * Gets the configuration type name
         */
        public get configurationTypeName(): string {
            return this._configurationTypeName;
        }

        /**
         * Gets a collection of behaviors which are loaded by this factory from the 
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        public getBehaviors( configuration: any ): BehaviorDictionary {
            let behaviors: BehaviorDictionary = {};

            if ( Utilities.exists( configuration[this._configurationTypeName] ) ) {
                for ( let rawConfig of configuration[this._configurationTypeName] ) {
                    if ( behaviors[rawConfig.name] ) {
                        throw new Error( "A behavior named " + rawConfig.name + " already exists. Behavior names must be unique." );
                    } else if ( Utilities.exists( Zen.Engine.behaviors[rawConfig.name] ) ) {

                        // Skip behaviors which have already been parsed and registered with the engine so we don't parse them again.
                        // TODO See if there's a more... understandable way to handle this. Should we auto-register the generated definitions?
                        continue;
                    } else {

                        let parsedConfig = new this._configClass();
                        parsedConfig.populateFromJson( rawConfig );

                        // If there are creation conditionals for this, test it and bail out if it isn't met.
                        if ( Utilities.exists( ( parsedConfig as IBehaviorConfig ).creationConditions ) ) {
                            const creationConditional = new Conditional( ( parsedConfig as IBehaviorConfig ).creationConditions );

                            if ( !creationConditional.evaluate() ) {
                                continue;
                            }
                        }

                        behaviors[parsedConfig.name] = new BehaviorDefinition( this, parsedConfig );
                    }
                }
            }

            return behaviors;
        }

        /**
         * Creates a new behavior instance from the provided configuration.
         * @param parsedConfig The behavior configuration.
         * @returns A behavior instance configured based on the provided JSON object.
         */
        public createBehaviorInstance( parsedConfig: T ): U {
            return new this._behaviorClass( parsedConfig ) as U;
        }
    }
}