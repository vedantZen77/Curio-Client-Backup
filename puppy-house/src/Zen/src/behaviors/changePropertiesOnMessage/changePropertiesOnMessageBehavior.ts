/// <reference path="../baseBehavior.ts" />
/// <reference path="../localizeText/localizeTextBehavior.ts" />

module Zen {

  /**
   * A behavior that, when triggered via configured messages, changes the value of multiple properties on the owning
   * object based on the received message.
   */
  export class ChangePropertiesOnMessageBehavior extends BaseBehavior {

    /**
     * Casted config of this behavior.
     */
    protected _config: ChangePropertiesOnMessageBehaviorConfig;

    /**
     * The different states for the owner's properties.
     */
    protected _states: IChangePropertiesOnMessageEntry[] = [];

    /**
     * The initial state of the object's properties.
     */
    protected _initialState: any;

    /**
     * Stands up a new message state behavior.
     * @param config The configuration for this specific behavior instance.
     */
    public constructor(config: ChangePropertiesOnMessageBehaviorConfig) {
      super(config);
      this._config = config as ChangePropertiesOnMessageBehaviorConfig;
    }

    /**
     * Releases resources held by this behavior.
     */
    public destroy(): void {
      super.destroy();

      this._states = undefined;
    }

    /**
     * Performs preupdate routines on this behavior.
     */
    public preupdate(): void {
      super.preupdate();
      this.parseStates(this._config);
    }

    /**
     * Triggers the behavior of this component, changing the value of the target fields.
     * @param userData The user data which can be passed along with the trigger event.
     */
    public trigger(userData: Message): void {
      this.updateStateFromCode(userData);
    }

    /**
     * Stands up a fresh instance of this behavior type using the same configuration.
     * @returns A new ChangePropertyOnMessageBehavior using the same configuration as this one.
     */
    public clone(): IBehavior {
      return new ChangePropertiesOnMessageBehavior(this._config);
    }

    /**
     * Listener for device overrides.
     * @param deviceOverride The overrides for mobile.
     */
    protected handleDeviceOverride(deviceOverride: any): void {
      super.handleDeviceOverride(deviceOverride);
      const orientationConfig = this.getDeviceOverrideConfig(deviceOverride);
      if (Zen.Utilities.exists(orientationConfig) && Zen.Utilities.exists(orientationConfig.states)) {
        this.parseStates(orientationConfig);
	// After parsing orientation-specific states, check current game state and re-apply the appropriate state
                // This ensures that if we're in free spins when orientation changes, we apply the free spins position
                // instead of defaulting to base game position
                const currentGameState = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;
                if ( currentGameState !== undefined ) {
                    // Check if we're in any free spins state
                    const freeSpinsStates: string[] = [
                        Zen.Slots.GameStates.FREE_SPINS,
                        Zen.Slots.GameStates.FREE_SPINS_STARTED,
                        Zen.Slots.GameStates.SUPER_FREE_SPINS,
                        Zen.Slots.GameStates.SUPER_FREE_SPINS_STARTED,
                        Zen.Slots.GameStates.MAX_FREE_SPINS,
                        Zen.Slots.GameStates.MAX_FREE_SPINS_STARTED
                    ];
                    
                    const isInFreeSpins = freeSpinsStates.indexOf( currentGameState ) !== -1;
                    
                    // Find the appropriate state in the newly parsed states
                    for ( const state of this._states ) {
                        if ( Zen.Utilities.exists( state.messages ) ) {
                            // Check if this state matches the current game state
                            let shouldApply = false;
                            
                            if ( isInFreeSpins ) {
                                // If in free spins, apply the free spins state
                                // Check if any of the state's messages match free spins transition messages
                                // Messages can be either template strings or resolved strings
                                const freeSpinsMessagePatterns = [
                                    "DO_TRANSITION_TO_FREE_SPINS",
                                    "DO_REFRESH_TO_FREE_SPINS",
                                    "DO_TRANSITION_TO_SUPER_FREE_SPINS",
                                    "DO_REFRESH_TO_SUPER_FREE_SPINS",
                                    "DO_TRANSITION_TO_MAX_FREE_SPINS",
                                    "DO_REFRESH_TO_MAX_FREE_SPINS"
                                ];
                                
                                for ( const msg of state.messages ) {
                                    for ( const pattern of freeSpinsMessagePatterns ) {
                                        if ( msg.indexOf( pattern ) !== -1 ) {
                                            shouldApply = true;
                                            break;
                                        }
                                    }
                                    if ( shouldApply ) {
                                        break;
                                    }
                                }
                            } else {
                                // If in base game, apply the base game state
                                // Check if any of the state's messages match base game transition message
                                for ( const msg of state.messages ) {
                                    if ( msg.indexOf( "DO_TRANSITION_TO_BASE" ) !== -1 ) {
                                        shouldApply = true;
                                        break;
                                    }
                                }
                            }
                            
                            if ( shouldApply && Zen.Utilities.exists( state.properties ) ) {
                                this.applyState( state.properties );
                                break;
                            }
                        }
                    }
                }
      }
    }

    /**
     * This is a wrapper to the "resetState" method above that can be used for message registrations
     * @param message
     */
    protected onResetStateMessage(message: IMessage): boolean {
      this.resetState();
      return true;
    }

