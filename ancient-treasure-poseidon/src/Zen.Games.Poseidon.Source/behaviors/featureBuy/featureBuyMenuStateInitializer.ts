module Game {

    export class FeatureBuyMenuStateInitializerConfig extends Zen.BaseBehaviorConfig {
    }

    /**
     * Initializes and maintains Feature Buy menu/confirmation state flags so keyboard conditions work.
     */
    export class FeatureBuyMenuStateInitializer extends Zen.BaseBehavior {

        public constructor( config: FeatureBuyMenuStateInitializerConfig ) {
            super( config );
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this.setMenuState( false, false );

            this.subscribe( Zen.ClientServiceMessage.GAME_READY, this.onGameReady.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU", this.onMenuOpened.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN", this.onConfirmationShown.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_CONFIRMATION_BUTTON_PRESSED", this.onConfirmationCancelled.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU", this.onMenuClosed.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED", this.onMenuClosed.bind( this ) );
        }

        public destroy(): void {
            this.setMenuState( false, false );
            super.destroy();
        }

        private onGameReady(): boolean {
            this.setMenuState( false, false );
            return true;
        }

        private onMenuOpened(): boolean {
            this.setMenuState( true, false );
            return true;
        }

        private onConfirmationShown(): boolean {
            this.setMenuState( true, true );
            return true;
        }

        private onConfirmationCancelled(): boolean {
            this.setMenuState( true, false );
            return true;
        }

        private onMenuClosed( message?: Zen.IMessage ): boolean {
            const confirmationActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE ) === true;
            const messageCode = message?.code;

            // Keep flags while transitioning from selection menu to confirmation dialog.
            if (
                messageCode === "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED" &&
                confirmationActive
            ) {
                return true;
            }

            this.setMenuState( false, false );
            return true;
        }

        private setMenuState( menuActive: boolean, confirmationActive: boolean ): void {
            Zen.DataManager.setValue( Game.General.Data.FEATURE_BUY_MENU_ACTIVE, menuActive );
            Zen.DataManager.setValue( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE, menuActive );
            Zen.DataManager.setValue( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE, confirmationActive );
        }

        public clone(): Zen.IBehavior {
            return new FeatureBuyMenuStateInitializer( this._config as FeatureBuyMenuStateInitializerConfig );
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( FeatureBuyMenuStateInitializerConfig, FeatureBuyMenuStateInitializer, "featureBuyMenuStateInitializer" )
    );
}


