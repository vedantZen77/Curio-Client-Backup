module Zen {

    /**
     * Function signature for the callback to process a modifier when one of its conditions has changed.  Modifier processing function
     * actually takes an `IModifierConfig` parameter, but this parameter is bound to the callbacks that get stored, and which use this type.
     */
    type ModifierFunc = () => void;

    /**
     * A behavior that uses messages to modify dynamically-defined internal flags, and then uses those flags to evaluate cases that
     * change the value of multiple properties on the owning object.
     */
    export class ChangePropertiesOnStateBehavior extends Zen.BaseBehavior {
        private _triggerMessages: string[] = [];
        private _modifiedFlags: string[];

        // Map of message codes to a collection of flags to modify and their state to change on the message
        private _flagMessages: Zen.Dictionary<Zen.Dictionary<boolean>> = {};

        // Map of emulated flags and their current state
        private _flagStates: Zen.Dictionary<boolean> = {};

        // Map of flags to a list of modifier callbacks to process when that flag has changed state
        private _flagToModifierFuncMap: Zen.Dictionary<ModifierFunc[]> = {};

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ChangePropertiesOnStateBehaviorConfig ) {
            super( config );

            // Base class saves the config.  Nothing more should be done until `initialize()`
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._triggerMessages.length = 0;
            this._triggerMessages = undefined;

            this._flagMessages = undefined;
            this._flagStates = undefined;

            for ( const flagName in this._flagToModifierFuncMap ) {
                if ( this._flagToModifierFuncMap.hasOwnProperty( flagName ) ) {
                    this._flagToModifierFuncMap[flagName].length = 0;
                }
            }
            this._flagToModifierFuncMap = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
            const config = this._config as ChangePropertiesOnStateBehaviorConfig;
            const triggerMap: Zen.Dictionary<boolean> = {};

            for ( const flagName in config.flags ) {
                if ( config.flags.hasOwnProperty( flagName ) ) {

                    const flagConfig = config.flags[flagName];
                    this.initializeFlag( flagName, flagConfig.initialState );

                    // Setup helper data structure and subscribe to each message that should set this flag `true`
                    if ( flagConfig.trueMessages !== undefined && flagConfig.trueMessages instanceof Array ) {
                        for ( const messageCode of flagConfig.trueMessages ) {
                            this.addFlagMessage( messageCode, flagName, true );
                            const id = this.subscribe( messageCode, this.trigger.bind( this ) );
                            triggerMap[messageCode] = true;
                        }
                    }

                    // Setup helper data structure and subscribe to each message that should set this flag `false`
                    if ( flagConfig.falseMessages !== undefined && flagConfig.falseMessages instanceof Array ) {
                        for ( const messageCode of flagConfig.falseMessages ) {
                            this.addFlagMessage( messageCode, flagName, false );
                            const id = this.subscribe( messageCode, this.trigger.bind( this ) );
                            triggerMap[messageCode] = true;
                        }
                    }
                }
            }

            for ( const sourceModifier of config.modifiers ) {

                // Create a deep clone to avoid any problems with config shared across instances of this behavior
                const modifier = Zen.ObjectUtilities.clone( sourceModifier ) as IModifierConfig;

                // Create a closure to capture the modifier config and use the same closure for each flag that should trigger the
                // modifier to process
                const modifierCallback = this.processModifier.bind( this, modifier );
                for ( const flagName of modifier.whenFlags ) {
                    this.defineModifierCallback( flagName, modifierCallback );
                }

                if ( modifier.allTrue !== undefined ) {

                    // Flatten the object so it can be configured however is desired and we can use a simple setDeep to
                    // handle merging in the fields later.
                    modifier.allTrue = Zen.ObjectUtilities.flatten( modifier.allTrue );
                }

                if ( modifier.anyFalse !== undefined ) {

                    // Flatten the object so it can be configured however is desired and we can use a simple setDeep to
                    // handle merging in the fields later.
                    modifier.anyFalse = Zen.ObjectUtilities.flatten( modifier.anyFalse );
                }
            }

            // Convert associative array of subscribed messages to a standard array
            this._triggerMessages = Object.keys( triggerMap );
        }

        /**
         * Process each modifier once to initialize properties based on initial flag values.
         */
        public preupdate(): void {
            super.preupdate();

            // Maintain a list of already called modifier processors
            const processedModifiers: ModifierFunc[] = [];

            // Iterate all modifier processors under all flag lookups
            for ( const flagName in this._flagToModifierFuncMap ) {
                if ( this._flagToModifierFuncMap.hasOwnProperty( flagName ) ) {

                    for ( const callback of this._flagToModifierFuncMap[flagName] ) {

                        // Callbacks can appear multiple times due to multiple flag dependencies, ensure each is only called once
                        if ( processedModifiers.indexOf( callback ) !== -1 ) {
                            callback();
                            processedModifiers.push( callback );
                        }
                    }
                }
            }

            // Clean up the reference list before exiting
            processedModifiers.length = 0;
        }

        /**
         * Triggers the behavior of this component, changing emulated flag states based on the received message and then evaluating
         * configuration-defined modifiers to determine when and what properties to modify.
         * @param message Message instance.
         */
        public trigger( message: Zen.IMessage ): boolean {
            const triggeredFlags = this._flagMessages[message.code];
            if ( triggeredFlags === undefined ) {
                return true;
            }

            // Create a new list to track flags that change with this message
            this._modifiedFlags = [];

            for ( const flagName in triggeredFlags ) {
                if ( triggeredFlags.hasOwnProperty( flagName ) ) {

                    // Populates `_modifiedFlags` if state actually changes
                    this.updateFlag( flagName, triggeredFlags[flagName] );
                }
            }

            // For each flag that changed, process each modifier with a dependency on that flag
            for ( const flagName of this._modifiedFlags ) {
                const modifierCallbacks = this._flagToModifierFuncMap[flagName];
                if ( modifierCallbacks !== undefined ) {
                    for ( const callback of modifierCallbacks ) {
                        callback();
                    }
                }
            }

            // Destroy changed flag list as it is only needed during message processing
            this._modifiedFlags.length = 0;
            this._modifiedFlags = undefined;
            return true;
        }

        /**
         * Message handler, trigger this behavior remotely if the message code is one subscribed to.
         * @param message Message instance.
         */
        public onMessage( message: Zen.IMessage ): boolean {
            if ( this._triggerMessages.indexOf( message.code ) !== -1 ) {
                this.trigger( message );
                return true;
            }
            return false;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            // TODO Add additional parameters to the clone if necessary for your class, otherwise remove this override method.
            return new ChangePropertiesOnStateBehavior( this._config as ChangePropertiesOnStateBehaviorConfig );
        }

        /**
         * Creates and initializes entries for `_flagStates`.
         * @param flagName Identifier for the configuration-defined state flag this behavior will emulate.
         * @param value State of the flag before any messages have altered it.
         */
        private initializeFlag( flagName: string, value: boolean ): void {
            this._flagStates[flagName] = value;
        }

        /**
         * Updates the state for a flag in `_flagStates`.  Populates `_modifiedFlags` if state actually changes.
         * @param flagName Identifier for the configuration-defined state flag to modify.
         * @param value New state for the emulated flag based on the message being processed.
         */
        private updateFlag( flagName: string, value: boolean ): void {
            if ( this._flagStates[flagName] !== value ) {
                this._flagStates[flagName] = value;
                this._modifiedFlags.push( flagName );
            }
        }

        /**
         * Adds an entry to `_flagMessages` to define how `flagName`'s state should change on receipt of `messageCode`.
         * @param messageCode The message that will effect an emulated flag.
         * @param flagName Identifier for the configuration-defined state flag to be modified.
         * @param value State to set the emulated flag when the message is received.
         */
        private addFlagMessage( messageCode: string, flagName: string, value: boolean ): void {
            if ( this._flagMessages[messageCode] === undefined ) {
                this._flagMessages[messageCode] = {};
            }
            this._flagMessages[messageCode][flagName] = value;
        }

        /**
         * Adds an entry to `_flagToModifierFuncMap` so that emulated flag state changes can easily and efficiently trigger evaluation of
         * configuration-defined property modifiers.
         * @param flagName Identifier for the configuration-defined state flag to associate `callback` with.
         * @param callback Function to call when the associated `flagName` flag state changes.
         */
        private defineModifierCallback( flagName: string, callback: ModifierFunc ): void {
            if ( this._flagToModifierFuncMap[flagName] === undefined ) {
                this._flagToModifierFuncMap[flagName] = [];
            }
            this._flagToModifierFuncMap[flagName].push( callback );
        }

        /**
         * Evaluates a modifier configuration and applies property values to the owning object based on the current state of emulated flags,
         * as defined by the modifier.
         *
         * NOTE: This design does not restrict to properties that are both read and write.  Therefore, a property to be modified is written
         * regardless of its current value.
         * @param modifier Configuration for an indivudal set of emulated flags, and all of the porperties to set based on the state of
         *      those flags.
         */
        private processModifier( modifier: IModifierConfig ): void {
            const flagStates: boolean[] = [];

            // Get the current state for each flag that affects this modifier
            for ( const flagName of modifier.whenFlags ) {
                flagStates.push( this._flagStates[flagName] );
            }

            if ( modifier.allTrue !== undefined && this.isAllTrue( flagStates ) ) {
                this.applyProperties( modifier.allTrue );
            }

            if ( modifier.anyFalse !== undefined && this.isAnyFalse( flagStates ) ) {
                this.applyProperties( modifier.anyFalse );
            }
        }

        private isAllTrue( states: boolean[] ): boolean {
            for ( const state of states ) {
                if ( !state ) {
                    return false;
                }
            }
            return true;
        }

        private isAnyFalse( states: boolean[] ): boolean {
            for ( const state of states ) {
                if ( !state ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Applies the properties from a modifier condition configuration onto the owner.
         * @param propertyMap Associative array of property paths (direct property name or multi-level nested property) to the value to set
         *      for that property.
         */
        private applyProperties( propertyMap: Zen.Dictionary<any> ): void {
            for ( const property in propertyMap ) {
                if ( propertyMap.hasOwnProperty( property ) ) {
                    Zen.ObjectUtilities.setDeep( this.owner, property, propertyMap[property] );
                }
            }
        }
    }
}