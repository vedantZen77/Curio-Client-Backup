/// <reference path="../baseState/baseState.ts" />

module Zen {

    /**
     * State that fires messages when entering and exiting
     */
    export class MessageState extends Zen.BaseState implements IDynamicState {

        /**
         * A collection of message packets that will be used to send messages when entering this state
         */
        private _enterMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when exiting this state
         */
        private _exitMessages: MessagePackage[] = [];

        /**
         * Creates a new instance of a buttonState.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: MessageStateConfig ) {
            super( config );

            for ( let enterMessage of config.enterMessages ) {
                this._enterMessages.push( enterMessage ); 
            }

            for ( let exitMessage of config.exitMessages ) {
                this._exitMessages.push( exitMessage ); 
            }
        }

        /**
         * Clean self up when destroyed
         */
        public destroy(): void {
            super.destroy();
            this._enterMessages = undefined;
            this._exitMessages = undefined;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IDynamicState {
            return new MessageState( this._config as MessageStateConfig );
        }

        /**
         * Called once when this state is entered, passes through a callback function
         * @param callback
         */
        public enter( callback ): any {
            for ( let packet in this._enterMessages ) {
                if ( this._enterMessages.hasOwnProperty( packet ) ) {
                    Message[this._enterMessages[packet].postType]( this._enterMessages[packet].code,
                                                                   this._enterMessages[packet].parcel );
                }
            }
            callback();
        }

        /**
         * Called once when this state is exited, passes through a callback function
         * @param callback
         */
        public exit( callback ): void {
            for ( let packet in this._exitMessages ) {
                if ( this._exitMessages.hasOwnProperty( packet ) ) {
                    Message[this._exitMessages[packet].postType]( this._exitMessages[packet].code,
                                                                  this._exitMessages[packet].parcel );
                }
            }
            callback();
        }
    }
}
