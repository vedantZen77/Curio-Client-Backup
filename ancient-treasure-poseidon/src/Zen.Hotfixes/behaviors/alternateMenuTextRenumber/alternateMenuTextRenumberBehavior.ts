module AfricanFire {

    /**
     * When added to a text-based component, it will decrease the number by 1
     * if the ALTERNATIVE_MENU_POSITION is TRUE.
     */
    export class AlternateMenuTextRenumberBehavior extends Zen.BaseBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: AlternateMenuTextRenumberBehaviorConfig ) {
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

            this.subscribe( Zen.ClientServiceMessage.GAME_READY, this.onGameReady.bind( this ) );
        }

        /**
         * Returns a clone of this object based on its original configuration.
         */
        public clone(): AlternateMenuTextRenumberBehavior {
            let obj: AlternateMenuTextRenumberBehavior = new AlternateMenuTextRenumberBehavior( this._config as AlternateMenuTextRenumberBehaviorConfig );
            return obj;
        }

        private onGameReady( msg: Zen.IMessage ): boolean {
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.ALTERNATIVE_MENU_POSITION ) ) {
                let comp = ( this.owner as Zen.BaseTextComponent );
                comp.text = String( Number( comp.text ) - 1 );
            }
            this.destroy();
            return true;
        }
    }
}