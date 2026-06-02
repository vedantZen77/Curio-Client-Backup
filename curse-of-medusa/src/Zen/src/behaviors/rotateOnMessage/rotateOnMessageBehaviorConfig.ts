module Zen {

    /**
     * Represents the configuration for an instance of the RotateOnMessageBehavior class. This behavior can 
     * either start or stop an object's rotation when triggered.
     */
    export class RotateOnMessageBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The mapping of message codes that can be used to trigger this behavior.
         * If you do not provide a message code, the code "Rotate" will automatically be used as a trigger.
         * Default: [ "Rotate" ] 
         */
        public messages: string[] = ["Rotate"];

        /**
         * The speed in rotations per minute (rpm). Divide this by 60 to get rotations per second.
         * Default: 60
         */
        public rpm: number = 60;

        /**
         * Whether the object is updating or not. True for updating (rotating), false for not updating.
         * Default: true
         */
        public isActive: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.messages ) ) {
                if ( jsonConfiguration.messages.length > 0 ) {
                    let count: number = jsonConfiguration.messages.length;
                    for ( let i = 0; i < count; i++ ) {
                        this.messages.push( String( jsonConfiguration.messages[i] ) );
                    }
                }
            }

            if ( Utilities.exists( jsonConfiguration.rpm ) ) {
                this.rpm = Number( jsonConfiguration.rpm );
            }

            if ( Utilities.exists( jsonConfiguration.isActive ) ) {
                this.isActive = Boolean( jsonConfiguration.isActive );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( RotateOnMessageBehaviorConfig, RotateOnMessageBehavior, "rotateOnMessage" ) );
}