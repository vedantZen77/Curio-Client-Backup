/// <reference path="escalatingMessageProxyBehavior.ts" />
/// <reference path="escalatingMessageProxyMode.ts" />

module Zen {

    /**
     * Configuration for behavior that, when it receives a message, sends a message from an array and
     * increments its position in the array
     */
    export class EscalatingMessageProxyBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Array of message parcels to send
         */
        public messageList: MessagePackage[] = [];

        /**
         * Array of messages to increment the current position in the list and send the appropriate message
         */
        public incrementMessageCodes: string[] = [];

        /**
         * Array of messages to reset the position in the list
         */
        public resetMessageCodes: string[] = [];

        /**
         * defines how the EscapatingMessageProxyBehavior functions when it exceeds the length of its message list
         */
        public mode: EscalatingMessageProxyMode = EscalatingMessageProxyMode.SILENT;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.messageList ) ) {
                this.messageList = MessagePackage.fromJsonArray( jsonConfiguration.messageList, MessagePostType.POST );
            }
            if ( !Utilities.exists( this.messageList ) || ( this.messageList.length === 0 ) ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "messageList" );
            }

            if ( Utilities.exists( jsonConfiguration.incrementMessageCodes ) ) {
                this.incrementMessageCodes = ArrayUtilities.wrapAsArray( jsonConfiguration.incrementMessageCodes );
            }
            if ( !Utilities.exists( this.incrementMessageCodes ) || ( this.incrementMessageCodes.length === 0 ) ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "incrementMessageCodes" );
            }

            if ( Utilities.exists( jsonConfiguration.resetMessageCodes ) ) {
                this.resetMessageCodes = ArrayUtilities.wrapAsArray( jsonConfiguration.resetMessageCodes );
            }

            if ( Utilities.exists( jsonConfiguration.mode ) ) {
                switch ( String( jsonConfiguration.mode ) ) {
                    case EscalatingMessageProxyMode.SILENT:
                    case EscalatingMessageProxyMode.REPEAT_LAST:
                    case EscalatingMessageProxyMode.LOOP:
                        this.mode = jsonConfiguration.mode;
                        break;
                    default:
                        throw new Error( `EscalatingMessageProxy: Invalid mode '${jsonConfiguration.name}'` );
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( EscalatingMessageProxyBehaviorConfig, EscalatingMessageProxyBehavior, "escalatingMessageProxy" ) );
}
