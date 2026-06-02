module Zen {

    /**
     * A behavior that, when triggered, sends the configured message. If configured as priority, the message is processed immediately.
     */
    export class MessagePostBehavior extends Zen.BaseBehavior {

        private _isPriority: boolean = false;

        /**
         * The message code to be sent.
         */
        public code: string;

        /**
         * The message parcel to be sent.
         */
        public parcel: any;

        /**
         * Creates a new message post behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessagePostBehaviorConfig ) {
            super( config );

            this.code = config.code;
            if ( this.code === undefined || this.code === "" ) {
                throw new Error( "MessagePostBehavior requires newParentName to be defined." );
            }

            this.parcel = config.parcel;
            this._isPriority = config.isPriority;
        }
        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.parcel = undefined;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            if ( this.parcel === undefined ) {
                if ( this._isPriority ) {
                    Zen.Message.postPriority( this.code );
                } else {
                    Zen.Message.post( this.code );
                }
            } else {
                if ( this._isPriority ) {
                    Zen.Message.postPriority( this.code, this.parcel );
                } else {
                    Zen.Message.post( this.code, this.parcel );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MessagePostBehavior( this._config as MessagePostBehaviorConfig );
        }
    }
}