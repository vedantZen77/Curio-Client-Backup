/// <reference path="../panel/uiPanel.ts" />

module Zen {

    /**
     * A UI Button control.
     */
    export class UIButton extends UIPanel {

        /**
         * The base of message codes broadcast when the UI control is clicked.
         */
        public static readonly BUTTON_CLICKED: string = "UIButton::CLICKED";

        /**
         * Optional name of the radio group this button belongs to.
         */
        protected _radioGroup: string;

        /**
         * Optional override message to post on click events.
         */
        protected _clickMessage: string;

        /**
         * Cache of the client mode (desktop or mobile) as detected when the control is first updated.
         * Used to handle the _isDown flag appropriately based on platform.
         */
        protected _clientMode: string;

        /**
         * Constructs a new instance of a UI Panel control.
         * @param config
         */
        public constructor( config: UIButtonConfig ) {
            super( config );

            this.interactive = true;
            this.autoCenterPivot = true;
            this._radioGroup = config.radioGroup;
            this._clickMessage = config.clickMessage;
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UIButton {
            let clone = new UIButton( this._config as UIButtonConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            this._clientMode = DataManager.getValue<string>( Zen.DeviceClientInfo.CLIENT_MODE );
            super.preupdate();
        }

        /**
         * Sets the state of this control based on the value of all state-affecting data.
         */
        protected syncTransitionStateWithDataState(): void {
            let stateName: string;
            if ( this.isEnabled ) {

                // isOver required for isDown to be valid on desktop, but not on mobile
                if ( this._isDown && ( this._clientMode !== DeviceClientType.DESKTOP || this.isOver ) ) {
                    stateName = UIControl.INTERACTION_STATE_DOWN;
                } else if ( this.isOver ) {
                    stateName = UIControl.INTERACTION_STATE_OVER;
                } else {
                    stateName = UIControl.STATE_ENABLED;
                }
            } else {
                stateName = UIControl.STATE_DISABLED;
            }
            this.triggerTransitionBehaviors( stateName );
        }

        /**
         * Post messages when clicked.
         */
        protected postClickMessages(): void {
            const message = Utilities.exists( this._clickMessage ) ? this._clickMessage : UIButton.BUTTON_CLICKED;
            Message.postPriority( message, this.userData );
            Message.postPriority( message + ":" + this.name, this.userData );
        }
    }
}