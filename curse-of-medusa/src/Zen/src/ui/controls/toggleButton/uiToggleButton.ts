/// <reference path="../button/uiButton.ts" />

module Zen {

    /**
     * A UI Button control.
     */
    export class UIToggleButton extends UIButton {

        /**
         * UIToggleButton is in a toggled and enabled state.
         */
        public static readonly STATE_ENABLED_TOGGLED: string = "enabledToggle";

        /**
         * UIToggleButton is in a toggled and disabled state.
         */
        public static readonly STATE_DISABLED_TOGGLED: string = "disabledToggle";

        /**
         * UIToggleButton is in a toggled and over state.
         */
        public static readonly INTERACTION_STATE_OVER_TOGGLED: string = "overToggle";

        /**
         * UIToggleButton is in a toggled and down state.
         */
        public static readonly INTERACTION_STATE_DOWN_TOGGLED: string = "downToggle";

        /**
         * Prefix to the message code sent when the toggle button is toggled on or off.
         * `ON` is appended when toggling on and `OFF` is appended when toggling off.
         */
        public static readonly TOGGLED_PREFIX: string = "UIToggleButton::TOGGLED_";

        private _toggled: boolean = false;
        private _postMessagesToggle: MessagePackage[];
        private _postMessagesUntoggle: MessagePackage[];
        private _selectOnMessages: string[];
        private _deselectOnMessages: string[];
        private _toggleOnMessages: string[];
        private _uiToggleButtonConfig: UIToggleButtonConfig;
        private _allowToggleWithRadioGroup: boolean;

        /**
         * Constructs a new instance of a UI Panel control.
         * @param config
         */
        public constructor( config: UIToggleButtonConfig ) {
            super( config );
            this._uiToggleButtonConfig = config as UIToggleButtonConfig;

            this._postMessagesToggle = MessagePackage.fromJsonArray( config.postMessagesToggle, MessagePostType.POST_PRIORITY );
            this._postMessagesUntoggle = MessagePackage.fromJsonArray( config.postMessagesUntoggle, MessagePostType.POST_PRIORITY );
            this._selectOnMessages = config.selectOnMessages;
            this._deselectOnMessages = config.deselectOnMessages;
            this._toggleOnMessages = config.toggleOnMessages;
            this._allowToggleWithRadioGroup = config.allowToggleWithRadioGroup;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            if ( this._uiToggleButtonConfig.selected ) {
                this.select( false );
            }
        }

