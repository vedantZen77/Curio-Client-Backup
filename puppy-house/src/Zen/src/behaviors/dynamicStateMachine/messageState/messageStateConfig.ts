/// <reference path="../baseState/baseStateConfig.ts" />

module Zen {

    /**
     * Configuration class for the MessageState class.
     */
    export class MessageStateConfig extends Zen.BaseStateConfig {

        /**
         * A collection of messages (messagePacket objects) to send when entering this state.
         */
        public enterMessages: MessagePackage[] = [];

        /**
         * A collection of messages (messagePacket objects) to send when exiting this state.
         */
        public exitMessages: MessagePackage[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.enterMessages !== undefined ) {
                for ( let enterMessage of jsonConfiguration.enterMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( enterMessage );
                    this.enterMessages.push( packet );
                }
            }

            if ( jsonConfiguration.exitMessages !== undefined ) {
                for ( let exitMessage of jsonConfiguration.exitMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( exitMessage );
                    this.exitMessages.push( packet );
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageStateConfig, 
                                     MessageState, "messageState" ) );
}
