module Game {

    /**
     * Sets the parent text component with the value of a Feature Buy cost. 
     */
    export class FeatureBuyTextSetter extends Zen.AwardTextSetter {

        /**
         * Casted config.
         */
        protected _config: FeatureBuyTextSetterConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FeatureBuyTextSetterConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( Zen.Utilities.exists( this._config.messages ) && this._config.messages.length > 0 ) {
                this.subscribeAll( this._config.messages, this.trigger.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param message The user data which can be passed along with the trigger event.
         */
        public trigger( message: Zen.IMessage ): boolean {

            const betData = message.parcel ?? Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET );

            this.updateAward( betData );
            return true;
        }
    }
}