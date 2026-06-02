module Zen {

    /**
     * Manages behavior factories and initial load.
     */
    export class BehaviorManager {

        private static _factories: Dictionary<IBehaviorFactory> = {};

        /**
         * Creates a new behavior manager. This is private so that it adheres to the 
         * singleton pattern.
         */
        private constructor() {
        }

        /**
         * Registers a component factory with this component manager.
         * @param factory The factory instance to be registered.
         */
        public static registerFactory( factory: IBehaviorFactory ): void {
            if ( BehaviorManager._factories[factory.configurationTypeName] !== undefined ) {
                throw new Error( "Duplicate behavior registration : " + factory.configurationTypeName );
            }
            BehaviorManager._factories[factory.configurationTypeName] = factory;
        }

        /**
         * Gets behaviors from the provided configuration.
         * @param configuration The JSON-formatted configuration.
         * @returns A dictionary of the name/behaviors created from configuration.
         */
        public static getBehaviorsFromConfiguration( configuration: any ): BehaviorDictionary {
            let behaviors: BehaviorDictionary = {};

            if ( configuration.behaviors ) {
                for ( let key of Object.keys( configuration.behaviors ) ) {
                    if ( BehaviorManager._factories[key] !== undefined ) {
                        const extractedBehaviors = BehaviorManager._factories[key].getBehaviors( configuration.behaviors );
                        for ( const behaviorName of Object.keys( extractedBehaviors ) ) {
                            const behavior = extractedBehaviors[behaviorName];

                            if ( behaviors[behavior.config.name] ) {
                                zenDiagnostics.error( "A behavior named '" + behavior.config.name + "' already exists. Behavior names must be unique." );
                            }
                            behaviors[behavior.config.name] = behavior;
                        }
                    } else {
                        throw new Error( "No behavior factory found for behavior type: '" + key + "'" );
                    }
                }
            }

            return behaviors;
        }
    }
}