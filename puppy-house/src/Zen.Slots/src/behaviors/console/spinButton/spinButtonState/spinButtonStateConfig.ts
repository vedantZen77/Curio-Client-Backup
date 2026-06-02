module Zen.Console {

    /**
     * A config for the scrollButtonState class.  Used by a dynamic state machine attached to a uiScrollButton Controller.
     */
    export class SpinButtonStateConfig extends Zen.Console.ButtonStateConfig {

        /**
         * A collection of behaviors which should be updated via triggerUpdate when the update event occurs.
         * include:
         */
        public updateBehaviors: string[];

        /**
         * The owning objects longPressEnabled propery is updated to match this boolean when this state is entered
         * Defaults to false
         */
        public longPressEnabled: boolean;

        /**
         * A collection of messages (messagePacket objects) to send when the onClick event occurs via a mouse/touch source.
         */
        public onMouseClickMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when the onClick event occurs via a keyboard source.
         */
        public onKeyClickMessages: MessagePackage[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            let featureUsed = false;
            if ( Utilities.exists( jsonConfiguration.updateBehaviors ) ) {
                this.updateBehaviors = jsonConfiguration.updateBehaviors;
                featureUsed = true;
            } else {
                this.updateBehaviors = [];
            }
            if ( Utilities.exists( jsonConfiguration.longPressEnabled ) ) {
                this.longPressEnabled = jsonConfiguration.longPressEnabled;
                featureUsed = true;
            }

            if ( Utilities.exists( jsonConfiguration.onKeyClickMessages ) ) {
                for ( let i of jsonConfiguration.onKeyClickMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( i );
                    this.onKeyClickMessages.push( packet );
                }
                featureUsed = true;
            }
            if ( Utilities.exists( jsonConfiguration.onMouseClickMessages ) ) {
                for ( let i of jsonConfiguration.onMouseClickMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( i );
                    this.onMouseClickMessages.push( packet );
                }
                featureUsed = true;
            }
            if ( !featureUsed ) {
                zenDiagnostics.warn( "A spinButtonState, '" + this.name + "' is using type 'spinButtonState', but it does not use any of this \
                special state's features.  Please change the type to the lighter 'buttonState' instead." );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( SpinButtonStateConfig, SpinButtonState, "spinButtonState" ) );
}