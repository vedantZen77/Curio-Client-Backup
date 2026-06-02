module Zen {

    /**
     * Represents the configuration for a MessageTimedBehavior behavior.
     */
    export class MessageTimedBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Starts the timer running on init when true
         * Defaults to false
         */
        public autoStart: boolean = false;

        /**
         * Message packages to send when timer completes
         */
        public outputMessages: MessagePackage[] = [];

        /**
         * The amount of time to wait in seconds
         */
        public waitTime: number = 0;

        /**
         * Set to true if this instance should always be running its own update loop
         * set to false if another element will be running the update loop only as needed
         * via triggerUpdate(dt: number) calls
         * Defaults to true
         */
        public selfDriving: boolean = true;

        /**
         * The message codes to activate the trigger function on when heard
         */
        public triggerMessages: string[];

        /**
         * True if the message should run on a loop
         * False to just run once
         */
        public loop: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.autoStart !== undefined ) {
                this.autoStart = jsonConfiguration.autoStart;
            }

            if ( jsonConfiguration.triggerMessages !== undefined ) {
                this.triggerMessages = jsonConfiguration.triggerMessages;
            }

            if ( jsonConfiguration.loop !== undefined ) {
                this.loop = jsonConfiguration.loop;
            }

            if ( jsonConfiguration.selfDriving !== undefined ) {
                this.selfDriving = jsonConfiguration.selfDriving;
            }

            if ( jsonConfiguration.waitTime !== undefined ) {
                this.waitTime = jsonConfiguration.waitTime as number;
            } else {
                throw new Error( "MessageTimedBehaviorConfig for " + this.name + " requires a field named 'waitTime' to be defined with" +
                    " the number of milliseconds to wait before sending a message." );
            }

            if ( jsonConfiguration.outputMessages !== undefined ) {
                for ( let outputMessage of jsonConfiguration.outputMessages ) {
                    let packet = new MessagePackage();
                    packet.populateFromJson( outputMessage );
                    this.outputMessages.push( packet );
                }
            } else {
                throw new Error( "MessageTimedBehaviorConfig  for " + this.name + " requires a field named 'outputMessages' to be defined with" +
                    " an array of messagePacketConfig objects." );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageTimedBehaviorConfig, MessageTimedBehavior, "messageTimed" ) );
}