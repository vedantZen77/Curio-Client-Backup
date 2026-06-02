module Zen {

    /**
     * A behavior that emits a particular message when it receives another based on the last message it received from a
     * configured list. i.e. It converts one message into another one (which it posts) based on an internal "state"
     * which is itself based on received messages.
     *
     * Basically, it's an input-output machine, where the input is a message and the output is sending another message
     * based on a set of configured states/"output handlers" (which are switched between based on THEIR messages).
     */
    export class MessageConverterBehavior extends Zen.BaseBehavior {

        private _currentState: IMessageConversionState;

        /**
         * Casted config.
         */
        protected _config: MessageConverterBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageConverterBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            // Listen for the trigger message for each state.
            for ( const state of this._config.messageStates ) {
                if ( Utilities.exists( state.codes ) ) {
                    this.subscribeAll( state.codes, this.updateState.bind( this ) );
                }
                if ( state.isDefault === true ) {
                    this._currentState = state;
                }
            }

            // Listen for the main capture codes.
            this.subscribeAll( this._config.inputCodes, this.trigger.bind( this ) );
        }

        /**
         * Triggers the behavior of this component. (sets the isEmitting value of this object's owner)
         * @param message The user data which can be passed along with the trigger event.
         */
        public trigger( message: Zen.IMessage ): boolean {

            if (
                Utilities.exists( this._currentState ) &&
                Utilities.exists( this._currentState.outputMessages ) &&
                ( !Utilities.exists( this._config.outputConditions ) || this._config.outputConditions.evaluate( message.parcel ) )
            ) {
                const parcel = this._config.sendStateParcel === true ? this._currentState.mostRecentStateParcel : message.parcel;
                Zen.Message.postPackages( this._currentState.outputMessages, parcel, parcel );
                return true;
            } else {
                return false;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MessageConverterBehavior( this._config as MessageConverterBehaviorConfig );
        }

        /**
         * Changes the current state object when a certain message is received.
         * @param message The received message.
         */
        private updateState( message: Zen.IMessage ): boolean {
            for ( const state of this._config.messageStates ) {
                if ( Utilities.exists( state.codes ) && state.codes.indexOf( message.code ) !== -1 ) {
                    this._currentState = state;
                    if ( this._config.sendStateParcel === true ) {
                        this._currentState.mostRecentStateParcel = message.parcel;
                    }
                }
            }
            return true;
        }
    }
}