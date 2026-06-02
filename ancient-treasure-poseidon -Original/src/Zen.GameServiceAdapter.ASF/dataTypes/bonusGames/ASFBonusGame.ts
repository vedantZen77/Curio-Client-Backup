/// <reference path="ASFBonusPick.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for bonus game information
     */
    export class ASFBonusGame implements Zen.Slots.IBonusGame {

        /**
         * The ID of the bonus game
         */
        public id: string;

        /**
         * The name of the bonus game
         */
        public name: string;

        /**
         * The state of the bonus game
         */
        public state: Zen.Slots.BonusState;

        /**
         * The amount won in this bonus game
         */
        public winAmount: number;

        /**
         * The array of items available to be picked in this bonus game
         */
        public items: string[];

        /**
         * The maximum number of picks that can be made in this bonus game
         */
        public maxPicksAllowed: number;

        /**
         * Array of picks
         */
        public picks?: ASFBonusPick[];

        /**
         * Array of token managers in this bonus game
         */
        public tokenManagers?: ASFTokenManager[];

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.id = String( packetData.attributes.id );

            const bonusConfig = ( ( config.bonusGames !== undefined ) ? config.bonusGames[this.id] : undefined );

            if ( Utilities.exists( packetData.attributes.name ) ) {
                this.name = String( packetData.attributes.name );
            }

            let value = parseInt( packetData.attributes.state, 10 );
            switch ( value ) {
                case ASFBonusState.STARTING_BONUS:
                    this.state = Zen.Slots.BonusState.STARTING;
                    break;
                case ASFBonusState.BONUS_ACTIVE:
                    this.state = Zen.Slots.BonusState.ACTIVE;
                    break;
                case ASFBonusState.BONUS_COMPLETE:
                    this.state = Zen.Slots.BonusState.COMPLETE;
                    break;
                case ASFBonusState.BONUS_SUSPENDED:
                    this.state = Zen.Slots.BonusState.SUSPENDED;
                    break;
                case ASFBonusState.COLLECTING_TICKETS:
                    this.state = Zen.Slots.BonusState.UNUSED;
                    break;
                default:
                    zenDiagnostics.warn( "ASFBonusGame : Unknown state = " + String( value ) );
                    break;
            }

            if ( !isNaN( packetData.attributes.win ) ) {
                this.winAmount = parseInt( packetData.attributes.win, 10 );
            }

            if ( Utilities.exists( packetData.attributes.items ) ) {
                this.items = String( packetData.attributes.items ).split( "," );
            }

            if ( Utilities.exists( packetData.attributes.maxPlayerPicksAllowed ) ) {
                this.maxPicksAllowed = parseInt( packetData.attributes.maxPlayerPicksAllowed, 10 );
            }

            if ( Utilities.exists( packetData.Picks ) && Utilities.exists( packetData.Picks.Pick ) ) {
                let pickData = packetData.Picks.Pick;
                if ( pickData.length === undefined ) {
                    pickData = [pickData];
                }

                this.picks = [];
                for ( let pickItem of pickData ) {
                    let pick = new ASFBonusPick();
                    pick.parse( config, pickItem );

                    if (
                        ( bonusConfig !== undefined ) &&
                        ( bonusConfig.picks !== undefined ) &&
                        ( pick.results !== undefined )
                    ) {
                        for ( let result of pick.results ) {
                            result.metaData = bonusConfig.picks[result.id];
                        }
                    }

                    this.picks.push( pick );
                }
            }

            if ( Utilities.exists( packetData.TokenManager ) ) {
                if ( packetData.TokenManager.length === undefined ) {
                    packetData.TokenManager = [packetData.TokenManager];
                }

                this.tokenManagers = [];
                for ( let tokenItem of packetData.TokenManager ) {
                    let tokenManager = new ASFTokenManager();
                    tokenManager.parse( tokenItem );
                    this.tokenManagers.push( tokenManager );
                }
            }

        }
    }
}