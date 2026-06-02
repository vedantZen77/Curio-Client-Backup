module Game {

    /**
     * Interface for tiered messages.
     */
    interface ITierMessages {

        /**
         * The tier that must be hit in order for messages to be sent out
         */
        tier: number;

        /**
         * Array of messages to send out if tier is hit
         */
        messages: string[];
    }

    /**
     * An action that sends a message based on win tier
     */
    export class MessageWinTierAction extends Zen.BaseAction {

        private _tierMessages: ITierMessages[] = [];

        /**
         * Creates a new MessageWinTierAction action.
         * @param tierMessages The array of message codes corresponding to the tiers
         */
        public constructor( tierMessages: ITierMessages[] ) {
            super();
            this._tierMessages = tierMessages;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._tierMessages = undefined;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: Zen.IGameObject ): MessageWinTierAction {
            return new MessageWinTierAction( jsonConfiguration.tierMessages as ITierMessages[] );
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {

            // Get game state first.
            let featureName: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

            // Get the spin result
            let spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT, featureName );

            if ( spinResult !== undefined ) {
                const bet = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );

                for ( let i = this._tierMessages.length - 1; i >= 0; --i ) {
                    if ( this._tierMessages[i].tier <= spinResult.winAmount / bet ) {

                        for ( let message of this._tierMessages[i].messages ) {
                            Zen.Message.post( message );
                        }

                        // No need to check further if we found our highest tier
                        break;
                    }
                }
            }

            this.complete();
        }
    }

    Zen.ActionManager.registerFactory( MessageWinTierAction.fromJson, "tierMessage" );
}