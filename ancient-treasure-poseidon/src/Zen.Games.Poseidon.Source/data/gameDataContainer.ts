/// <reference path="../enums/progressiveType.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/interfaces/IAnalyticsEventData.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/TitanClient/TitanDataModel.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/TitanClient/analytics/TitanAnalytics.ts" />

module Game {
  /**
   * The GameDataContainer is a data container which stores any values relevant to this game.
   */
  export class GameDataContainer extends Zen.Slots
    .BaseGameDataContainer<GameDataConfig> {
    /**
     * The name of the primary symbol matrix.
     */
    public static readonly SYMBOL_MATRIX_NAME: string = "symbolMatrix";

    /**
     * The name of the bonus symbol matrix which spins horizontally.
     */
    public static readonly BONUS_SYMBOL_MATRIX_NAME: string =
      "bonusSymbolMatrix";

    /**
     * The timings for the game.
     */
    public static timings: IGameTimings;

    /**
     * The names of the feature symbols.
     */
    public static readonly FEATURE_SYMBOL_NAMES: string[] = [
      "Scatter",
      "Scatter1",
      "Scatter2",
      "Scatter3",
      "Scatter4",
      "Scatter5",
    ];

    /**
     * Utility array that can be checked against to determine if the game is currently in base game.
     * This is based on if we would be in base game when finishing the round in the given game state.
     */
    public static readonly BASE_GAME_END_ROUND_STATES: GameStates[] = [
      GameStates.BASE_GAME,
      GameStates.BONUS_STARTED_BASE_GAME,
      GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
      GameStates.FREE_SPINS_STARTED,
    ];

    /**
     * Utility array that can be checked against to determine if the game is currently in free spins.
     * This is based on if we would be in free spins when starting the round in the given game state.
     */
    public static readonly FREE_SPINS_START_ROUND_STATES: GameStates[] = [
      GameStates.FREE_SPINS,
      GameStates.FREE_SPINS_STARTED,
      GameStates.BONUS_COMPLETE_FREE_SPINS,
    ];

    /**
     * Utility array that can be checked against to determine if the game is currently in a feature on load.
     */
    public static readonly IN_FEATURE_ON_LOAD_STATES: GameStates[] = [
      GameStates.FREE_SPINS_STARTED,
      GameStates.FREE_SPINS,
      GameStates.BONUS_STARTED_BASE_GAME,
      GameStates.BONUS_STARTED_FREE_SPINS,
      GameStates.BONUS_ACTIVE,
      GameStates.BONUS_ACTIVE_FREE_SPINS,
      GameStates.BONUS_COMPLETE_BASE_GAME,
      GameStates.BONUS_COMPLETE_FREE_SPINS,
      GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
    ];

    /**
     * List of Client IDs that do NOT allow special branding
     */
    // public static readonly DGC_CLIENT_ID_LIST: string[] = ["40301", "50301", "2"];

    private _startupBetValid: boolean;
    private _initialFreeGamesOffer: Zen.Slots.IFreeGameInfo;
    private _currentMultiplier: number = 1;
    private _currentFeature: GameFeature;
    private _selectedFeatureBuyOption: number;

    // Added these properties for Buy Feature Changes
    private _previousBetSize: number = 0;
    private _previousBalance: number = 0;
    private _betChangeFactor: number = 1;
    private _originalBet: number;
    private _hasBetInteraction: boolean;

    private _previousGameState: GameStates = GameStates.UNKNOWN;
    private _latestGameState: GameStates = GameStates.UNKNOWN;

    private isFeatureBuy0: boolean = false;
    private isFeatureBuy1: boolean = false;

    /** TRUE if the feature buy menu is currently active (open) */
    private _featureBuyMenuActive: boolean = false;

    /** TRUE if the feature buy confirmation menu is currently active (open) */
    private _featureBuyConfirmationActive: boolean = false;

    /** TRUE if forced turbo mode is currently active (spacebar held for turbo spin) */
    private _forcedTurboActive: boolean = false;

    
    /** TRUE when the free spins summary screen is active (from first summary message until outro) */
    private _freeSpinsSummaryActive: boolean = false;

    /**
     * Map of Module IDs to the type of progressive jackpot they represent
     * If Module ID is not in this collection, it's not a progressive jackpot
     */
    private _progressiveMap: Zen.Dictionary<Game.Progressive.Types>;

    /**
     * Creates a new GameDataContainer.
     */
    public constructor() {
      super();

      this._name = "PoseidonGameDataContainer";
      this.subscribe(
        Zen.Slots.FinancialMessage.VALIDATE_BET,
        this.onValidateBet.bind(this)
      );

      this.subscribe(
        Zen.Slots.Messages.GAME_START_ROUND,
        this.onGameStartRound.bind(this)
      );

      this.subscribeAll(
        [
          Zen.Slots.FinancialMessage.BET_INCREASE,
          Zen.Slots.FinancialMessage.BET_DECREASE,
          Zen.Slots.FinancialMessage.SET_MAX_BET,
          Zen.Slots.FinancialMessage.BET_CHANGED,
        ],
        this.onBetInteraction.bind(this)
      );

      this.subscribe(
        Zen.Slots.ClientMessage.REQUEST_CLIENT_ANALYTICS_DATA,
        this.onPopulateClientAnalytics.bind(this)
      );
    }

    /**
     * Gets a value from the game model.
     * @param propertyName Property name
     */
    public getValue<T>(propertyName: string, data?: any): T {
      if (!this._loaded) {
        if (!this.load()) {
          return undefined;
        }
      }

      let value: any;

      switch (propertyName) {
        case General.Data.WINS_INCLUDES_HIGH1:
          value = this.winSequenceIncludesHigh1Symbols();
          break;

        case General.Data.CURRENT_FEATURE:
          value = this._currentFeature;
          break;

        case General.Data.INITIAL_FREE_GAMES_OFFER:
          value = this._initialFreeGamesOffer;
          break;

        case General.Data.DATA_CONFIG:
          value = this._config;
          break;

        case General.Data.STARTUP_BET_VALID:
          value =
            this._startupBetValid !== false &&
            Zen.DataManager.getValue(Zen.Slots.BetData.IS_BET_VALID);
          break;

        case General.Data.CURRENT_MULTIPLIER:
          value = this._currentMultiplier;
          break;

        case General.Data.WIN_MULTIPLE:
          let betSize = Zen.DataManager.getValue<number>(
            Zen.Slots.BetData.BET_SIZE
          );
          const runningWin = Zen.DataManager.getValue<number>(
            Zen.Slots.WinPresentationData.RUNNING_WIN
          );
          value = runningWin / betSize;
          break;

        case General.Data.FORCED_TURBO_ACTIVE:
          value = this._forcedTurboActive;
          break;

         case General.Data.FREE_SPINS_SUMMARY_ACTIVE:
          value = this._freeSpinsSummaryActive;
          break;

        case General.Data.TOTAL_WIN_MULTIPLE:
          betSize = Zen.DataManager.getValue<number>(
            Zen.Slots.BetData.BET_SIZE
          );
          const runningTotalWin = Zen.DataManager.getValue<number>(
            Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN
          );
          value = runningTotalWin / betSize;
          break;

        // case General.Data.FEATURE_BUY_MULTIPLIER:
        //   Zen.assert(
        //     Zen.Utilities.exists(data) && !isNaN(data),
        //     `Purchase option index must be supplied as "data"`
        //   );
        //   // data = 0;
        //   value = GameUtilities.getFeatureBuyMultiplier(data);
        //   break;

        case General.Data.FEATURE0_BUY_MULTIPLIER:
          value = GameUtilities.getFeatureBuyMultiplier(0);
          break;
        
        case General.Data.FEATURE1_BUY_MULTIPLIER:
          value = GameUtilities.getFeatureBuyMultiplier(1);
          break;

        case General.Data.FEATURE2_BUY_MULTIPLIER:
          value = undefined;
          break;
        
        case General.Data.IS_FEATURE_BUY_ALLOWED:
          const buyEnabled = Zen.DataManager.getValue<boolean>(
            Zen.Slots.RegulatoryData.PURCHASE_OPTION,
            Zen.Slots.PurchaseOptions.BUY
          );
          const maxCost = Zen.DataManager.getValue<number>(
            Zen.Slots.PurchaseData.MAX_ALLOWED_PURCHASE_COST
          );
          // maxCost is allowed to be undefined, positive, or zero
          value = buyEnabled === true && (maxCost === undefined || maxCost >= 0);
          break;

        case General.Data.IS_FEATURE_BUY_MENU_OPENABLE:
            // CRITICAL: Block Feature Buy MENU from opening during Free Games
            // This keeps the button visible but prevents the menu from appearing
            const hasActiveFreeGamesOffer = Zen.Slots.FreeGamesUtilities.hasActiveOffer();
            value = !hasActiveFreeGamesOffer;
            break;  

        case General.Data.IS_FEATURE_BUY_SELECTION0_AVAILABLE:
          value = this.isFeatureBuyOptionAvailable(0);
          break;

        case General.Data.IS_FEATURE_BUY_SELECTION1_AVAILABLE:
          value = this.isFeatureBuyOptionAvailable(1);
          break;

        case General.Data.IS_FEATURE_BUY_SELECTION2_AVAILABLE:
          value = false;
          break;

        case General.Data.SELECTED_FEATURE_BUY_OPTION:
          value =
            this._selectedFeatureBuyOption !== undefined &&
            this._selectedFeatureBuyOption < 2
              ? this._selectedFeatureBuyOption
              : undefined;
          break;

        case General.Data.FEATURE_BUY_MENU_ACTIVE:
          value = this._featureBuyMenuActive;
          break;

        case General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE:
          value = this._featureBuyConfirmationActive;
          break;

        case Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE:
          value = this._featureBuyMenuActive;
          break;

        case General.Data.FEATURE_BUY_ALLOWED_ANTICIPATION_GROUPS:
          value = {}
          // value = this._config.allowedScatterAnticipationSymbolGroupsForFeatureBuy;
          break;

        case General.Data.ALLOW_MAXWAYS_BRANDING:
          /*
                    const clientId = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.CLIENT_ID );
                    value = ( GameDataContainer.DGC_CLIENT_ID_LIST.indexOf( clientId ) < 0 );
                    */
          value = true; // MaxWays branding is allowed in DGC markets
          break;

        case General.Data.IS_IN_FREESPINS: {
          const gameState: string = Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE
          );

          value =
            gameState !== GameStates.BASE_GAME &&
            gameState !== GameStates.FREE_SPINS_STARTED;
          break;
        }

        // case Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_OPTION:
        //   value = this.getAnalyticsFeatureBuyOption(true);
        //   break;
        // case Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_BET_INTERACTED:
        //   value = this.getAnalyticsFeatureBuyBetInteracted(true);
        //   break;
        // case Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_BET_CHANGED:
        //   value = this.getAnalyticsFeatureBuyBetChange(true);
        //   break;

        case General.Data.PROGRESSIVE_TYPE: {
          this.initializeProgressiveMap();
          const moduleID = Zen.DataManager.getValue<string>(
            Zen.Slots.CasinoAdapterData.MODULE_ID
          );
          value = this._progressiveMap[moduleID];
          break;
        }
        case General.Data.IS_PROGRESSIVE: {
          this.initializeProgressiveMap();
          const moduleID = Zen.DataManager.getValue<string>(
            Zen.Slots.CasinoAdapterData.MODULE_ID
          );
          value = this._progressiveMap[moduleID] !== undefined;
          break;
        }
        case General.Data.LANGUAGE_CODE: {
          value = Zen.LocalizationManager.languageCode;
          break;
        }

        case General.Data.VOICE_OVERS_ENABLED:
          if (
            Zen.DataManager.getValue<boolean>(
              Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_REQUIRED
            )
          ) {
            const lang = Zen.DataManager.getValue<string>(
              Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_LANGUAGE
            );
            value = this._config.voiceOverLanguages.indexOf(lang) >= 0;
          } else {
            value = true;
          }
          break;

        default:
          value = super.getValue(propertyName, data);
          break;
      }

      return value as T;
    }

