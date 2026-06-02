module Game {

    export class FeatureBuyMenuStateInitializerConfig extends Zen.BaseBehaviorConfig {
    }

    /**
     * Centralizes DataManager flags that track the Feature Buy menu and confirmation states.
     * Ensures the values exist as soon as the prefab loads and stay in sync with menu lifecycle messages.
     */
    export class FeatureBuyMenuStateInitializer extends Zen.BaseBehavior {
      public constructor(config: FeatureBuyMenuStateInitializerConfig) {
        super(config);
      }

      public initialize(
        owner: Zen.IGameEntity,
        components: Zen.ComponentDictionary,
        behaviors: Zen.BehaviorDictionary,
        other?: any
      ): void {
        super.initialize(owner, components, behaviors, other);

        // console.log("[FeatureBuyMenuStateInitializer] initialize() called");

        // Check values before initializing
        // const beforeInit1 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_MENU_ACTIVE );
        // const beforeInit2 = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
        // const beforeInit3 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
        // console.log("[FeatureBuyMenuStateInitializer] Before - FEATURE_BUY_MENU_ACTIVE=", beforeInit1, "Client.FeatureBuyMenuActive=", beforeInit2, "FEATURE_BUY_CONFIRMATION_ACTIVE=", beforeInit3);

        this.setMenuState(false, false);

        this.subscribe(
          Zen.ClientServiceMessage.GAME_READY,
          this.onGameReady.bind(this)
        );
        this.subscribe(
          "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU",
          this.onMenuOpened.bind(this)
        );
        this.subscribe(
          "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN",
          this.onConfirmationShown.bind(this)
        );
        this.subscribe(
          "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_CONFIRMATION_BUTTON_PRESSED",
          this.onConfirmationCancelled.bind(this)
        );
        this.subscribe(
          "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU",
          this.onMenuClosed.bind(this)
        );
        this.subscribe(
          "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED",
          this.onMenuClosed.bind(this)
        );

        // Check values after initializing
        // const afterInit1 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_MENU_ACTIVE );
        // const afterInit2 = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
        // const afterInit3 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
        // console.log("[FeatureBuyMenuStateInitializer] After initialize - FEATURE_BUY_MENU_ACTIVE=", afterInit1, "Client.FeatureBuyMenuActive=", afterInit2, "FEATURE_BUY_CONFIRMATION_ACTIVE=", afterInit3);
      }

      public destroy(): void {
        this.setMenuState(false, false);
        super.destroy();
      }

      private onGameReady(): boolean {
        // console.log("[FeatureBuyMenuStateInitializer] onGameReady() called");
        this.setMenuState(false, false);
        return true;
      }

      private onMenuOpened(): boolean {
        // console.log("[FeatureBuyMenuStateInitializer] onMenuOpened() called");
        this.setMenuState(true, false);
        return true;
      }

      private onConfirmationShown(): boolean {
        // console.log("[FeatureBuyMenuStateInitializer] onConfirmationShown() called");
        this.setMenuState(true, true);
        return true;
      }

      private onConfirmationCancelled(): boolean {
        // console.log("[FeatureBuyMenuStateInitializer] onConfirmationCancelled() called");
        this.setMenuState(true, false);
        return true;
      }

      private onMenuClosed(message?: Zen.IMessage): boolean {
        // console.log("[FeatureBuyMenuStateInitializer] onMenuClosed() called");
        const confirmationActive =
          Zen.DataManager.getValue<boolean>(
            Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE
          ) === true;
        const messageCode = message?.code;

        // When shifting from the selection menu to the confirmation dialog we receive
        // ON_FEATURE_BUY_MENU_CLOSED; keep the menu/confirmation flags set so keyboard
        // navigation (Enter) continues to work inside confirmation.
        if (
          messageCode ===
            "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED" &&
          confirmationActive
        ) {
          return true;
        }

        this.setMenuState(false, false);
        return true;
      }

      private setMenuState(
        menuActive: boolean,
        confirmationActive: boolean
      ): void {
        // console.log("[FeatureBuyMenuStateInitializer] setMenuState called - menuActive:", menuActive, "confirmationActive:", confirmationActive);

        // Get current values before setting
        const before1 = Zen.DataManager.getValue<boolean>(
          Game.General.Data.FEATURE_BUY_MENU_ACTIVE
        );
        const before2 = Zen.DataManager.getValue<boolean>(
          Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE
        );
        const before3 = Zen.DataManager.getValue<boolean>(
          Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE
        );
        // console.log("[FeatureBuyMenuStateInitializer] Before setting - FEATURE_BUY_MENU_ACTIVE=", before1, "Client.FeatureBuyMenuActive=", before2, "FEATURE_BUY_CONFIRMATION_ACTIVE=", before3);

        Zen.DataManager.setValue(
          Game.General.Data.FEATURE_BUY_MENU_ACTIVE,
          menuActive
        );
        Zen.DataManager.setValue(
          Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE,
          menuActive
        );
        Zen.DataManager.setValue(
          Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE,
          confirmationActive
        );

        // Verify the values were set
        // const after1 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_MENU_ACTIVE );
        // const after2 = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
        // const after3 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
        // console.log("[FeatureBuyMenuStateInitializer] After setting - FEATURE_BUY_MENU_ACTIVE=", after1, "Client.FeatureBuyMenuActive=", after2, "FEATURE_BUY_CONFIRMATION_ACTIVE=", after3);
      }

      public clone(): Zen.IBehavior {
        return new FeatureBuyMenuStateInitializer(
          this._config as FeatureBuyMenuStateInitializerConfig
        );
      }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( FeatureBuyMenuStateInitializerConfig, FeatureBuyMenuStateInitializer, "featureBuyMenuStateInitializer" )
    );
}


