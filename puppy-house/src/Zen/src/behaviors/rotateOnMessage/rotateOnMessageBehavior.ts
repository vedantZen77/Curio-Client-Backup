module Zen {
    /**
     * Rotates the object this behavior is attached to when triggered
     * at a rotational speed of rpm rotations per minute if isActive is set to true.
     * Stops rotation if isActive is set to false.
     * Pass a boolean as a parcel to a message that triggers this behavior to set
     * isActive for turning this behavior on and off after initial configuration.
     */
    export class RotateOnMessageBehavior extends Zen.BaseBehavior {

        // Speed is calculated based on rpm and is in units of radians per update 
        private _speed: number = 0.0;
        private _radsPerMinute: number;

        /**
         * A mapping of message codes to react to.
         */
        public messages: string[] = [];

        /**
         * The speed in rotations per minute (rpm). Divide this by 60 to get rotations per second.
         * Default: 60
         */
        public rpm: number = 60;

        /**
         * the isActive setting that the object this behavior is attached should be set to when any of the 
         * messages are posted.
         * Default: true
         */
        public isActive: boolean = true;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: RotateOnMessageBehaviorConfig ) {
            super( config );

            if ( config.messages ) {
                this.messages = config.messages.slice();
            }

            this.messages = config.messages;
            if ( config.isActive !== undefined ) {
                this.isActive = Boolean( config.isActive );
            }

            if ( config.rpm !== undefined ) {
                this.rpm = config.rpm;
            }

            // Calculate the speed in radians per minute based on full rotations per minute
            this._radsPerMinute = ( ( 2 * Math.PI ) * this.rpm );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.messages.length = 0;
            this.messages = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            let count: number = this.messages.length;
            for ( let i = 0; i < count; i++ ) {
                this.subscribe( this.messages[i], this.onMessage.bind( this ) );
            }
        }

        /**
         * Gets called automatically by the framework once every render cycle.
         * @param dt number delta time since last update in seconds
         */
        public update( dt: number ): void {
            if ( !this.isActive ) {
                return;
            }
            this._speed = ( this._radsPerMinute / 60 ) * dt;
            this.owningGameObject.transform.rotation.z += this._speed;
        }

        /**
         * Triggers the behavior of this component. (sets the isActive value of this behavior)
         * @param userData The user data which can be passed along with the trigger event --should be a boolean.
         */
        public trigger( userData: any ): void {
            if ( userData !== undefined ) {
                this.isActive = Boolean( userData );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new RotateOnMessageBehavior( this._config as RotateOnMessageBehaviorConfig );
        }

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onMessage( message: Zen.IMessage ): boolean {

            if ( this.messages.indexOf( message.code ) > -1 ) {
                this.trigger( message.parcel );
                return true;
            }
            return false;

        }
    }
}