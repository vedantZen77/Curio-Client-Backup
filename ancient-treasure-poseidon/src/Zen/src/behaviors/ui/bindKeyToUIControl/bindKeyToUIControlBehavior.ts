module Zen.Slots {

    /**
     * Any UIControl with one of these behaviors attached will be clickable by using a keyboard key.
     * Pressing down a key presses down the control as though the mouse was pushed down on it
     * Releasing a key releases the control as though the mouse was released over it
     * Down and then up with the key will fire a click event on the UIControl
     */
    export class BindKeyToUIControlBehavior extends BaseBehavior {

        private _keyCode: number;
        private _conditions: Dictionary<string>;
        private _uiControl: UIControl;
        private _bufferInput: boolean = true;
        private _isDown: boolean = false;
        private _activationMessages: MessagePackage[];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BindKeyToUIControlBehaviorConfig ) {
            super( config );
            this._keyCode = config.keyCode;
            this._conditions = Zen.ObjectUtilities.clone( config.conditions ) as Dictionary<string>;
            this._bufferInput = config.bufferInput;
            if ( config.activationMessages !== undefined ) {
                this._activationMessages = config.activationMessages.slice();
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {

            for ( let key in this._conditions ) {
                if ( this._conditions.hasOwnProperty( key ) ) {
                    delete this._conditions[key];
                }
            }
            this._conditions = undefined;
            this._uiControl = undefined;

            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner 
         * @param components 
         * @param behaviors 
         * @param other 
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            this._uiControl = this.owningGameObject as UIControl;

            this.subscribe( SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
            this.subscribe( SystemMessage.KEY_UP, this.onKeyUp.bind( this ) );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new BindKeyToUIControlBehavior( this._config as BindKeyToUIControlBehaviorConfig );
        }

        /**
         * Input Event: keyDown
         * @event key up event data
         */
        protected onKeyDown( message: IMessage ): boolean {

            // Filter
            if ( message.parcel && ( message.parcel.keyCode === this._keyCode ) ) {

                // Buffer if desired
                if ( !this._bufferInput || !this._isDown ) {
                    this._isDown = true;
                    this.processKeyDown( message.parcel );
                }
                return true;
            }
            return false;
        }

        /**
         * Input Event Processing: keyDown
         * @event key down event data
         */
        protected processKeyDown( event: KeyboardEvent ): void {
            // Only process if the control is enabled
            if ( this._uiControl.isEnabled && this._uiControl.isVisible ) {
                // Only process if all Data Manager conditions are met
                let conditionsPassed: boolean = this.allConditionsPassed();
                if ( conditionsPassed ) {
                    this.sendActivationMessages();
                    this._uiControl.processDown( Zen.InputSource.KEYBOARD, event );
                }
            }
        }

        /**
         * Input Event: keyUp
         * @event key up event data
         */
        protected onKeyUp( message: IMessage ): boolean {

            // Filter
            if ( message.parcel && ( message.parcel.keyCode === this._keyCode ) ) {
                this._isDown = false;
                this.processKeyUp( message.parcel );
                return true;
            }
            return false;
        }

        /**
         * Input Event Processing: keyUp
         */
        protected processKeyUp( event: KeyboardEvent ): void {
            // Only process if the control is enabled
            if ( this._uiControl.isEnabled && this._uiControl.isVisible ) {

                // Only process if all Data Manager conditions are met
                let conditionsPassed: boolean = this.allConditionsPassed();
                if ( conditionsPassed ) {
                    this.sendActivationMessages();
                    this._uiControl.processUp( Zen.InputSource.KEYBOARD, event );
                }
            }
        }

        /**
         * Sends message when the behavior is activated
         */
        private sendActivationMessages(): void {
            if ( Utilities.exists( this._activationMessages ) ) {
                Zen.Message.postPackages( this._activationMessages );
            }
        }

        /**
         * Tests all configured messages. Returns true if all passing, false if not.
         */
        private allConditionsPassed(): boolean {
            if ( Utilities.exists( this._conditions ) ) {
                for ( const dataKey of Object.keys( this._conditions ) ) {

                    // Allow type coercion in line below just to be safe
                    if ( DataManager.getValue( dataKey ) !== this._conditions[dataKey] ) {
                        return false;
                    }
                }
            }
            return true;
        }
    }
}
