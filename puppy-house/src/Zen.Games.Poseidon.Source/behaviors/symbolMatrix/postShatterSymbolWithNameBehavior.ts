module Game {

    /**
     * Posts a Message if the given symbol name is one of the symbols shattering
     */
    export class PostShatterSymbolWithNameBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Casted config
         */
        protected _config: PostShatterSymbolWithNameBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PostShatterSymbolWithNameBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            const currentGameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const disabledStates = this._config.disableInGameStates || [];
            if ( currentGameState && disabledStates.indexOf( currentGameState ) >= 0 ) {
                return;
            }

            const eventData = userData as Zen.Slots.SymbolMatrixPhaseEventData;

            for ( let cell of eventData.affectedCells ) {
                const symbolName: string = cell.getSymbol()?.symbolName;
                if ( symbolName === this._config.triggerSymbol ) {
                    Zen.Message.postPackages( this._config.onTriggeredMessages );
                    return;
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new PostShatterSymbolWithNameBehavior( this._config as PostShatterSymbolWithNameBehaviorConfig );
        }
    }
}