        /**
         * Toggle button's toggled state.
         */
        public get toggled(): boolean {
            return this._toggled;
        }
        public set toggled( value: boolean ) {
            this._toggled = value;
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UIToggleButton {
            let clone = new UIToggleButton( this._config as UIToggleButtonConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            let subId: number;

            if ( Utilities.exists( this._radioGroup ) ) {
                this.subscribe( this._radioGroup, this.onRadioGroupMessage.bind( this ) );
            }

            if ( Utilities.exists( this._selectOnMessages ) ) {
                for ( const selectedMessage of this._selectOnMessages ) {
                    this.subscribe( selectedMessage, this.onSelectedMessage.bind( this ) );
                }
            }

            if ( Utilities.exists( this._deselectOnMessages ) ) {
                for ( const deselectedMessage of this._deselectOnMessages ) {
                    this.subscribe( deselectedMessage, this.onDeselectedMessage.bind( this ) );
                }
            }

            if ( Utilities.exists( this._toggleOnMessages ) ) {
                for ( const toggleOnMessage of this._toggleOnMessages ) {
                    this.subscribe( toggleOnMessage, this.onToggleMessage.bind( this ) );
                }
            }
        }

        /**
         * Interaction event: click
         */
        public processClick( source: string, event?: Event ): void {
            super.processClick( source, event );

            // If not part of a radio group then always toggle
            // If part of a radio group then only toggle if not already selected or _allowToggleWithRadioGroup is set
            if ( this.isEnabled && ( this._allowToggleWithRadioGroup || !this.toggled || !Utilities.exists( this._radioGroup ) ) ) {
                this.toggle();
            }
        }

        /**
         * Toggles the state of this UIToggleButton from selected->deselected or deselected->selected.
         * @param post True if toggle should post toggle and untoggle messages
         */
        public toggle( post: boolean = true ): void {
            this.toggled = !this.toggled;
            this.syncTransitionStateWithDataState();

            // Post toggle/untoggle message
            if ( post ) {

                if ( this.toggled ) {

                    this.postToggleMessages();
                    const message = Utilities.exists( this._clickMessage ) ? this._clickMessage : UIToggleButton.TOGGLED_PREFIX;
                    Zen.Message.postPriority( message + "ON", this.userData );
                    Zen.Message.postPriority( message + "ON:" + this.name, this.userData );

                } else {

                    this.postUntoggleMessages();
                    const message = Utilities.exists( this._clickMessage ) ? this._clickMessage : UIToggleButton.TOGGLED_PREFIX;
                    Zen.Message.postPriority( message + "OFF", this.userData );
                    Zen.Message.postPriority( message + "OFF:" + this.name, this.userData );

                }

                if ( Utilities.exists( this._radioGroup ) ) {
                    Message.postPriority( this._radioGroup, this.name );
                }
            }
        }

        /**
         * Selects this toggle button.
         * @param post True if select should post toggle messages
         */
        public select( post: boolean = true ): void {
            this.toggled = true;
            this.syncTransitionStateWithDataState();

            // Post toggle message
            if ( post ) {
                this.postToggleMessages();
            }
        }

        /**
         * Deselects this toggle button.
         * @param post True if deselect should post untoggle messages
         */
        public deselect( post: boolean = true ): void {
            this.toggled = false;
            this.syncTransitionStateWithDataState();

            // Post un-toggle message
            if ( post ) {
                this.postUntoggleMessages();
            }
        }

        /**
         * Sets the state of this control based on the value of all state-affecting data.
         */
        protected syncTransitionStateWithDataState(): void {
            let stateName: string;
            if ( this.isEnabled ) {

                // isOver required for isDown to be valid on desktop, but not on mobile
                if ( this._isDown && ( this._clientMode !== DeviceClientType.DESKTOP || this.isOver ) ) {
                    stateName = this.toggled ? UIToggleButton.INTERACTION_STATE_DOWN_TOGGLED : UIControl.INTERACTION_STATE_DOWN;
                } else if ( this.isOver ) {
                    stateName = this.toggled ? UIToggleButton.INTERACTION_STATE_OVER_TOGGLED : UIControl.INTERACTION_STATE_OVER;
                } else {
                    stateName = this.toggled ? UIToggleButton.STATE_ENABLED_TOGGLED : UIControl.STATE_ENABLED;
                }
            } else {
                stateName = this.toggled ? UIToggleButton.STATE_DISABLED_TOGGLED : UIControl.STATE_DISABLED;
            }
            this.triggerTransitionBehaviors( stateName );
        }

        /**
         * Post messages when clicked.
         */
        protected postClickMessages(): void {
            // Intentionally left blank as to not post parent button messages.
        }

        /**
         * Radio group message received.
         * @param message
         */
        private onRadioGroupMessage( message: IMessage ): boolean {
            if ( message.parcel !== this.name ) {
                this.deselect();
            }
            return true;
        }

        /**
         * Posts any configured toggle messages.
         */
        private postToggleMessages(): void {
            Message.postPackages( this._postMessagesToggle, this.userData );
        }

        /**
         * Posts any configured untoggle messages.
         */
        private postUntoggleMessages(): void {
            Message.postPackages( this._postMessagesUntoggle, this.userData );
        }

        /**
         * Select message received.
         * @param msg
         */
        private onSelectedMessage( msg: IMessage ): boolean {
            this.select( false );
            return true;
        }

        /**
         * Deselect message received.
         * @param msg
         */
        private onDeselectedMessage( msg: IMessage ): boolean {
            this.deselect( false );
            return true;
        }

        /**
         * Toggle message received.
         * @param msg
         */
        private onToggleMessage( msg: IMessage ): boolean {
            this.toggle();
            return true;
        }
    }
}