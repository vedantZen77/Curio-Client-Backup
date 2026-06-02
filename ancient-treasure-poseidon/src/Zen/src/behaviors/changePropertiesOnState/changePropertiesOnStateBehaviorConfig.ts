module Zen {

    /**
     * Shape of properties supported by each named flag from the 'flags' configuration property.
     */
    export interface IFlagConfig {
        /**
         * True messages
         */
        trueMessages?: string[];
        /**
         * False messages
         */
        falseMessages?: string[];
        /**
         * Initial state
         */
        initialState: boolean;
    }

    /**
     * Shape of properties supported by each modifier from the 'modifiers' configuration property.
     */
    export interface IModifierConfig {
        /**
         * When flags
         */
        whenFlags: string[];
        /**
         * Dictionary of "all true" information
         */
        allTrue?: Zen.Dictionary<any>;
        /**
         * Dictionary of "any false" information
         */
        anyFalse?: Zen.Dictionary<any>;
    }

    /**
     * Represents the configuration for an instance of the ChangePropertiesOnStateBehavior class.
     */
    export class ChangePropertiesOnStateBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Holds the definitions of what state flags this behavior should emulate, and which messages set and clear those flags.
         */
        public flags: Zen.Dictionary<IFlagConfig>;

        /**
         * Holds the definitions of properties to modify on the owning object based on the collective state of specific flags.
         */
        public modifiers: IModifierConfig[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.flags === undefined ) {
                throw new Error( "ChangePropertiesOnStateBehavior configuration requires a 'flags' property." );
            }

            // Initialize `initialValue` for any flag config that didn't explicitly define it
            for ( let flagName in jsonConfiguration.flags ) {
                if ( jsonConfiguration.flags.hasOwnProperty( flagName ) &&
                    jsonConfiguration.flags[flagName].initialValue === undefined ) {

                    jsonConfiguration.flags[flagName].initialValue = false;
                }
            }
            this.flags = jsonConfiguration.flags;

            if ( jsonConfiguration.modifiers === undefined ) {
                throw new Error( "ChangePropertiesOnStateBehavior configuration requires a 'modifiers' property." );
            }
            if ( !( jsonConfiguration.modifiers instanceof Array ) ) {
                throw new Error( "ChangePropertiesOnStateBehavior configuration's 'modifiers' property must be an array." );
            }

            for ( let config of jsonConfiguration.modifiers ) {

                // Each modifier configuration must have a `whenFlags` array
                if ( typeof config !== "object" || !( config.whenFlags instanceof Array ) ) {
                    throw new Error( "Each modifier in the ChangePropertiesOnStateBehavior configuration must have a 'whenFlags' array." );
                }

                // Validate that if `allTrue` is defined, it is an object
                if ( config.allTrue !== undefined && typeof config.allTrue !== "object" ) {
                    throw new Error( "Any 'allTrue' property within a modifier must be an object." );
                }

                // Validate that if `anyFalse` is defined, it is an object
                if ( config.anyFalse !== undefined && typeof config.anyFalse !== "object" ) {
                    throw new Error( "Any 'anyFalse' property within a modifier must be an object." );
                }
            }
            this.modifiers = jsonConfiguration.modifiers;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ChangePropertiesOnStateBehaviorConfig, ChangePropertiesOnStateBehavior, "changePropertiesOnState" ) );
}