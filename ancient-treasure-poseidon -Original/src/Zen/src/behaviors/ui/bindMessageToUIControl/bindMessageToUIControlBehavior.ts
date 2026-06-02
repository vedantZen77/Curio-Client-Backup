module Zen.Slots {

    /**
     * Any UIControl with one of these behaviors attached can be operated (down, up, click via messages).
     * Sending a downInputMessage presses down the control as though the mouse was pushed down on it
     * Sending an upInputMessage releases the control as though the mouse was released over it
     * downInputMessage and then upInputMessage, or sending a clickInputMessage with the key will fire a click event on the UIControl
     */
    export class BindMessageToUIControlBehavior extends BaseBehavior {

        private _conditions: Dictionary<string>;
        private _uiControl: UIControl;
        private _bufferInput: boolean = true;
        private _isDown: boolean = false;
        private _downInputMessage: string;
        private _upInputMessage: string;
        private _clickedInputMessage: string;
        private _sourceName: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BindMessageToUIControlBehaviorConfig ) {
            super( config );
            this._downInputMessage = config.downInputMessage;
            this._upInputMessage = config.upInputMessage;
            this._sourceName = config.sourceName;
            this._clickedInputMessage = config.clickedInputMessage;
            this._conditions = Zen.ObjectUtilities.clone( config.conditions ) as Dictionary<string>;
            this._bufferInput = config.bufferInput;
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
            if ( Utilities.exists( this._downInputMessage ) ) {
                this.subscribe( this._downInputMessage, this.onDown.bind( this ) );
            }
            if ( Utilities.exists( this._upInputMessage ) ) {
                this.subscribe( this._upInputMessage, this.onUp.bind( this ) );
            }
            if ( Utilities.exists( this._clickedInputMessage ) ) {
                this.subscribe( this._clickedInputMessage, this.onClicked.bind( this ) );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new BindKeyToUIControlBehavior( this._config as BindKeyToUIControlBehaviorConfig );
        }

        /**
         * Input Message 'Event': onClick
         */
        protected onClicked( message: IMessage ): boolean {
            this.processClicked();
            return true;
        }

        /**
         * Input Message 'Event' Processing: onClick
         */
        protected processClicked(): void {

            // Only process if the control is enabled
            if ( this._uiControl.isEnabled && this._uiControl.isVisible ) {
                // Only process if all Data Manager conditions are met
                let conditionsPassed: boolean = this.allConditionsPassed();
                if ( conditionsPassed ) {
                    this._uiControl.processDown( this._sourceName );
                    this._uiControl.processUp( this._sourceName );
                }
            }
        }

        /**
         * Input Message 'Event': onDown
         */
        protected onDown( message: IMessage ): boolean {

            // Buffer if desired
            if ( !this._bufferInput || !this._isDown ) {
                this._isDown = true;
                this.processDown();
            }
            return true;
        }

        /**
         * Input Message 'Event' Processing: keyDown
         */
        protected processDown(): void {
            // Only process if the control is enabled
            if ( this._uiControl.isEnabled && this._uiControl.isVisible ) {
                // Only process if all Data Manager conditions are met
                let conditionsPassed: boolean = this.allConditionsPassed();
                if ( conditionsPassed ) {
                    this._uiControl.processDown( this._sourceName );
                }
            }
        }

        /**
         * Input Message 'Event': onUp
         */
        protected onUp( message: IMessage ): boolean {
            this._isDown = false;
            this.processUp();
            return true;
        }

        /**
         * Input Message 'Event' Processing: onUp
         */
        protected processUp(): void {

            // Only process if the control is enabled
            if ( this._uiControl.isEnabled && this._uiControl.isVisible ) {

                // Only process if all Data Manager conditions are met
                let conditionsPassed: boolean = this.allConditionsPassed();
                if ( conditionsPassed ) {
                    this._uiControl.processUp( this._sourceName );
                }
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
