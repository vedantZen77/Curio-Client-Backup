module Zen.GameServiceAdapter {

    /**
     * Container for bonus game information
     */
    export class AnvilBonusGame implements Zen.Slots.IBonusGame {

        /**
         * The ID of the bonus game
         */
        public id: string;

        /**
         * The state of the bonus game
         */
        public state: Zen.Slots.BonusState;

        /**
         * The data as provided in the packet
         */
        public data: any;

        /**
         * The current amount won in this bonus game.
         */
        public winAmount: number;

        /**
         * The available item IDs to pick from in this game.
         */
        public items: string[];

        /**
         * The picks that have been made by the user so far.
         * May not exist if no picks have been made yet.
         */
        public picks: Slots.IBonusPick[];

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        public parse( config: AnvilConfiguration, id: string, packetData: any, slotResult: AnvilSlotResult ): void {
            this.id = ( packetData.attributes.name ?? id );
            this.winAmount = parseInt( packetData.attributes.win, 10 );

            // TODO Future Anvil games may have a different format for the pick item data.
            // If so, this should be moved out to a factory product so we can register parsers via the service config.
            if ( Utilities.exists( packetData.Bonus.Positions?.Position ) ) {
                this.items = [];
                this.picks = [];

                for ( const item of packetData.Bonus.Positions.Position ) {
                    this.items.push( item.attributes.id );

                    // The attributes.value field of items is populated with the name of the picked item once it's picked.
                    if ( Utilities.exists( item.attributes.value ) && item.attributes.value !== "" ) {
                        this.picks.push( {
                            id: item.attributes.id,
                            results: [
                                {
                                    id: item.attributes.value,

                                    // Anvil doesn't provide value data on a per-item basis.
                                    rawValue: 0,
                                    value: 0,
                                    credits: 0
                                }
                            ]
                        } );
                    }
                }
            }

            /**
             * In Anvil, the state field of a bonus only has two values: 1 is an incomplete bonus and 2 is a completed bonus.
             * Instead of there being a "starting" state, there is a "pending" flag that is set to 1 if the bonus is yet to
             * begin (is "pending"). We use this along with the standard "state" field to determine the overall bonus state.
             */
            const state = parseInt( packetData.Session.attributes.state, 10 );
            const bonusPending = parseInt( packetData.attributes.pending, 10 );

            switch ( state ) {
                case AnvilBonusState.IN_PROGRESS:
                    if ( bonusPending ) {
                        this.state = Zen.Slots.BonusState.STARTING;
                    } else {
                        this.state = Zen.Slots.BonusState.ACTIVE;
                    }
                    break;
                case AnvilBonusState.BONUS_COMPLETE:
                    this.state = Zen.Slots.BonusState.COMPLETE;
                    break;
                default:
                    zenDiagnostics.warn( "AnvilBonusGame : Unknown state = " + String( state ) );
                    break;
            }

            // If the bonus game is complete and this bonus game is eligible for progressive wins,
            // add the parsed progressive winnings from the slot result to the bonus game's winnings.
            if (
                ( this.id === slotResult.currentStage ) &&
                ( this.state === Zen.Slots.BonusState.COMPLETE ) &&
                Zen.ArrayUtilities.contains( config.featureInfo.bonusesEligibleForProgressiveWins, this.id )
            ) {
                const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
                this.winAmount += slotData.progressiveWin ?? 0;
            }

            this.data = Utilities.clone( packetData );
        }
    }
}