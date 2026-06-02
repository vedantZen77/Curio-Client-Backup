module Zen.Console {

    /**
     * A config for the scrollButtonState class.  Used by a dynamic state machine attached to a uiScrollButton Controller.
     */
    export class ButtonStateConfig extends Zen.MessageStateConfig {

        /**
         * A collection of messages (messagePacket objects) to send when the onOver event occurs.
         */
        public onOverMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onOut event occurs.
         */
        public onOutMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onDown event occurs.
         */
        public onDownMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onUp event occurs.
         */
        public onUpMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onUpOutside event occurs.
         */
        public onUpOutsideMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onClick event occurs.
         */
        public onClickMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onLongPressMessages event occurs.
         */
        public onLongPressMessages: MessagePackage[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onOver event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public onOverBehaviors: any[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onOut event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public onOutBehaviors: any[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onDown event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public onDownBehaviors: any[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onUp event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public onUpBehaviors: any[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onUp event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public enterBehaviors: any[] = [];

        /**
         * A collection of the behaviors which should be triggered when the onUp event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public updateBehaviors: any = {};

        /**
         * A collection of the behaviors which should be triggered when the onUp event occurs.
         * include:
         * name {string} - the name of the behavior
         * displayComponent {string} - the name of the component the behavior is on
         * userDara {any} - data to send to the behavior when trigger is called
         */
        public exitBehaviors: any = {};

        /**
         * When set to true, the button will lock and refuse to fire state specific messages on onUp reactions
         * until it is unlocked. The button will unlock when the state is entered.  Buttons that alter their
         * own state onClick should have this set to true to prevent spam clicks.
         * When set to false, the button will continue to respond even after the onUp responce is fired.
         * Defaults to false.
         */
        public lockOnClick: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.lockOnClick !== undefined ) {
                this.lockOnClick = jsonConfiguration.lockOnClick;
            }

            if ( jsonConfiguration.onLongPressMessages !== undefined ) {
                for ( let i of jsonConfiguration.onLongPressMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( i );
                    this.onLongPressMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onClickMessages !== undefined ) {
                for ( let i of jsonConfiguration.onClickMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( i );
                    this.onClickMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onOverMessages !== undefined ) {
                for ( let i of jsonConfiguration.onOverMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( i );
                    this.onOverMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onOutMessages !== undefined ) {
                for ( let j of jsonConfiguration.onOutMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( j );
                    this.onOutMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onUpMessages !== undefined ) {
                for ( let k of jsonConfiguration.onUpMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( k );
                    this.onUpMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onUpOutsideMessages !== undefined ) {
                for ( let k of jsonConfiguration.onUpOutsideMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( k );
                    this.onUpOutsideMessages.push( packet );
                }
            }
            if ( jsonConfiguration.onDownMessages !== undefined ) {
                for ( let l of jsonConfiguration.onDownMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( l );
                    this.onDownMessages.push( packet );
                }
            }

            if ( jsonConfiguration.enterBehaviors !== undefined ) {
                this.enterBehaviors = jsonConfiguration.enterBehaviors;
            }
            if ( jsonConfiguration.updateBehaviors !== undefined ) {
                this.updateBehaviors = jsonConfiguration.updateBehaviors;
            }
            if ( jsonConfiguration.exitBehaviors !== undefined ) {
                this.exitBehaviors = jsonConfiguration.exitBehaviors;
            }
            if ( jsonConfiguration.onOverBehaviors !== undefined ) {
                this.onOverBehaviors = jsonConfiguration.onOverBehaviors;
            }
            if ( jsonConfiguration.onOutBehaviors !== undefined ) {
                this.onOutBehaviors = jsonConfiguration.onOutBehaviors;
            }
            if ( jsonConfiguration.onDownBehaviors !== undefined ) {
                this.onDownBehaviors = jsonConfiguration.onDownBehaviors;
            }
            if ( jsonConfiguration.onUpBehaviors !== undefined ) {
                this.onUpBehaviors = jsonConfiguration.onUpBehaviors;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( ButtonStateConfig, ButtonState, "buttonState" ) );
}