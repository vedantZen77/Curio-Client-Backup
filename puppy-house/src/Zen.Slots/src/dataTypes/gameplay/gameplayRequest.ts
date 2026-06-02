/// <reference path="../../enums/gameplay/requestTypes.ts" />

module Zen.Slots {

    /**
     * A container for the current gameplay request. Used by Titan Native client
     */
    export class GameplayRequest {

        /**
         * The request type, wagered spin by default
         */
        public requestType: RequestType = RequestType.SPIN;

        /**
         * The current wager
         */
        public wager: number;

        /**
         * The current free games offer
         */
        public currentOffer: string;

        /**
         * Message sent when the gameplay request is accepted
         */
        public actionAllowedMessage: string = Zen.Slots.GameplayMessage.ON_ACTION_ALLOWED;

        /**
         * Message sent when the gameplay request is denied
         */
        public actionDeniedMessage: string = Zen.Slots.GameplayMessage.ON_ACTION_DENIED;

        /**
         * TRUE if this is a wagered request (Re, not in Free Games)
         */
        public get isWagered(): boolean {
            return (
                (
                    ( this.requestType === RequestType.SPIN ) ||
                    ( this.requestType === RequestType.PAID_RESPIN ) ||
                    ( this.requestType === RequestType.PURCHASED )
                ) &&
                !Utilities.exists( this.currentOffer )
            );
        }
    }
}