    /**
     * Sets a value on the game model.
     * @param propertyName Property name
     * @param value Value to set
     * @param param Optional parameter
     */
    public setValue<T>(propertyName: string, value: T, param?: any): boolean {
      if (!this._loaded) {
        if (!this.load()) {
          return false;
        }
      }

      switch (propertyName) {
        case General.Data.CURRENT_FEATURE:
          this._currentFeature = value as unknown as GameFeature;
          break;

        case General.Data.INITIAL_FREE_GAMES_OFFER:
          this._initialFreeGamesOffer =
            value as unknown as Zen.Slots.IFreeGameInfo;
          break;

        case General.Data.STARTUP_BET_VALID:
          this._startupBetValid = Boolean(value);
          break;

        case General.Data.CURRENT_MULTIPLIER:
          this._currentMultiplier = Number(value);
          break;

        case General.Data.FORCED_TURBO_ACTIVE:
          this._forcedTurboActive = Boolean(value);
          return true;

        case General.Data.FREE_SPINS_SUMMARY_ACTIVE:
          this._freeSpinsSummaryActive = Boolean(value);
          return true;

        case Game.General.Data.SELECTED_FEATURE_BUY_OPTION:
          const numericValue = Number(value);
          if (isNaN(numericValue)) {
            this._selectedFeatureBuyOption = undefined;
          } else {
            this._selectedFeatureBuyOption = numericValue;
          }
          break;

        case General.Data.FEATURE_BUY_MENU_ACTIVE:
          this._featureBuyMenuActive = Boolean(value);
          return true;

        case General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE:
          this._featureBuyConfirmationActive = Boolean(value);
          return true;

        case Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE:
          this._featureBuyMenuActive = Boolean(value);
          return true;

        case General.Data.FORCED_TURBO_ACTIVE:
          this._forcedTurboActive = Boolean(value);
          return true;

        case General.Data.FREE_SPINS_SUMMARY_ACTIVE:
          this._freeSpinsSummaryActive = Boolean(value);
          return true;

        case General.Data.ALLOW_MAXWAYS_BRANDING:
        case General.Data.DATA_CONFIG:
        case General.Data.IS_PROGRESSIVE:
          throw new Error(
            `Attempting to set "${propertyName}", which is read-only!`,
          );

        case General.Data.WINS_INCLUDES_HIGH1:
          Zen.Diagnostics.error(
            `Attempting to set "${propertyName}", which is read-only!`,
          );
          break;
        default:
          super.setValue(propertyName, value, param);
      }

      return undefined;
    }