    /**
     * Updates the values of the owner based on a received message. Searches the state list for one containing the
     * received message's code.
     * @param message The received message whose code determines the properties to update.
     */
    private updateStateFromCode(message: IMessage): boolean {

      const code = message.code;

      // Try to find a state that has the received message. Compound together all states that were configured to
      // respond to this message, overlaying their properties on top of the initial state.
      let newStateData = { ...this._initialState };
      let matchedAnyState: boolean = false;
      for (const state of this._states) {

        if (Utilities.exists(state.messages) && state.messages.indexOf(code) !== -1) {

          // Make sure the state's conditions are met.
          let conditionPassed = true;

          // First, check if the data keys match against the current data manager state.
          if (state.conditions && state.conditions.dataKeys) {
            for (const key of Object.keys(state.conditions.dataKeys)) {
              if (this.conditionNotMet(Zen.DataManager.getValue(key), state.conditions.dataKeys[key])) {
                conditionPassed = false;
                break;
              }
            }
          }

          // If the condition is still valid (data keys matched) and there are parcel conditions, check those.
          if (conditionPassed && state.conditions?.parcel && message.parcel) {

            // If the parcel condition is a non-object, compared it to the parcel as a whole.
            if (!ObjectUtilities.isObject(state.conditions.parcel)) {
              if (this.conditionNotMet(message.parcel, state.conditions.parcel)) {
                conditionPassed = false;
              }
            } else {

              // For object parcel conditions, compared each key to their associated parcel field.
              for (const key of Object.keys(state.conditions.parcel)) {
                if (this.conditionNotMet(message.parcel[key], state.conditions.parcel[key])) {
                  conditionPassed = false;
                  break;
                }
              }
            }
          }

          // Determine the properties to apply from the given state, if any.
          let propertiesToApply: Dictionary<any>;
          if (conditionPassed) {

            // If the conditions passed but the state has no properties to apply, skip it.
            if (!Utilities.exists(state.properties)) {
              continue;
            } else {
              propertiesToApply = state.properties;
            }
          } else {

            // If the conditions DIDN'T pass but the state had no fail properties to apply, skip it.
            if (!Utilities.exists(state.propertiesOnConditionsFail)) {
              continue;
            } else {
              propertiesToApply = state.propertiesOnConditionsFail;
            }
          }

          // Overlay this state's data onto the initial state.
          newStateData = {
            ...newStateData,
            ...propertiesToApply,
          };

          // Also overlay the parcel fields if this state is configured to draw from the parcel.
          if (
            state.getPropertiesFromParcel &&
            Utilities.exists(message.parcel) &&
            ObjectUtilities.isObject(message.parcel)
          ) {
            newStateData = {
              ...newStateData,
              ...ObjectUtilities.flatten(message.parcel),
            };
          }

          matchedAnyState = true;
        }
      }

      // Save time by only updating state if any states listened to this message.
      if (matchedAnyState) {
        this.applyState(newStateData);

        // If text property was set, trigger localization behaviors to re-localize
        if ("text" in newStateData) {
          const localizeBehaviors = this.owner.getBehaviorsOfType<Zen.LocalizeTextBehavior>(Zen.LocalizeTextBehavior);
          if (localizeBehaviors && localizeBehaviors.length > 0) {
            for (const behavior of localizeBehaviors) {
              behavior.trigger(undefined);
            }
          }
        }
      }

      return true;
    }

    /**
     * Validates a state condition against an expected value, or against any in a list of expected values.
     * @param actualValue Value from a dynamic object to compare against.
     * @param expectedValue Value, or array of values, defined by the configuration as acceptible values to pass the condition.
     */
    private conditionNotMet(actualValue: any, expectedValue: any): boolean {
      if (expectedValue instanceof Array) {
        return expectedValue.indexOf(actualValue) === -1;
      } else {

        // Allow for config value to be type coerced for added flexibility
        return actualValue !== expectedValue;
      }
    }

    /**
     * Applies the properties from a dictionary of state data to the owner.
     * @param stateData The data to apply to the owner.
     */
    private applyState(stateData: Dictionary<any>): void {
      for (const property in stateData) {
        if (stateData.hasOwnProperty(property)) {
          ObjectUtilities.setDeep(this.owner, property, stateData[property]);
        }
      }
    }

    /**
     * Resets all properties to initial state. Used as a callback for configured resetMessages if there are any.
     */
    private resetState(): void {
      for (const property in this._initialState) {
        if (this._initialState.hasOwnProperty(property)) {
          ObjectUtilities.setDeep(this.owner, property, this._initialState[property]);
        }
      }
    }

    private parseStates(config: ChangePropertiesOnMessageBehaviorConfig): void {
      this.unregisterAllSubscriptions();

      // Will contain the initial state, i.e. the current values of all affected properties.
      this._initialState = {};
      this._states = [];

      // Subscribe to the state's reset messages.
      if (Zen.Utilities.exists(config.resetMessages)) {
        this.subscribeAll(config.resetMessages, this.onResetStateMessage.bind(this));

        // Default to the main reset messages if they're defined.
      } else if (Zen.Utilities.exists(this._config.resetMessages)) {
        this.subscribeAll(this._config.resetMessages, this.onResetStateMessage.bind(this));
      }

      // Parse the state data. Each state has a property map to build and message(s) to subscribe to.
      for (const state of config.states) {

        // Subscribe to all of this state's messages
        if (Zen.Utilities.exists(state.messages)) {
          for (const messageCode of state.messages) {
            this.subscribe(messageCode, this.updateStateFromCode.bind(this));
          }
        }

        // Flatten the object so it can be configured however is desired and we can use a simple setDeep to
        // handle merging in the fields later.
        state.properties = ObjectUtilities.flatten(state.properties);

        // Store the current value of all configured properties in the initial state.
        for (const stateField in state.properties) {
          if (state.properties.hasOwnProperty(stateField)) {
            this._initialState[stateField] = ObjectUtilities.getDeep(this.owner, stateField);
          }
        }

        this._states.push(state);

        if (state.isDefault) {
          this.applyState(state.properties);
        }
      }
    }
  }
}