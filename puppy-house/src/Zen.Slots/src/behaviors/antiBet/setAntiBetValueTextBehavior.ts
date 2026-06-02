module Zen.Console {

    /**
     * Sets the AntiBet value label by reading current bet data directly.
     * Runs once on init to avoid missing early messages.
     */
    export class SetAntiBetValueTextBehavior extends TriggerOnMessageBehavior {

        public constructor( config: TriggerOnMessageBehaviorConfig ) {
            super( config );
        }

        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );
            this.trigger( {} );
        }

        public trigger( userData: any ): void {
            const MULTIPLIER = 5;

            const bet: Zen.Slots.IBetData = Zen.DataManager.getValue( Zen.Slots.BetData.CURRENT_BET );
            let betSize = bet?.betSize;

            if ( !Utilities.exists( betSize ) ) {
                betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            }

            if ( !Utilities.exists( betSize ) ) {
                const betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
                if ( Array.isArray( betValues ) && betValues.length > 0 ) {
                    betSize = betValues[0].betSize;
                }
            }

            if ( !Utilities.exists( betSize ) ) {
                return;
            }

            const isAntiOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;
            const currency = betSize / 100;
            const baseCurrency = isAntiOn ? ( currency / MULTIPLIER ) : currency;
            const displayValue = baseCurrency * MULTIPLIER;
            const text = Zen.CurrencyManager.formatCurrency( displayValue * 100, false );

            const label = this.owner as UILabel;
            if ( label && ( label as any ).text !== undefined ) {
                label.text = text;
            }
        }

        public clone(): IBehavior {
            return new SetAntiBetValueTextBehavior( this._config as TriggerOnMessageBehaviorConfig );
        }
    }
}

