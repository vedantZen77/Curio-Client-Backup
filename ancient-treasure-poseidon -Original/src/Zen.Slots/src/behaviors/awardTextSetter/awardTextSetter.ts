module Zen {
    /**
     * Calculates and sets the parent text component with the value of an award on bet change.
     */
    export class AwardTextSetter extends BaseBehavior {

        /**
         * Casted config.
         */
        protected _config: AwardTextSetterConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: AwardTextSetterConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( owner instanceof BaseTextComponent ) ) {
                throw new Error( "AwardTextSetter must be attached to a BaseTextComponent or a Component derived from BaseTextComponent" );
            }

            this.subscribe( Zen.Slots.FinancialMessage.BET_CHANGED, this.trigger.bind( this ) );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();
            this.updateAward( Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param message The user data which can be passed along with the trigger event.
         */
        public trigger( message: IMessage ): boolean {
            this.updateAward( message.parcel );
            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): AwardTextSetter {
            return new AwardTextSetter( this._config as AwardTextSetterConfig );
        }

        /**
         * Calculates and sets the award string in the parent text component.
         * @param betData Information about the new bet.
         */
        protected updateAward( betData: Zen.Slots.IBetData ): void {
            const textComponent: BaseTextComponent = this.owner as BaseTextComponent;

            let value: number = betData.betSize * this._config.multiplier.getValue();
            let text: string = Zen.CurrencyManager.formatCurrency( value, false );

            textComponent.text = text;
        }
    }
}