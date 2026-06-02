module Zen {

    /**
     * Represents a set of evaluatable conditions. A Conditional can be evaluated at any point via its evaluate() function,
     * and can validate against data manager values, a triggering context, and/or the load state of any number of asset sets.
     *
     * Each key in each of the dataKeys, context, or gameConfig dictionaries can optionally be a string which starts with an arithmetic operator.
     * For example, an entry of { "Slot.GameState": "!BASE" } in dataKeys would pass if the returned game state is NOT "BASE".
     * It also supports >, >=, <, and <= operators, which are only valid if the following value is a number (e.g. "> 37", space optional).
     *
     * If an entry is not an arithmetic/conditional string as described above, it will be evaluated directly -- the value in
     * the context or returned from the data manager must exactly match the configured value.
     */
    export class Conditional implements IConditional {

        private _isEmpty: boolean;
        private _doComplexParsing: boolean;

        /**
         * Whether or not all of the following conditional sections need to return true to pass the overall conditional.
         * If this value is false, the conditional acts as an "or" (e.g. the dataKeys OR context must pass its checks).
         */
        public requireAllMatches: boolean;

        /**
         * The keys to check in the DataManager when evaluated. This can be an array of separate dictionaries, in which case
         * only one of them needs its conditions to pass for the entire object to pass.
         */
        public dataKeys: Dictionary<any>[];

        /**
         * The fields to check in the triggering context.This can be an array of separate dictionaries, in which case
         * only one of them needs its conditions to pass for the entire object to pass.
         */
        public context: Dictionary<any>[];

        /**
         * The fields to check in the core game configuration.This can be an array of separate dictionaries, in which case
         * only one of them needs its conditions to pass for the entire object to pass.
         */
        public gameConfig: Dictionary<any>[];

        /**
         * The asset sets whose load status will be checked.
         */
        public assetSets: string[];

        /**
         * If provided, will use this property key from the data manager as the default context for "context" conditionals
         */
        public dataManagerContext: string;

        /**
         * Creates a conditional object which can validate the state of data manager values, a context, game config settings,
         * and the load status of asset sets on-demand.
         * @param config The configuration for the new conditional.
         */
        public constructor( config: IConditionalDefinition ) {

            // Do optimized handling of empty or non-existent configs.
            if ( !Zen.Utilities.exists( config ) || Zen.ObjectUtilities.isObjectEmpty( config ) ) {
                this._isEmpty = true;
                return;
            }

            // Default doComplexParsing to true if it isn't explicitly configured
            // and the config appears to contain replacement tokens.
            if ( !Utilities.exists( config.doComplexParsing ) && ObjectUtilities.searchForString( config, "${" ) ) {
                config.doComplexParsing = true;
            }

            this._doComplexParsing = config.doComplexParsing;
            this.requireAllMatches = config.requireAllMatches !== undefined ? config.requireAllMatches : true;

            this.dataKeys = ArrayUtilities.wrapAsArray( config.dataKeys );
            this.context = ArrayUtilities.wrapAsArray( config.context );
            this.gameConfig = ArrayUtilities.wrapAsArray( config.gameConfig );
            this.assetSets = config.assetSets ? config.assetSets : [];

            if ( Utilities.exists( config.dataManagerContext ) ) {
                this.dataManagerContext = String( config.dataManagerContext );
            }

            this.parseRawConditions( this.dataKeys );
            this.parseRawConditions( this.context );
            this.parseRawConditions( this.gameConfig );
        }

        /**
         * Unloads all resources stored by this instance.
         */
        public destroy(): void {
            this.dataKeys = undefined;
            this.context = undefined;
            this.gameConfig = undefined;

            if ( this.assetSets !== undefined ) {
                this.assetSets.length = 0;
                this.assetSets = undefined;
            }
        }

        /**
         * Evaluates if this condition would currently pass given the provided context.
         * @param context The context which should be evaluated for context conditions. Optional.
         * @returns True if the conditions passed.
         */
        public evaluate( context?: Dictionary<any> ): boolean {

            // Immediately return a passing evaluation for empty/non-existent conditionals.
            if ( this._isEmpty ) {
                return true;
            }

            let dataKeysToEval;
            let contextToEval;
            let gameConfigToEval;

            if ( ( context === undefined ) && ( this.dataManagerContext !== undefined ) ) {
                context = Zen.DataManager.getValue( this.dataManagerContext );
            }

            if ( !ObjectUtilities.isObject( context ) ) {
                context = {
                    value: context
                };
            }

            // If complex parsing is enabled, we should make a clone of each of the subconditionals and do complex parsing on them.
            // This allows per-evaluation comparisons to be made against context fields.
            if ( this._doComplexParsing ) {
                dataKeysToEval = ArrayUtilities.clone( this.dataKeys );
                contextToEval = ArrayUtilities.clone( this.context );
                gameConfigToEval = ArrayUtilities.clone( this.gameConfig );
                ObjectUtilities.replaceComplexStrings( dataKeysToEval, context );
                ObjectUtilities.replaceComplexStrings( contextToEval, context );
                ObjectUtilities.replaceComplexStrings( gameConfigToEval, context );
            } else {
                dataKeysToEval = this.dataKeys;
                contextToEval = this.context;
                gameConfigToEval = this.gameConfig;
            }

            if ( this.requireAllMatches ) {
                return this.evaluateSubcondition( dataKeysToEval, DataManager.getValue, true )
                    && this.evaluateSubcondition( contextToEval, ObjectUtilities.getDeep, true, context || {} )
                    && this.evaluateSubcondition( gameConfigToEval, Zen.Engine.getConfigSetting, true )
                    && this.evaluateAssetSets( true );
            } else {
                return this.evaluateSubcondition( dataKeysToEval, DataManager.getValue, false )
                    || this.evaluateSubcondition( contextToEval, ObjectUtilities.getDeep, false, context || {} )
                    || this.evaluateSubcondition( gameConfigToEval, Zen.Engine.getConfigSetting, false )
                    || this.evaluateAssetSets( false );
            }
        }

        /**
         * Evaluates the given subcondition by retrieving data from the given callback functional.
         * @param subconditions The subcondition to evaluate.
         * @param dataCallback The function to call to retrieve data for each key in each of the subcondition objects.
         * @param defaultReturn The boolean to return with if the passed subconditions is an invalid object or an empty array.
         * @param context Optional. The context to pass as an additional parameter to the data callback. If this is provided, the callback
         * is assumed to accept parameters in the form of (context, key).
         * @returns True if the subcondition passed, meaning any of its conditions objects passed.
         */
        private evaluateSubcondition( subconditions: Dictionary<any[]>[], dataCallback: Function, defaultReturn: boolean,
            context?: Dictionary<any> ): boolean {
            if ( !Utilities.exists( subconditions ) || ( Array.isArray( subconditions ) && subconditions.length === 0 ) ) {
                return defaultReturn;
            }

            // The subconditions object is an array of subcondition dictionaries which each need to be evaluated.
            for ( const subcondition of subconditions ) {

                let allConditionsPassed = true;

                // Evaluate each field against the context's value for that field.
                for ( const key of Object.keys( subcondition ) ) {

                    // Get the value from the data callback, passing in the context as the starting parameter if one was provided.
                    let currentValue;
                    if ( context !== undefined ) {
                        currentValue = dataCallback( context, key );
                    } else {
                        currentValue = dataCallback( key );
                    }

                    // If the currentValue is DynamicConfigValue, we need to reach in and get the value
                    if ( currentValue instanceof DynamicConfigValue ) {
                        currentValue = currentValue.getValue();
                    }

                    // Evaluate if this key's conditions pass for the returned current value.
                    if ( !this.processCondition( subcondition[key], currentValue ) ) {
                        allConditionsPassed = false;
                        break;
                    }
                }

                // If this is still true, we didn't encounter any failed conditions, so the entire thing must have passed.
                if ( allConditionsPassed ) {
                    return true;
                }
            }

            // If we reached this point, no subcondition reached its completion with all conditions passing, so the entire block fails.
            return false;
        }

        /**
         * Evaluates the provided array of accepted values for the target value, determining if any of them match regardless of if it's a raw
         * value or a parsed ConditionEntry.
         * @param conditionEntry The arbitrary object to evaluate.
         * @param comparator The value to compare the entry against.
         * @returns True if the entry successfully compares against the given value.
         */
        private processCondition( conditionEntry: any[], comparator: any ): boolean {

            // Each entry in the array can potentially be a ConditionEntry, so handle that appropriately.
            for ( const value of conditionEntry ) {

                if ( value instanceof ConditionEntry ) {
                    if ( value.compareAgainst( comparator ) ) {
                        return true;
                    }

                } else if ( ObjectUtilities.isObject( value ) && ObjectUtilities.isObject( comparator ) ) {

                    // if we are comparing objects, verify that every key specified in value matches the comparator
                    // NOTE: this is currently a shallow comparison.  Potentially revisit later if deep comparison is necessary.
                    return Object.keys( value ).every( ( key ) => {
                        const a = value[key];
                        const b = comparator[key];

                        // by adding the additional !exists checks, we allow the config to explicitly
                        // check if a property is undefined by setting it to null in the config.
                        // ie, specifying "someProperty" : null, would match "someProperty" being undefined in the comparator
                        return ( a === b ) || ( !Utilities.exists( a ) && !Utilities.exists( b ) );
                    } );

                } else if ( value === comparator ) {
                    return true;
                }
            }

            return false;
        }

        /**
         * Ensures all of the asset sets in our assetSets condition array are loaded.
         * @param defaultReturn The boolean to return if this conditional has no asset sets specified.
         * @returns True if all of the specified asset sets are loaded, otherwise false.
         */
        private evaluateAssetSets( defaultReturn: boolean ): boolean {
            for ( const assetSet of this.assetSets ) {
                if ( !AssetManager.isAssetSetLoaded( assetSet ) ) {
                    return false;
                }
            }
            return defaultReturn;
        }

        /**
         * Takes in an array of arbitrarily typed conditions objects and modifies the objects so each entry in the map is an array filled with either
         * raw values or parsed ConditionEntries as deemed appropriate. They are wrapped as an array so the conditions can be handled generically.
         * @param conditions The array of condition maps to parse into proper condition entries which can be evaluated.
         * @returns The same dictionary but with array-wrapped values and with strings parsed into ConditionEntries if they met the pattern of one.
         */
        private parseRawConditions( conditions: Dictionary<any>[] ): Dictionary<any[]>[] {

            // If undefined conditions are passed, just let them be undefined.
            if ( conditions === undefined ) {
                return conditions;
            }

            // Otherwise, iterate through the conditions, parse condition strings, and wrap them generically.
            for ( const condition of conditions ) {
                for ( const key of Object.keys( condition ) ) {

                    // Always wrap in an array so we can treat condition cases consistently.
                    condition[key] = ArrayUtilities.wrapAsArray( condition[key] );

                    for ( let i = 0; i < condition[key].length; ++i ) {
                        const conditionEntry = condition[key][i];

                        // Undefined checks are needed a lot but JSON doesn't parse it -- parse "undefined" strings so they can be configured.
                        if ( conditionEntry === "undefined" ) {
                            condition[key][i] = undefined;

                            // For non-"undefined" strings which appear to be conditionals (they start with an operator), parse them.
                        } else if ( typeof conditionEntry === "string" && ConditionEntry.isValidConditionString( conditionEntry ) ) {
                            condition[key][i] = new ConditionEntry( conditionEntry );
                        }
                    }
                }
            }

            return conditions;
        }
    }
}