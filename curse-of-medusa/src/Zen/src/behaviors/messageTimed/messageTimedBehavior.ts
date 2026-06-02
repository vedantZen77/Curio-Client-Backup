module Zen {

    /**
     * A behavior that, when triggered or sent a message starts a timer and then sends a list of outputMessages when 
     * that time has been reached.
     */
    export class MessageTimedBehavior extends Zen.BaseBehavior implements IUpdateBehavior {

        /**
         * The amount of time to wait before sending a message each loop in seconds
         */
        private _waitTime: number = 0;

        /**
         * The amount of time remaining before the next message batch is sent
         */
        private _goalTime: number = -1;

        /**
         * True while the timer is running
         */
        private _running: boolean = false;

        /**
         * A collection of outputMessages to send when the time is reached
         */
        private _outputMessages: MessagePackage[] = [];

        /**
         * True when the loop or single timer event first starts
         */
        private _starting: boolean = false;

        /**
         * True when the outputMessages should be sent on a regular loop
         */
        private _loop: boolean = false;

        /**
         * Should the update loop run itself
         * Set to true and this behavior will run its own update loop
         * Set to false if another element will be running the update loop during key times only
         * For example, if it should only run during one state, but not others
         */
        private _selfDriving: boolean = true;

        /**
         * Creates a new message post behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageTimedBehaviorConfig ) {
            super( config );

            if ( config.autoStart ) {
                this._starting = true;
            }
            this._outputMessages = config.outputMessages.slice();
            this._waitTime = config.waitTime;
            this._loop = config.loop;
            this._selfDriving = config.selfDriving;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._outputMessages.length = 0;
        }

        /**
         * Intializes this instance
         * @param owner {IGameEntity} - The game object that this is attached to
         * @param components {ComponentDictionary} - list of components, parameter inherited  from BaseBehavior
         * @param behaviors {BehaviorDictionary} - The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            if ( this._selfDriving ) {
                this.update = this.triggerUpdate.bind( this );
                this.triggerUpdate = ( dt: number ) => { };
            }

            this.subscribeAll( ( this._config as MessageTimedBehaviorConfig ).triggerMessages, this.onTriggerMessage.bind( this ) );
        }

        /**
         * Triggers the timer update to start running, leave blank to start the count down if not already started
         * @param userData {object} - includes below params
         * "loop": {boolean} - if this should loop
         * "waitTime": {number} - change what the count down time should be
         * "elapsedTime": {number} - set the amount of time passed so far (useful for fast forwarding)
         * "reset": {boolean} - reset the count down towards the timer to the current or described waitTime value
         * "start": {boolean} - start the count down if not already started
         * "stop": {boolean} - stop the timer
         * "pause": {boolean} - pause the timer
         * "unpause": {boolean} - start the timer running again without resetting the timer counter
         */
        public trigger( userData: any ): void {

            // If no parameter is given, try to start the timer
            if ( !Utilities.exists( userData ) ) {
                if ( !this._running ) {
                    this._starting = true;
                }
                return;
            }

            // Set wait time per loop
            if ( Utilities.exists( userData.waitTime ) ) {
                this._waitTime = userData.waitTime;
            }

            // Reset count down
            if ( Utilities.exists( userData.reset ) ) {
                this._goalTime = this._waitTime;
            } else if ( Utilities.exists( userData.elapsedTime ) ) {
                this._goalTime = ( this._waitTime - userData.elapsedTime );
            }

            // Set looping
            if ( Utilities.exists( userData.loop ) ) {
                this._loop = userData.loop;
            }

            // Start the timer if it isn't already running
            if ( Utilities.exists( userData.start ) ) {
                if ( !this._running ) {
                    this._starting = true;
                }
                return;
            }

            // Stop or pause
            if ( Utilities.exists( userData.stop ) || Utilities.exists( userData.pause ) ) {
                this._running = false;
                return;
            }

            // Unpause a paused timer
            if ( Utilities.exists( userData.unpause ) ) {
                this._running = true;
                return;
            }
        }

        /**
         * Message handler, trigger this behavior remotely
         * @param msg Message instance
         * msg.parcel options
         *   "loop": {boolean} - if this should loop
         *   "waitTime": {number} - change what the count down time should be
         *   "start": {boolean} - start the count down if not already started
         *   "restart": {boolean} - reset the timer to the current or described wait value and start running again
         *   "stop": {boolean} - stop the timer
         *   "pause": {boolean} - pause the timer
         *   "unpause": {boolean} - start the timer running again without resetting the timer counter
         */
        public onTriggerMessage( msg: IMessage ): boolean {
            this.trigger( msg.parcel );
            return true;
        }

        /**
         * Only runs while another element drives it (such as a state)
         * Converts into normal update loop is selfDriving is set to true
         * @param dt {number} - the time since last update
         */
        public triggerUpdate( dt: number ): void {
            if ( this._running ) {
                this._goalTime -= dt;
                if ( this._goalTime <= 0 ) {
                    for ( let packet of this._outputMessages ) {
                        if ( packet ) {
                            Message[packet.postType]( packet.code, packet.parcel );
                        }
                    }
                    if ( this._loop ) {
                        this._goalTime = this._waitTime + dt;
                    } else {
                        this._running = false;
                    }
                }
            } else if ( this._starting ) {
                this._goalTime = this._waitTime;
                this._running = true;
                this._starting = false;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MessageTimedBehavior( this._config as MessageTimedBehaviorConfig );
        }
    }
}