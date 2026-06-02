module Zen.Console {

    /**
     * A UI Button control.
     */
    export class UISpinButton extends UIButton {

        private _stateMachine: Zen.DynamicStateMachine;
        private _stateMachineName: string;

        /**
         * Constructs a new instance of a UI Panel control.
         * @param config
         */
        public constructor( config: UISpinButtonConfig ) {
            super( config );
            this._stateMachineName = config.stateMachineName;
        }

        /**
         * Removes all references
         */
        public destroy(): void {
            this._stateMachine = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this entity.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            // Set _stateMachine
            if ( this._stateMachineName !== undefined ) {
                for ( let behavior in this._behaviors ) {
                    if ( this._behaviors[behavior].name === this._stateMachineName ) {
                        this._stateMachine = this._behaviors[behavior] as DynamicStateMachine;
                    }
                }
                if ( this._stateMachine === undefined ) {
                    zenDiagnostics.error( "UIDynamicButton::initialize() - UIDynamicButton object '" +
                        this.name + "' does not have an attached dynamicStateMachine behavior of name '" +
                        this._stateMachineName + "." );
                }
            } else {
                for ( let behavior in this._behaviors ) {
                    if ( this._behaviors[behavior] instanceof DynamicStateMachine ) {
                        if ( this._stateMachine === undefined ) {
                            this._stateMachine = this._behaviors[behavior] as DynamicStateMachine;
                            this._stateMachineName = this._stateMachine.name;
                        } else {
                            zenDiagnostics.error( "UIDynamicButton::initialize() - UIDynamicButton object '" +
                                this.name + "' already has a stateMachine '" + this._stateMachine.name +
                                "', but another stateMachine '" + this._behaviors[behavior].name +
                                "' was found.  Set 'buttonStateMachineName' in the config to assign one." );
                        }
                    }
                }
                if ( this._stateMachine === undefined ) {
                    zenDiagnostics.error( "UIDynamicButton::initialize() - UIDynamicButton object '" +
                        this.name + "' does not have an attached dynamicStateMachine behavior." );
                }
            }
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UISpinButton {
            let clone = new UISpinButton( this._config as UISpinButtonConfig );
            clone.cloneFrom( this );
            return clone;
        }
        /**
         * Interaction event processing: onDown
         */
        public processDown( source: string, event?: Event ): void {
            super.processDown( source, event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onDown( source );
        }

        /**
         * Interaction event processing: onUp
         */
        public processUp( source: string, event?: Event ): void {
            super.processUp( source, event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onUp( source );
        }

        /**
         * Interaction event processing: onUpOutside
         */
        public processUpOutside( event: Event ): void {
            super.processUpOutside( event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onUpOutside();
        }
        /**
         * Messages to post when the control is clicked.
         */
        public processClick( source: string, event?: Event ): void {
            super.processClick( source, event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onClick( source );
        }

        /**
         * Interaction event: onOut
         */
        protected onOut( event: IMouseEvent ): void {
            super.onOut( event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onOut();
        }

        /**
         * Interaction event: onOver
         */
        protected onOver( event: IMouseEvent ): void {
            super.onOver( event );
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onOver();

            // isOver required for isDown to be valid on desktop, but not on mobile
            if ( this._isDown && ( this._clientMode !== DeviceClientType.DESKTOP || this.isOver ) ) {
                ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onDown( Zen.InputSource.MOUSE_TOUCH );
            }
        }

        /**
         * Interaction Event: onLongPress.  Sends state specific messages.
         */
        protected onLongPress(): void {
            super.onLongPress();
            ( this._stateMachine.linkedStates[this._stateMachine.currentState] as ButtonState ).onLongPress();
        }

        /**
         * Avoid calling the super method.  The default button sounds should not play; audio is handled in the game start round message.
         * @param uiEvent Unused parameter.
         */
        protected postClickMessages(): void {
            /* Intentionally blank */
        }
    }
}