    /**
     * Called when Zen.Slots.GameData.json is loaded.
     * @param jsonConfiguration The JSON configration from Zen.Slots.GameData.json.
     */
    public onGameDataConfigLoaded(jsonConfiguration: any): void {
      this._config = new GameDataConfig();

      // Since there are no subsections of this configuration, the entire object is passed.
      this._config.populateFromJson(jsonConfiguration);
      GameDataContainer.timings = this._config.timings;

      // messages
      Zen.MessagePublisher.subscribe(
        Zen.Slots.AutoPlayMessage.START,
        this.onAutoPlayStart.bind(this)
      );
    }

    /**
     * Handles Zen.Slots.GameData.RESPONSE_RECEIVED. Must call super first.
     * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
     */
    protected onServerReceivedResponse(message: Zen.IMessage): boolean {
      super.onServerReceivedResponse(message);

      let request = message.parcel as Zen.PacketRequestParcel;

      // If the request type is progressive, avoid further processing
      if (request.requestType === Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO) {
        return true;
      }

      if (request.requestType === Zen.Slots.Messages.REQUEST_REFRESH) {
        // restore the selected featureBuy index
        this.restoreSelectedFeatureBuyIndex();

        Zen.Message.postPriority(
          Zen.Slots.FinancialMessage.SET_CONSOLE_CREDITS_TEXT,
          { text: Zen.DataManager.getValue(Zen.Slots.FinancialData.BALANCE) }
        );
        Zen.Message.post(Zen.ClientServiceMessage.REFRESH_COMPLETE);
      } else {
        // Shift the old state into the previous state
        this._previousGameState = this._latestGameState;

        // Reset the advancement switch for transition presentation now that there
        // is a new game state which may have its own transition
        // this._hasTransitioned = false;
      }

      // Update the latest state as parsed from the received response
      this._latestGameState = Zen.DataManager.getValue<GameStates>(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      // this.updateBetChangeFactor();

      return true;
    }

    /**
     * Determines if any win sequence included a High1 Symbol
     */
    protected winSequenceIncludesHigh1Symbols(): boolean {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      if (spinResult?.cascades) {
        for (let cascade of spinResult.cascades) {
          if (cascade?.winSequences?.sequences) {
            for (let sequence of cascade.winSequences.sequences) {
              if (Zen.ArrayUtilities.contains(sequence?.symbols, "High1")) {
                return true;
              }
            }
          }
        }
      }
      return false;
    }

    /**
     * Handler for an on validate bet message.
     * @param msg The message received.
     */
    private onValidateBet(message: Zen.IMessage): boolean {
      if (this._startupBetValid === undefined) {
        this._startupBetValid = Zen.DataManager.getValue<boolean>(
          Zen.Slots.BetData.IS_BET_VALID
        );
        if (!this._startupBetValid) {
          Zen.Message.post(WinPresentation.Operations.DO_CLEAR_PRESENTATION);
        }
        this.unsubscribe(Zen.Slots.FinancialMessage.VALIDATE_BET);
      }
      return true;
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private isFeatureBuyOptionAvailable(purchaseIndex: number): boolean {
      if (purchaseIndex === undefined || purchaseIndex === null || purchaseIndex >= 2) {
        return false;
      }
      const purchaseCost = GameUtilities.getFeatureBuyCost(purchaseIndex);
      if (!Zen.Utilities.exists(purchaseCost)) {
        return false;
      }
      const balance = Zen.DataManager.getValue<number>(
        Zen.Slots.FinancialData.BALANCE
      );

      return balance >= purchaseCost;
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private getAnalyticsFeatureBuyOption(
      bypassPreSpinConditionCheck?: boolean
    ): string {
      // console.log("[Debug] getAnalyticsFeatureBuyOption called, inject #1");
      if (
        !bypassPreSpinConditionCheck &&
        !this.passesPreSpinAnalyticsConditionCheck()
      ) {
        return undefined;
      }

      // Send through the course of the freeSpin session
      const gameState = Zen.DataManager.getValue<GameStates>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      if (
        gameState === GameStates.FREE_SPINS_STARTED
        // || gameState === GameStates.GOLD_BLITZ_STARTED
      ) {
        const featureBuyAllowed = Zen.DataManager.getValue<boolean>(
          General.Data.IS_FEATURE_BUY_ALLOWED
        );
        // const featureBuyOption = Zen.DataManager.getValue<number>(
        //   General.Data.SELECTED_FEATURE_BUY_OPTION
        // );
        let featureBuyOption = -1;

        if (this.isFeatureBuy0) featureBuyOption = 0;
        if (this.isFeatureBuy1) featureBuyOption = 1;

        switch (featureBuyOption) {
          case 0:
            return "FreeSpinsStandard";
          case 1:
            return "FreeSpinsEnhanced";
          default:
            // Sanity check; this should never happen
            return `Unknown${featureBuyOption}`;
        }
      } else {
        return undefined;
      }
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private getAnalyticsFeatureBuyBetInteracted(
      bypassPreSpinConditionCheck?: boolean
    ): boolean {
      // console.log("[Debug] getAnalyticsFeatureBuyBetInteracted called, inject #2");
      if (
        !Zen.DataManager.getValue<boolean>(General.Data.IS_FEATURE_BUY_ALLOWED)
      ) {
        return undefined;
      }

      if (
        this.getAnalyticsFeatureBuyOption(bypassPreSpinConditionCheck) ===
        undefined
      ) {
        return undefined;
      }

      if (
        !bypassPreSpinConditionCheck &&
        !this.passesPreSpinAnalyticsConditionCheck()
      ) {
        return undefined;
      }

      // NOTE: There's currently no acceptable way to correctly track this field for refresh cases, since refreshing would
      // wipe the bet history. Refresh always sets _hasBetInteraction to true in QuantumSlotHandler::processResponse when
      // bet info is recovered.
      return this._hasBetInteraction;
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private getAnalyticsFeatureBuyBetChange(
      bypassPreSpinConditionCheck?: boolean
    ): string {
      // console.log("[Debug] getAnalyticsFeatureBuyBetChange called, inject #3");
      if (
        !Zen.DataManager.getValue<boolean>(General.Data.IS_FEATURE_BUY_ALLOWED)
      ) {
        return undefined;
      }

      if (
        this.getAnalyticsFeatureBuyOption(bypassPreSpinConditionCheck) ===
        undefined
      ) {
        return undefined;
      }

      if (
        !bypassPreSpinConditionCheck &&
        !this.passesPreSpinAnalyticsConditionCheck()
      ) {
        return undefined;
      }

      // NOTE: Same issue as featureBuyBetInteraction.
      // There's currently no acceptable way to correctly track featureBuyBetChange for refresh cases, since refreshing
      // would wipe the bet history. Refresh always sets _hasBetInteraction to true in QuantumSlotHandler::processResponse
      // when bet info is recovered.
      if (!this._hasBetInteraction) {
        return "same";
      }

      const currentBet = Zen.DataManager.getValue<number>(
        Zen.Slots.BetData.BET_SIZE
      );
      if (this._originalBet === undefined || this._originalBet === currentBet) {
        return "same";
      }

      return this._originalBet < currentBet ? "increased" : "decreased";
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private restoreSelectedFeatureBuyIndex() {
      // TODO: Ideally we would not need to do this by action name and this would be generalized in the service.
      // However there is no good way to map the bet to a purchase index in the service adapter.
      // More information would need to be fed to the the adapter from the config or service. This still could be explored more.

      // The current bet should have the proper action verb on it.
      const bet = Zen.DataManager.getValue<Zen.Slots.IBetData>(
        Zen.Slots.BetData.CURRENT_BET
      );
      const betActionVerb = bet?.actionVerb;

      if (!Zen.Utilities.exists(betActionVerb)) {
        return;
      }

      const betActionVerbIndex =
        this._config.purchaseFeatureActionsByIndex.indexOf(betActionVerb);
      if (betActionVerbIndex >= 0) {
        this._selectedFeatureBuyOption = betActionVerbIndex;
        return;
      }
    }

    /**
     * Handler for an on bet interaction message.
     */
    private onBetInteraction(msg: Zen.IMessage): boolean {
      if (this._originalBet === undefined) {
        this._originalBet = Zen.DataManager.getValue<number>(
          Zen.Slots.BetData.BET_SIZE
        );
      }
      this._hasBetInteraction = true;
      return true;
    }

    /**
     * Sends a static Feature Buy analytics event using the current spin context.
     * @param info The spin information object (should contain spinMethod, isStopPressed, isQuickSpin).
     */
    private sendStaticFeatureBuyAnalytics(info: { spinMethod?: number; isStopPressed?: boolean; isQuickSpin?: boolean; spinSpeed?: Zen.Slots.SpinSpeed }): void {
      // console.log("[Debug] sendStaticFeatureBuyAnalytics called");
        // Build local context for analytics
        let localContext: any = {};
        localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_METHOD] = (info.spinMethod || Zen.CasinoSystemAdapter.TitanSpinMethod.METHOD_TAP);

        if (info.isStopPressed) {
            localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] = Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_SPINSTOP;
        } else {
            const spinSpeed = (
                info.spinSpeed !== undefined ?
                    info.spinSpeed :
                    ( info.isQuickSpin ? Zen.Slots.SpinSpeed.QUICK : Zen.Slots.SpinSpeed.NORMAL )
            );

            switch ( spinSpeed ) {
                case Zen.Slots.SpinSpeed.TURBO:
                    localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] = Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_TURBO;
                    break;
                case Zen.Slots.SpinSpeed.QUICK:
                    localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] = Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_QUICKSPIN;
                    break;
                default:
                    localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] = Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_NORMAL;
                    break;
            }
        }

        // Prepare analytics event data
        const analyticsEventData: Zen.CasinoSystemAdapter.IAnalyticsEventData = {
            id: 5000,
            local: localContext,
            name: ""
        };

        // Get the existing TitanClient instance
        const titanClient = Zen.DataManager.getValue<Zen.CasinoSystemAdapter.TitanClient>("CasinoAdapter");
        if (!titanClient) {
            Zen.Diagnostics && Zen.Diagnostics.error && Zen.Diagnostics.error("TitanClient not found in DataManager.");
            return;
        }

        // Get spin start time
        const spinStartTime = titanClient.getSpinStartTime ? titanClient.getSpinStartTime() : undefined;
        if (typeof spinStartTime !== "number") {
            Zen.Diagnostics && Zen.Diagnostics.error && Zen.Diagnostics.error("Spin start time not available.");
            return;
        }

        // Calculate duration
        const duration: number = (Date.now() - spinStartTime);

        // Get the model and send the analytics event
        const model = titanClient.getModel ? titanClient.getModel() : undefined;
        if (!model || !model.gameApi || !model.gameApi.analytics || !model.gameApi.analytics.timing) {
            Zen.Diagnostics && Zen.Diagnostics.error && Zen.Diagnostics.error("Analytics timing function not available.");
            return;
        }

        model.gameApi.analytics.timing(analyticsEventData, duration);
    }

    /**
     * Handler for an on populate client analytics message.
     */
    private onPopulateClientAnalytics(msg: Zen.IMessage) {
      let data = msg.parcel as Zen.Dictionary<any>;

      // helper function to inject the analytics data for the given key, but only if the value is not undefined
      const injectData = (key: string, value: any) => {
        if (value !== undefined) {
          data[key] = value;
        }
      };

      // This happens after the packet is received, so game state has changed. Ensure the first spin of a feature was just played.
      // if ( gameState === GameStates.GOLD_BLITZ || gameState === GameStates.FREE_SPINS ) {
      // const fsAwarded = Zen.DataManager.getValue<number>(
      //   Zen.Slots.SlotData.FREE_SPINS_AWARDED
      // );
      // const fsRemaining = Zen.DataManager.getValue<number>(
      //   Zen.Slots.SlotData.FREE_SPINS_REMAINING
      // );
      // const fsPlayed = fsAwarded - fsRemaining;
      // console.log(`[Debug] Free Spins Awarded: ${fsAwarded}, Remaining: ${fsRemaining}, Played: ${fsPlayed}`);

      // console.log("[Debug] Before Injecting Feature Buy Analytics Data");

      Zen.MessagePublisher.subscribe("Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED",
      (m) => { 
        this.isFeatureBuy0 = true;
      });

      Zen.MessagePublisher.subscribe("Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED",
      (m) => { 
        this.isFeatureBuy1 = true;
      });

      if (this.isFeatureBuy0 || this.isFeatureBuy1 ) {

        // this.sendStaticFeatureBuyAnalytics({});
        Zen.Message.postPriority( Zen.ClientServiceMessage.FEATURE_BUY_TRIGGERED );
        // console.log("[Debug] Feature Buy Triggered posted!" )

      //   console.log("[Debug] After Injecting Feature Buy Analytics Data");
        // console.log(`[Debug] isFeatureBuy0: ${this.isFeatureBuy0}, isFeatureBuy1: ${this.isFeatureBuy1}`);
        injectData("FeatureBuyChoice", this.getAnalyticsFeatureBuyOption(true));
        injectData(
          "FeatureBuyBetInteraction",
          this.getAnalyticsFeatureBuyBetInteracted(true)
        );
        injectData(
          "FeatureBuyBetChange",
          this.getAnalyticsFeatureBuyBetChange(true)
        );
      }

      // injectData("GameMode", this.getAnalyticsPostSpinGameMode());
      // injectData("WinRatio", this.getAnalyticsWinRatio());
      // injectData("ExperimentVariant", this.getAnalyticsExperimentVariant());
      // injectData("TransactionComplete", this.getAnalyticsTransactionComplete());
      // injectData("BetChangeFactor", this._betChangeFactor);
      // injectData("BetSettingsRatio", this.getAnalyticsBetSettingsRatio());
      // injectData("TransactionWinRatio", this.getAnalyticsTransactionWinRatio());
      // injectData("BalanceToBetRatio", this.getAnalyticsBalanceToBetRatio());

      const gameState = Zen.DataManager.getValue<GameStates>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      switch (gameState) {
        case GameStates.BASE_GAME:
        case GameStates.FREE_SPINS_COMPLETE:
        // case GameStates.GOLD_BLITZ_COMPLETE:
          this._hasBetInteraction = false;
          break;
      }
    }

    /**
     * Checks if the pre-spin conditions are met to log the feature buy option for analytics.
     */
    private passesPreSpinAnalyticsConditionCheck(): boolean {
      if (
        this._latestGameState !== GameStates.FREE_SPINS_STARTED
        // && this._latestGameState !== GameStates.GOLD_BLITZ_STARTED
      ) {
        return false;
      }

      // const fsAwarded = Zen.DataManager.getValue<number>(
      //   Zen.Slots.SlotData.FREE_SPINS_AWARDED
      // );
      // const fsRemaining = Zen.DataManager.getValue<number>(
      //   Zen.Slots.SlotData.FREE_SPINS_REMAINING
      // );
      // const fsPlayed = fsAwarded - fsRemaining;

      // return fsPlayed === 0;

      if (this.isFeatureBuy0 || this.isFeatureBuy1 ) {
        return true;
      }

      return false;
    }

    /**
     * Handler for an on autoplay start message.
     * @param msg The message received.
     */
    private onAutoPlayStart(message: Zen.IMessage): boolean {
      // TODO: this should be configurable.
      Zen.Message.postPriority("SpinButton:PrimedToSpin");
      return true;
    }

    private initializeProgressiveMap(): void {
      if (this._progressiveMap === undefined) {
        this._progressiveMap = Zen.Engine.getConfigSetting("progressiveMap");
      }
    }

    private onGameStartRound(msg: Zen.IMessage): boolean {
      let startQueue = new Zen.ActionQueue("GameStartRound");

      // Notify free games that it is no longer in refresh state.
      Zen.DataManager.setValue<boolean>(
        Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_REFRESH,
        false
      );

      // Check for win presentation, and interrupt as needed.
      startQueue.add(new InterruptWinPresentationAction());

      // If count up is somehow active, wait for it...
      startQueue.add(new AwaitCountUpCompletionActionBuilder());

      startQueue.add(
        new Zen.MessagePostAction(
          Zen.Slots.Messages.START_ROUND_REQUEST,
          msg.parcel
        )
      );

      startQueue.execute();

      return true;
    }
  }

  Zen.DataManager.registerContainer(new GameDataContainer());
}
