module Zen.Console {

    /**
     * State that runs inside of complex buttons.  Sends configured messages onOver, onOut, onDown, onUp, onUpOutside, onEnter and onExit
     */
    export class ButtonState extends Zen.MessageState implements IDynamicState {

        /**
         * Locks the button when the onClick event occurs, stays locked until the state is re-entered
         */
        protected _lockOnClick: boolean;

        /**
         * When true the button can not be clicked
         */
        protected _locked: boolean = false;

        /**
         * A collection of message packets that will be used to send messages when the onOver event occurs.
         */
        protected _onOverMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onOut event occurs.
         */
        protected _onOutMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onDown event occurs.
         */
        protected _onDownMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onUp event occurs.
         */
        protected _onUpMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onUpOutside event occurs.
         */
        protected _onUpOutsideMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onClick event occurs.
         */
        protected _onClickMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onLongPress event occurs.
         */
        protected _onLongPressMessages: MessagePackage[] = [];

        /**
         * Creates a new instance of a buttonState.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: ButtonStateConfig ) {
            super( config );
            if ( config.onOverMessages ) {
                this._onOverMessages = config.onOverMessages.slice();
            }
            if ( config.onOutMessages ) {
                this._onOutMessages = config.onOutMessages.slice();
            }
            if ( config.onDownMessages ) {
                this._onDownMessages = config.onDownMessages.slice();
            }
            if ( config.onUpMessages ) {
                this._onUpMessages = config.onUpMessages.slice();
            }
            if ( config.onUpOutsideMessages ) {
                this._onUpOutsideMessages = config.onUpOutsideMessages.slice();
            }
            if ( config.onClickMessages ) {
                this._onClickMessages = config.onClickMessages.slice();
            }
            if ( config.onLongPressMessages ) {
                this._onLongPressMessages = config.onLongPressMessages.slice();
            }

            this._lockOnClick = config.lockOnClick;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IDynamicState {
            return new ButtonState( this._config as ButtonStateConfig );
        }

        /**
         * Interaction event: onOut
         */
        public onOut(): void {
            Zen.Message.postPackages( this._onOutMessages );
        }

        /**
         * Interaction event: onOver
         */
        public onOver(): void {
            Zen.Message.postPackages( this._onOverMessages );
        }

        /**
         * Interaction event: onDown
         */
        public onDown( source: string ): void {
            Zen.Message.postPackages( this._onDownMessages );
        }

        /**
         * Interaction event: onUp
         */
        public onUp( source: string ): void {
            Zen.Message.postPackages( this._onUpMessages );
        }

        /**
         * Interaction event: onUpOutside
         */
        public onUpOutside(): void {
            Zen.Message.postPackages( this._onUpOutsideMessages );
        }

        /**
         * Interaction event: onClick
         */
        public onClick( source: string ): void {
            if ( this._lockOnClick ) {
                if ( !this._locked ) {
                    this._locked = true;
                } else {
                    return;
                }
            }
            Zen.Message.postPackages( this._onClickMessages );
        }

        /**
         * Interaction Event: Fires if long press is enabled and long press total time is greater or equal to 
         * long press threshold and button has not been locked for this state
         */
        public onLongPress(): void {
            if ( this._lockOnClick && this._locked ) {
                return;
            }
            Zen.Message.postPackages( this._onLongPressMessages );
        }
        /**
         * Called once when this state is entered, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        public enter( callback: any ): any {
            this._locked = false;
            ( this.owningGameObject as UIControl ).processInterruptClick();
            super.enter( callback );
        }
    }
}