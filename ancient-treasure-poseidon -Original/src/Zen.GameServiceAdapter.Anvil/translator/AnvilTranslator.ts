/// <reference path="providers/AnvilBonusGameProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Translation class for Anvil packet information
     */
    export class AnvilTranslator extends ASFTranslator {

        /**
         * Create new instance of ASFTranslator
         */
        public constructor( integrationType: string, config: AnvilConfiguration ) {
            super( "AnvilTranslator", integrationType, config );

            if ( config.isCascadingReels ) {
                if ( config.featureInfo.megawaysInfo !== undefined ) {
                    Zen.DataManager.registerProvider( new AnvilMegawaysCascadeProvider( config ) );
                } else {
                    Zen.DataManager.registerProvider( new AnvilCascadeProvider( config ) );
                }
            } else {
                Zen.DataManager.registerProvider( new AnvilSpinningReelProvider( config ) );
            }

            if ( Boolean( config.featureInfo.hasBonusGame ) ) {
                Zen.DataManager.registerProvider( new AnvilBonusGameProvider( config ) );
            }

            if ( config.featureInfo.reelBetMode !== undefined ) {
                Zen.DataManager.registerProvider( new AnvilRespinProvider( config ) );
            }

            if ( Boolean( config.featureInfo.hasProgressive ) ) {
                Zen.DataManager.registerProvider( new AnvilProgressiveProvider( config ) );
            }
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            let currentBet = ASFClient.getBetSettings( this._currentOfferId );

            switch ( propertyName ) {
                case Zen.Slots.SlotData.FREE_SPINS_ADDED:
                    const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
                    value = slotData.freeSpinsAdded;
                    break;
                case Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION:
                    value = this.getPurchaseOptions();
                    break;
                case Zen.Slots.BetData.CURRENT_PURCHASE_OPTION_INDEX:
                    value = ( ( currentBet !== undefined ) ? currentBet.purchaseOptionIndex : 0 );
                    break;
                case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
                case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
                    value = this.getFreeSpinsInfo<T>( propertyName, param as string );
                    break;
                default:
                    value = super.getValue( propertyName, param );
            }

            return ( value as T );
        }

        /**
         * Set a value in the consumer
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @returns TRUE if the value was actually set
         */
        public setValue<T extends any>( propertyName: string, value: T, param?: any ): boolean {
            let currentBet: ASFBet = ASFClient.getBetSettings( this._currentOfferId );
            if ( !currentBet ) {
                currentBet = new ASFBet();
            }

            switch ( propertyName ) {
                case Zen.Slots.BetData.CURRENT_PURCHASE_OPTION_INDEX:
                    return this.doPurchaseOptionChange( currentBet, value as unknown as number );
                default:
                    return super.setValue<T>( propertyName, value );
            }
        }

        /**
         * Returns Free Spins info  
         * @param propertyName 
         * @param state state to return Free Spins info from 
         * @returns Free Spins specific data 
         */
        protected getFreeSpinsInfo<T>( propertyName: string, state?: string ): T {
            let value: any;
            let slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );

            if ( ( slotData !== undefined ) && ( slotData.slotState !== ASFSlotState.NORMAL_SPINMODE ) ) {
                const stageName = Zen.Utilities.exists( state ) && state in slotData.stages ? state : slotData.currentStage;
                const stage: Zen.GameServiceAdapter.AnvilSlotStage = slotData.stages[stageName];

                switch ( propertyName ) {
                    case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
                        value = stage.freeSpinsAwarded;
                        break;
                    case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
                        value = stage.freeSpinsRemaining;
                        break;
                }
            }

            return ( value as T );
        }

        /**
         * Get a token ID value.
         * In Anvil, this is a scalar value
         */
        protected getToken( id: string ): any {
            const tokenCollection = ASFClient.getContainer<AnvilTokenCollection>( ASFCollection.TOKEN_MANAGER );
            if ( tokenCollection !== undefined ) {
                let token = tokenCollection.get( AnvilTokenType.DEFAULT, id );
                if ( token === undefined ) {
                    token = tokenCollection.get( AnvilTokenType.IN_GAME_PROGRESS, id );
                }

                if ( token !== undefined ) {
                    return token.value;
                }
            }
            return undefined;
        }

        /**
         * Gets the purchase options collection
         */
        protected getPurchaseOptions(): Zen.Slots.IPurchaseOptionCollection {
            const purchaseOptions = ASFClient.getContainer<AnvilPurchaseObjectCollection>( ASFCollection.PURCHASE_OPTIONS );
            return purchaseOptions;
        }

        private doPurchaseOptionChange( currentBet: ASFBet, purchaseOptionIndex: number ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( "AnvilTranslator.doPurchaseOptionChange: Trying to change purchase options with active FreeGames" );
            }

            if ( !this._config.featureInfo.hasPurchaseOptions ) {
                throw new Error( "AnvilTranslator.doPurchaseOptionChange: Game does not support purchase options" );
            }

            if ( ( currentBet !== undefined ) && currentBet.purchaseOptionIndex !== purchaseOptionIndex ) {
                currentBet.purchaseOptionIndex = purchaseOptionIndex;
                this.updateBet( currentBet );
                Message.postPriority( Zen.Slots.FinancialMessage.SELECTED_PURCHASE_OPTION_CHANGED, currentBet );

                return true;
            }

            return false;
        }
    }
}