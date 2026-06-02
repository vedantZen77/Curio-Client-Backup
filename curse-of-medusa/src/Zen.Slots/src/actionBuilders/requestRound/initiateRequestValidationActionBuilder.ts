module Zen.Slots {

    /**
     * The general-purpose implementation to handle the client-side new round request
     * validation and trigger the client service new round request validation.
     */
    export class InitiateRequestValidationActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The action builder context provided at instantiation of this instance.
         */
        protected _context: any; // Using any for now, can be refined later

        /**
         * Creates new instance of this class.
         */
        public constructor( context: any ) {
            super();
            this._context = context;

            // Trigger round abort if a previous step has set this flag
            this.addBuildConditions( new Zen.DataKeyEvaluator( Zen.Slots.GameData.INVALID_SPIN_CONDITIONS, false ) );
        }

        /**
         * Cleans up resources held by this action builder.
         */
        public destroy(): void {
            super.destroy();
            this._context = undefined;
        }

        /**
         * The build operations to perform when the build conditions pass on execute.
         */
        public buildOnConditionsPass(): void {
            const parcel = this.createGameplayRequest();

            // Check if user has enough balance
            const balance = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE );
            if ( ( parcel.wager > 0 ) && ( parcel.wager > balance ) ) {

                zenDiagnostics.debug(
                    `%cINSUFFICIENT FUNDS! Balance:${ balance }, Bet:${ parcel.wager }`,
                    "color:#ff0000;font-weight:bold;background:rgba(0,0,0,0.8);" );

                // Trigger request abort handling
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true ) );

                // Notify Titan
                this.put( new Zen.MessagePostAction( Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true ) );
            } else {

                // Trigger the client service request to start a new round
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.REQUEST_ACTION, parcel, false ) );
            }
        }

        /**
         * The build operation to perform when the build conditions fail on execute.
         */
        protected buildOnConditionsFail(): void {

            // Trigger request abort handling
            this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true ) );
        }

        /**
         * Factory method to construct the gameplay request to be sent to the client service.
         * @returns The constructed request.
         */
        protected createGameplayRequest(): any { // Using any for now, can be refined later
            const parcel = {
                currentOffer: Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID ),
                requestType: ( this._context.isNewBetState ? this.getRequestType() : Zen.Slots.RequestType.FREE_SPIN ),
                wager: 0,
                isWagered: false
            };

            if ( parcel.requestType === Zen.Slots.RequestType.SPIN && this._context.isNewBetState ) {
                parcel.wager = this.getWager();
                parcel.isWagered = true;
            } else {
                parcel.wager = 0;
                parcel.isWagered = false;
            }

            return parcel;
        }

        /**
         * Provides default implementation to derive requestType.
         * Can be overridden by game if necessary
         */
        protected getRequestType(): string {
            return this._context.isNewBetState ? Zen.Slots.RequestType.SPIN : Zen.Slots.RequestType.FREE_SPIN;
        }

        /**
         * Provides default implementation to derive wager.  Only called for spins where a wager is expected.
         * Can be overridden by game if necessary
         */
        protected getWager(): number {
            return Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
        }
    }
}
