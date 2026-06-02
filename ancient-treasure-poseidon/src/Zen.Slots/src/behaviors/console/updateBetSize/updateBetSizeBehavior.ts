module Zen.Console {

    /**
     * Updates the bet size if the target bet is not already the current bet.
     */
    export class UpdateBetSizeBehavior extends TriggerOnMessageBehavior {

        private _outputMessage: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateBetSizeBehaviorConfig ) {
            super( config );

            this._outputMessage = config.outputMessage;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET );

            if ( typeof ( userData ) === "number" ) {
                let targetBet = userData as number;
                if ( currentBet.betSize !== targetBet ) {
                    Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, targetBet );
                    Zen.Message.postPriority( this._outputMessage, targetBet );
                }
            } else {
                let targetBet = userData as Zen.Slots.IBetData;
                if ( currentBet.betSize !== targetBet.betSize ) {
                    Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, targetBet.betSize );
                    Zen.Message.postPriority( this._outputMessage, targetBet );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateBetSizeBehavior( this._config as UpdateBetSizeBehaviorConfig );
        }
    }
}