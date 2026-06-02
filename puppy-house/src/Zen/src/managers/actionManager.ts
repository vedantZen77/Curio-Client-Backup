module Zen {

    /**
     * The structure of a callback function which is expected for registered action factory functions.
     */
    export type ActionFactory = ( jsonConfiguration: any, context?: IGameObject ) => BaseAction;

    /**
     * Handles the creation of actions from configuration and the registration of action factories.
     */
    export class ActionManager {

        /**
         * The dictionary containing all registered factories.
         */
        private static _registeredFactories: Dictionary<ActionFactory> = {};

        /**
         * Private constructor, class is entirely static.
         */
        private constructor() {
        }

        /**
         * Registers a factory which can generate actions of the given type from raw configuration.
         * @param factory The generator function which outputs action instances from raw configuration.
         * @param configurationTypeName The string that the action config's "type" field should be set to for this factory to be used.
         */
        public static registerFactory( factory: ActionFactory, configurationTypeName: string ) {
            if ( ActionManager._registeredFactories[configurationTypeName] !== undefined ) {
                zenDiagnostics.warn( "ActionManager(): A factory for action type '" + configurationTypeName + "' was already registered; overwriting." );
            }
            ActionManager._registeredFactories[configurationTypeName] = factory;
        }

        /**
         * Creates new action entries from the provided array of action configurations.
         * @param jsonConfiguration The array of action configurations.
         * @param linkContext Optional. The context from which the actions should perform linkages from if it requires them. Be warned that if
         * there are action configurations which require an entity reference and this isn't provided, an error will be thrown.
         * @param sequencer Optional. A reference to an action sequencer which should be inserted into each raw action config before they are
         * run through their factory.
         * @param context Optional. The context to perform complex string replacements from.
         * @returns An array of action entries based on the provided JSON object.
         */
        public static getActions( jsonConfiguration: IActionConfig[], linkContext?: IGameObject, sequencer?: IActionSequencer, context?: any ): ActionEntry[] {
            const generatedActions: ActionEntry[] = [];
            if ( !Utilities.exists( context ) && Utilities.exists( sequencer ) ) {
                context = sequencer.contexts;
            }

            for ( const rawActionConfig of jsonConfiguration ) {

                // Determine if a factory was registered for the configured type of the iterated action config.
                if ( ActionManager._registeredFactories[rawActionConfig.type] !== undefined ) {

                    // Extract the configured add and execute conditions from the config.
                    let { addConditions, executeConditions, ...actionConfig } = rawActionConfig;
                    let parsedAddConditions: Conditional;
                    let parsedExecuteConditions: Conditional;
                    if ( addConditions !== undefined ) {
                        parsedAddConditions = new Conditional( addConditions );
                    }
                    if ( executeConditions !== undefined ) {
                        parsedExecuteConditions = new Conditional( executeConditions );
                    }

                    // Do complex string replacement (after parsing the conditions) if the action is configured for it.
                    if ( Utilities.exists( actionConfig.doComplexParsing ) ) {
                        ObjectUtilities.replaceComplexStrings( actionConfig, context );
                    }

                    // Insert the sequencer if one was provided.
                    if ( Utilities.exists( sequencer ) ) {
                        actionConfig.sequencer = sequencer;
                    }

                    // Create the action from the factory then create an entry from it and the conditionals.
                    const generatedAction = ActionManager._registeredFactories[actionConfig.type]( actionConfig, linkContext );
                    const newEntry = new ActionEntry( generatedAction, parsedAddConditions, parsedExecuteConditions );
                    generatedActions.push( newEntry );
                }
            }
            return generatedActions;
        }
    }
}