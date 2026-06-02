module Zen.Slots {

    /**
     * Waits for all conditions to be met before completing. Intended to be added at the
     * end of the StartRoundTask, ensuring the FinishRoundTask doesn't begin until all
     * conditions are met.
     */
    export class WaitForFinishRoundConditionsAction extends Zen.BaseAction {

        /** 
         * Array of request types to wait for to complete
         */
        private _requestTypes: string[] = [];

        /**
         * Creates a new waitForFinishRoundConditionsAction instance.
         */
        public constructor( requestTypes?: string[] ) {
            super();
            this._requestTypes = requestTypes;
        }

        /**
         * Releases resources held by this object and unsubscribes from all subscriptions.
         */
        public destroy(): void {
            super.destroy();
            this._requestTypes = undefined;
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Response received
            const responseReceived = Zen.DataManager.getValue<boolean>( GameData.RESPONSE_RECEIVED );
            if ( !responseReceived ) {
                this.subscribe( Zen.ServerMessage.RECEIVED_RESPONSE, this.onResponseReceived.bind( this ) );
            }

            this.checkForAllConditionsMet();
        }

        private checkForAllConditionsMet(): void {
            const responseReceived = Zen.DataManager.getValue<boolean>( GameData.RESPONSE_RECEIVED );

            if ( responseReceived ) {
                this.complete();
            }
        }

        private onResponseReceived( msg: Zen.IMessage ): boolean {

            if ( Zen.Utilities.exists( this._requestTypes ) ) {

                let parcel: Zen.PacketRequestParcel = msg.parcel as Zen.PacketRequestParcel;
                if ( !Zen.Utilities.exists( parcel ) || !Zen.Utilities.exists( parcel.requestType ) ) {
                    return true;
                }

                // Make sure request type is one that are we are actually wanting to wait for
                if ( this._requestTypes.indexOf( parcel.requestType ) !== -1 ) {
                    this.checkForAllConditionsMet();
                }

            } else {
                this.checkForAllConditionsMet();
            }

            return true;
        }

    }

}