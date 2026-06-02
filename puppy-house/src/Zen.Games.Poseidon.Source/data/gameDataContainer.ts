/// <reference path="../enums/progressiveType.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/interfaces/IAnalyticsEventData.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/TitanClient/TitanDataModel.ts" />
/// <reference path="../../Zen.CasinoSystemAdapter.TitanClient/TitanClient/analytics/TitanAnalytics.ts" />
/// <reference path="../utils/levelMeterUtils.ts" />
/// <reference path="../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />
/// <reference path="../../Zen.Slots/src/dataTypes/packets/bonusGame/freeSpinsChoiceRequest.ts" />

module Game {
  /**
   * Data keys and constants for the Free Spins Option Menu overlay.
   */
  export module FreeSpinsOptionMenu {
    export module Data {
      export const ACTIVE: string = "Game.FreeSpinsOptionMenu.Data.ACTIVE";
      export const SELECTED_PICK_INDEX: string =
        "Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX";
    }
  }

  Zen.LocalStorageManager.registerPropertyDefinition(
    Game.FreeSpinsOptionMenu.Data.ACTIVE,
    "FsOptionMenuActive",
    Zen.LocalStorageType.BOOLEAN,
    false
  );

  /**
   * Data keys and constants for Ultimate Maxways animation.
   */
  export module UltimateMaxways {
    export module Data {
      export const ANIMATION_PLAYING: string = "Game.Maxways.UltimateMaxwaysPlaying";
      export const ANIMATION_PLAYED_THIS_ROUND: string = "Game.Maxways.UltimateMaxwaysPlayedThisRound";
    }
  }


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

    // public static readonly BONUS_SYMBOL_MATRIX_NAME: string =null;

    /**
     * The timings for the game.
     */
    public static timings: IGameTimings;

    /**
     * The names of the feature symbols.
     */
    public static readonly FEATURE_SYMBOL_NAMES: string[] = [
      "Scatter",
      "SuperScatter",
      "Scatter1",
      "Scatter2",
      "Scatter3",
      "Scatter4",
      "Scatter5",
    ];

    /**
     * Symbol names that should always render on top (e.g. Wild so WILD text stays visible).
     */
    public static readonly ALWAYS_ON_TOP_SYMBOL_NAMES: string[] = [
      "Wild",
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
      GameStates.FREE_SPINS_CHOICE_STARTED,
      GameStates.SUPER_FREE_SPINS_STARTED,
      GameStates.MAX_FREE_SPINS_STARTED,
    ];

    /**
     * Utility array that can be checked against to determine if the game is currently in free spins.
     * This is based on if we would be in free spins when starting the round in the given game state.
     */
    public static readonly FREE_SPINS_START_ROUND_STATES: GameStates[] = [
      GameStates.FREE_SPINS,
      GameStates.FREE_SPINS_STARTED,
      GameStates.BONUS_COMPLETE_FREE_SPINS,
      GameStates.SUPER_FREE_SPINS,
      GameStates.SUPER_FREE_SPINS_STARTED,
      GameStates.MAX_FREE_SPINS,
      GameStates.MAX_FREE_SPINS_STARTED,
    ];

    /**
     * Utility array that can be checked against to determine if the game is currently in a feature on load.
     */
    public static readonly IN_FEATURE_ON_LOAD_STATES: GameStates[] = [
      GameStates.FREE_SPINS_STARTED,
      GameStates.FREE_SPINS_CHOICE_STARTED,
      GameStates.FREE_SPINS_CHOICE,
      GameStates.FREE_SPINS,
      GameStates.SUPER_FREE_SPINS_STARTED,
      GameStates.SUPER_FREE_SPINS,
      GameStates.MAX_FREE_SPINS_STARTED,
      GameStates.MAX_FREE_SPINS,
      GameStates.BONUS_STARTED_BASE_GAME,
      GameStates.BONUS_STARTED_FREE_SPINS,
      GameStates.BONUS_ACTIVE,
      GameStates.BONUS_ACTIVE_FREE_SPINS,
      GameStates.BONUS_COMPLETE_BASE_GAME,
      GameStates.BONUS_COMPLETE_FREE_SPINS,
      GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
      GameStates.SUPER_FREE_SPINS_COMPLETE,
      GameStates.MAX_FREE_SPINS_COMPLETE,
    ];

    /**
     * List of Client IDs that do NOT allow special branding
     */
    // public static readonly DGC_CLIENT_ID_LIST: string[] = ["40301", "50301", "2"];

    private _startupBetValid: boolean;
    private _initialFreeGamesOffer: Zen.Slots.IFreeGameInfo;
    private _currentMultiplier: number = 1;
    private _currentFeature: GameFeature;
    private _freeSpinActiveMultipliers: number[] = [];
    private _selectedFeatureBuyOption: number;
    private _levelMeterMessages: string[] = [];
    private _levelMeterLevel: number = 0;

    // Added these properties for Buy Feature Changes
    private _previousBetSize: number = 0;
    private _previousBalance: number = 0;
    private _betChangeFactor: number = 1;
    private _originalBet: number;
    private _hasBetInteraction: boolean;

    private _previousGameState: GameStates = GameStates.UNKNOWN;
    private _latestGameState: GameStates = GameStates.UNKNOWN;
    private _currentLevelMeterLevel: number = 0;

    private isFeatureBuy0: boolean = false;
    private isFeatureBuy1: boolean = false;
    private isFeatureBuy2: boolean = false;

    /** TRUE if the feature buy menu is currently active (open) */
    private _featureBuyMenuActive: boolean = false;

    /** TRUE if the feature buy confirmation menu is currently active (open) */
    private _featureBuyConfirmationActive: boolean = false;

    /** TRUE if the introscreen is currently active (open) */
    private _introScreenActive: boolean = false;
    /** TRUE if an error dialog is currently active */
    private _errorActive: boolean = false;
    /** AntiBet toggle state (1 = on, 0 = off) */
    private _antiBetMode: number = 0;

    /** TRUE if the level-up meter feature is currently active (LevelUpCoinActive == 1) */
    private _isLevelMeterActive: boolean = false;

    /** TRUE if forced turbo mode is currently active (spacebar held for turbo spin) */
    private _forcedTurboActive: boolean = false;
    /** TRUE if the intro skip button is enabled and can be clicked */
    private _skipButtonEnabled: boolean = false;

    /**
     * Map of Module IDs to the type of progressive jackpot they represent
     * If Module ID is not in this collection, it's not a progressive jackpot
     */
    private _progressiveMap: Zen.Dictionary<Game.Progressive.Types>;

    /** TRUE if the ultimate maxways animation is currently playing */
    private _ultimateMaxwaysAnimationPlaying: boolean = false;

    /** TRUE if the ultimate maxways animation has been played this round */
    private _ultimateMaxwaysAnimationPlayedThisRound: boolean = false;

    /** TRUE if retrigger animation is playing */
    private _isRetriggerPlaying: boolean = false;

    /** TRUE if big win is active */
    private _isBigWinActive: boolean = false;


    /**
     * Creates a new GameDataContainer.
     */
    public constructor() {
      super();

      this._name = "PoseidonGameDataContainer";

      const introSkippedValue = Zen.LocalStorageManager.getItem("introSkipped");
      const introSkipped = introSkippedValue === "true";
      const introActive = !introSkipped;
      // console.log( "[IntroScreen] introSkipped:", introSkippedValue, "| introActive:", introActive );
      this._introScreenActive = introActive;

      // Feature buy menu state is initialized via private fields (_featureBuyMenuActive, _featureBuyConfirmationActive)
      // which default to false. These are managed through getValue/setValue methods below.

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


      this.subscribe(
        "Game.FreeSpinsOptionMenu.Operations.HIDE",
        this.onFreeSpinsOptionMenuHidden.bind(this)
      );
      // Subscribe to manual level meter update message for testing
      // Usage: Zen.Message.post("Game.LevelMeter.Operations.DO_UPDATE_LEVEL_METER", { level: 5 });
      Zen.MessagePublisher.subscribe(
        "Game.LevelMeter.Operations.DO_UPDATE_LEVEL_METER",
        this.onUpdateLevelMeter.bind(this)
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
        case General.Data.FREESPIN_ACTIVE_MULTIPLIERS:
          value = this._freeSpinActiveMultipliers;
          break;

        case General.Data.LEVEL_METER_MESSAGES:
          value = this._levelMeterMessages;
          break;

        case General.Data.LEVEL_METER_LEVEL:
          value = this._levelMeterLevel;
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
          value = GameUtilities.getFeatureBuyMultiplier(2);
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
          value =
            buyEnabled === true && (maxCost === undefined || maxCost >= 0);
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
          value = this.isFeatureBuyOptionAvailable(2);
          break;

        case General.Data.SELECTED_FEATURE_BUY_OPTION:
          value = this._selectedFeatureBuyOption;
          break;

        case General.Data.FEATURE_BUY_MENU_ACTIVE:
          value = this._featureBuyMenuActive;
          break;

        case General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE:
          value = this._featureBuyConfirmationActive;
          break;

        case Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE:
          // Use the same field as Game.General.Data.FEATURE_BUY_MENU_ACTIVE
          value = this._featureBuyMenuActive;
          break;

        case General.Data.INTRO_SCREEN_ACTIVE:
          // Intro screen only appears in base game, not in free spins
          // If we're in free spins state, intro screen is never active
          const gameState = Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE
          );
          const isInFreeSpinsState = 
            gameState === GameStates.FREE_SPINS_STARTED ||
            gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
            gameState === GameStates.MAX_FREE_SPINS_STARTED ||
            gameState === GameStates.FREE_SPINS ||
            gameState === GameStates.SUPER_FREE_SPINS ||
            gameState === GameStates.MAX_FREE_SPINS ||
            gameState === GameStates.FREE_SPINS_COMPLETE ||
            gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
            gameState === GameStates.MAX_FREE_SPINS_COMPLETE;
          
          // If in free spins state, intro screen is never active
          if (isInFreeSpinsState) {
            value = false;
          } else {
            value = this._introScreenActive;
          }
          break;

        case IntroScreen.Data.SKIP_BUTTON_ENABLED:
          value = this._skipButtonEnabled;
          break;

        case General.Data.ERROR_ACTIVE:
          value = this._errorActive;
          break;

        case General.Data.ANTIBET_MODE:
          value = this._antiBetMode;
          break;

        case General.Data.FEATURE_BUY_ALLOWED_ANTICIPATION_GROUPS:
          value = {};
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

        case General.Data.FORCED_TURBO_ACTIVE:
          value = this._forcedTurboActive;
          break;

        case UltimateMaxways.Data.ANIMATION_PLAYING:
          value = this._ultimateMaxwaysAnimationPlaying;
          break;

        case UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND:
          value = this._ultimateMaxwaysAnimationPlayedThisRound;
          break;

        case General.Data.IS_RETRIGGER_PLAYING:
          value = this._isRetriggerPlaying;
          break;

        case General.Data.IS_BIG_WIN_ACTIVE:
          value = this._isBigWinActive;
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
        case General.Data.FREESPIN_ACTIVE_MULTIPLIERS:
          this._freeSpinActiveMultipliers = (value as unknown as number[]) ?? [];
          break;

        case General.Data.LEVEL_METER_MESSAGES:
          this._levelMeterMessages = (value as unknown as string[]) ?? [];
          return true;

        case General.Data.LEVEL_METER_LEVEL:
          const levelValue = Number(value);
          this._levelMeterLevel = !isNaN(levelValue) && levelValue > 0 ? levelValue : 0;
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
          // Use the same field as Game.General.Data.FEATURE_BUY_MENU_ACTIVE
          this._featureBuyMenuActive = Boolean(value);
          return true;

        case General.Data.INTRO_SCREEN_ACTIVE:
          // Intro screen only appears in base game, not in free spins
          // If we're in free spins state, don't allow setting intro screen to active
          const gameState = Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE
          );
          const isInFreeSpinsState = 
            gameState === GameStates.FREE_SPINS_STARTED ||
            gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
            gameState === GameStates.MAX_FREE_SPINS_STARTED ||
            gameState === GameStates.FREE_SPINS ||
            gameState === GameStates.SUPER_FREE_SPINS ||
            gameState === GameStates.MAX_FREE_SPINS ||
            gameState === GameStates.FREE_SPINS_COMPLETE ||
            gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
            gameState === GameStates.MAX_FREE_SPINS_COMPLETE;
          
          // If in free spins state and trying to set to active, ignore it (keep as false)
          if (isInFreeSpinsState && Boolean(value) === true) {
            this._introScreenActive = false;
          } else {
            this._introScreenActive = Boolean(value);
          }
          return true;

        case IntroScreen.Data.SKIP_BUTTON_ENABLED:
          this._skipButtonEnabled = Boolean(value);
          return true;

        case General.Data.ERROR_ACTIVE:
          this._errorActive = Boolean(value);
          return true;

        case General.Data.ANTIBET_MODE:
          this._antiBetMode = Number(value) || 0;
          return true;

        case General.Data.FORCED_TURBO_ACTIVE:
          this._forcedTurboActive = Boolean(value);
          return true;

        case UltimateMaxways.Data.ANIMATION_PLAYING:
          this._ultimateMaxwaysAnimationPlaying = Boolean(value);
          return true;

        case UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND:
          this._ultimateMaxwaysAnimationPlayedThisRound = Boolean(value);
          return true;

        case General.Data.IS_RETRIGGER_PLAYING:
          this._isRetriggerPlaying = Boolean(value);
          return true;

        case General.Data.IS_BIG_WIN_ACTIVE:
          this._isBigWinActive = Boolean(value);
          return true;


        case General.Data.ALLOW_MAXWAYS_BRANDING:
        case General.Data.DATA_CONFIG:
        case General.Data.IS_PROGRESSIVE:
          throw new Error(
            `Attempting to set "${propertyName}", which is read-only!`
          );

        case General.Data.WINS_INCLUDES_HIGH1:
          Zen.Diagnostics.error(
            `Attempting to set "${propertyName}", which is read-only!`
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

      // Subscribe to auto-resolve FreeSpinsChoice request message
      Zen.MessagePublisher.subscribe(
        Game.Transition.Operations.DO_SEND_AUTO_RESOLVE_FREE_SPINS_CHOICE_REQUEST,
        this.onSendAutoResolveFreeSpinsChoiceRequest.bind(this)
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

      // LOG: Game state transition tracking
      const previousState = this._latestGameState;
      const currentState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      // console.log(
      //   "[GAME STATE TRANSITION LOG] ========================================"
      // );
      // console.log(
      //   "[GAME STATE TRANSITION LOG] Request Type:",
      //   request.requestType
      // );
      // console.log(
      //   "[GAME STATE TRANSITION LOG] Previous Game State:",
      //   previousState
      // );
      // console.log(
      //   "[GAME STATE TRANSITION LOG] New Game State from Response:",
      //   currentState
      // );
      // console.log(
      //   "[GAME STATE TRANSITION LOG] Response Data:",
      //   JSON.stringify(request.responseData, null, 2)
      // );

      // Check for direct BASE_GAME -> FREE_SPINS transition
      if (
        previousState === GameStates.BASE_GAME &&
        (currentState === GameStates.FREE_SPINS_STARTED ||
          currentState === GameStates.FREE_SPINS)
      ) {
        console.warn(
          "[GAME STATE TRANSITION LOG] ⚠️ WARNING: Direct transition from BASE_GAME to FREE_SPINS detected!"
        );
        console.warn(
          "[GAME STATE TRANSITION LOG] Expected: BASE_GAME -> FREE_SPINS_CHOICE_STARTED -> FREE_SPINS_CHOICE -> FREE_SPINS"
        );
        console.warn(
          "[GAME STATE TRANSITION LOG] Actual:",
          previousState,
          "->",
          currentState
        );
      }

      // console.log(
      //   "[GAME STATE TRANSITION LOG] ========================================"
      // );

      // If we've just exited any free-spin style state back to base game,
      // reset the stored level meter so a new free-spins batch starts from 0.
      const wasInFreeSpinsCluster =
        previousState === GameStates.FREE_SPINS_STARTED ||
        previousState === GameStates.FREE_SPINS ||
        previousState === GameStates.FREE_SPINS_COMPLETE ||
        previousState === GameStates.SUPER_FREE_SPINS_STARTED ||
        previousState === GameStates.SUPER_FREE_SPINS ||
        previousState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
        previousState === GameStates.MAX_FREE_SPINS_STARTED ||
        previousState === GameStates.MAX_FREE_SPINS ||
        previousState === GameStates.MAX_FREE_SPINS_COMPLETE;

      const nowInBaseGame = currentState === GameStates.BASE_GAME;

      if (
        wasInFreeSpinsCluster &&
        nowInBaseGame &&
        request.requestType !== Zen.Slots.Messages.REQUEST_REFRESH
      ) {
        Zen.Diagnostics.log(
          ////"[Level Meter] Resetting stored level when leaving free spins cluster back to base game"
        );
        this._currentLevelMeterLevel = 0;
        Zen.DataManager.setValue(Game.General.Data.LEVEL_METER_LEVEL, 0);
      }

      if (request.requestType === Zen.Slots.Messages.REQUEST_REFRESH) {
        // restore the selected featureBuy index
        this.restoreSelectedFeatureBuyIndex();

        // Check if we're refreshing into free spins state
        // If so, ensure intro screen is inactive (intro screen only appears in base game)
        const currentState = Zen.DataManager.getValue<string>(
          Zen.Slots.GameServiceData.GAME_STATE
        );
        const isInFreeSpinsState = 
          currentState === GameStates.FREE_SPINS_STARTED ||
          currentState === GameStates.SUPER_FREE_SPINS_STARTED ||
          currentState === GameStates.MAX_FREE_SPINS_STARTED ||
          currentState === GameStates.FREE_SPINS ||
          currentState === GameStates.SUPER_FREE_SPINS ||
          currentState === GameStates.MAX_FREE_SPINS ||
          currentState === GameStates.FREE_SPINS_COMPLETE ||
          currentState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
          currentState === GameStates.MAX_FREE_SPINS_COMPLETE;
        
        if (isInFreeSpinsState) {
          // Intro screen doesn't appear in free spins, so ensure it's inactive
          this._introScreenActive = false;
        }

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

      // Special handling: When transitioning from FREE_SPINS_CHOICE_STARTED to FREE_SPINS_STARTED
      // via a FreeSpinsChoice request response, we need to directly trigger the transition actions
      // since there's no completed spin (FinishRoundTask requires a spin result)
      if (
        previousState === GameStates.FREE_SPINS_CHOICE_STARTED &&
        currentState === GameStates.FREE_SPINS_STARTED &&
        request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE
      ) {
        // console.log(
        //   "[GAME STATE TRANSITION LOG] Handling FREE_SPINS_CHOICE_STARTED -> FREE_SPINS_STARTED transition directly"
        // );

        // Update spin button to show it's ready for free spin
        Zen.Message.postPriority(
          Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
          {
            newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
          },
          true
        );

        // Trigger the standard finish-round flow so the transition into free spins runs
        // (FinishRoundTask now guards against missing spin info)
        Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
      }

      // Special handling: When transitioning from FREE_SPINS_CHOICE_STARTED to SUPER_FREE_SPINS_STARTED
      // via a FreeSpinsChoice request response, we need to directly trigger the transition actions
      // since there's no completed spin (FinishRoundTask requires a spin result)
      if (
        previousState === GameStates.FREE_SPINS_CHOICE_STARTED &&
        currentState === GameStates.SUPER_FREE_SPINS_STARTED &&
        request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE
      ) {
        // console.log(
        //   "[GAME STATE TRANSITION LOG] Handling FREE_SPINS_CHOICE_STARTED -> SUPER_FREE_SPINS_STARTED transition directly"
        // );

        // Update spin button to show it's ready for free spin
        Zen.Message.postPriority(
          Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
          {
            newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
          },
          true
        );

        // Trigger the standard finish-round flow so the transition into super free spins runs
        // (FinishRoundTask now guards against missing spin info)
        Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
      }

      // Special handling: When transitioning from BASE_GAME to MAX_FREE_SPINS_STARTED
      // via a FreeSpinsChoice request response (second request with pickIndex=8 for auto-resolve)
      // This happens when Mystery option auto-resolves to Max (we stayed in BASE_GAME, didn't transition to FREE_SPINS_CHOICE_STARTED)
      if (
        previousState === GameStates.BASE_GAME &&
        currentState === GameStates.MAX_FREE_SPINS_STARTED &&
        request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE
      ) {
        // console.log(
        //   "[GAME STATE TRANSITION LOG] Handling BASE_GAME -> MAX_FREE_SPINS_STARTED transition (auto-resolve with pickIndex=8, no FreeSpinsChoice transition)"
        // );

        // Update spin button to show it's ready for free spin
        Zen.Message.postPriority(
          Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
          {
            newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
          },
          true
        );

        // Trigger the standard finish-round flow so the transition into max free spins runs
        // (FinishRoundTask now guards against missing spin info)
        Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
      }

      // Special handling: Mystery option (3rd feature buy option) handling
      // When coming from BASE_GAME via REQUEST_PURCHASE, check nextStage to determine correct transition
      // Also handle second request (REQUEST_FREE_SPINS_CHOICE) when MaxBuyFlag=1
      // Also handle second request response when coming from FREE_SPINS_CHOICE_STARTED
      if (
        (previousState === GameStates.BASE_GAME &&
          (request.requestType === Zen.Slots.Messages.REQUEST_PURCHASE ||
            request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE)) ||
        (previousState === GameStates.FREE_SPINS_CHOICE_STARTED &&
          request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE)
      ) {
        const slotResult = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
          Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
        );

        if (slotResult) {
          const nextStage = slotResult.nextStage;
          const currentStage = slotResult.currentStage;

          // console.log(
          //   "[MYSTERY OPTION HANDLING] Checking mystery option response:",
          //   {
          //     previousState,
          //     currentState,
          //     nextStage,
          //     currentStage,
          //   }
          // );

          // Check if MaxBuyFlag=1 (auto-resolve case)
          const freeSpinsChoice = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilFreeSpinsChoice>(
            Zen.GameServiceAdapter.ASFCollection.FREE_SPINS_CHOICE
          );
          const MaxBuyFlag = freeSpinsChoice?.MaxBuyFlag !== undefined
            ? freeSpinsChoice.MaxBuyFlag
            : 0;

          // console.log(
          //   "[MYSTERY OPTION HANDLING] MaxBuyFlag:",
          //   MaxBuyFlag
          // );

          // If nextStage is FreeSpinsChoice, check MaxBuyFlag
          if (nextStage === "FreeSpinsChoice") {
            // Transition to FREE_SPINS_CHOICE_STARTED (required for server to accept Bonus requests)
            // When MaxBuyFlag=1, the picker UI will be skipped in FreeSpinsChoiceStartedFinishRoundActionBuilder
            // and the second request will be sent immediately
            if (currentState !== GameStates.FREE_SPINS_CHOICE_STARTED) {
              // console.log(
              //   "[MYSTERY OPTION HANDLING] Transitioning to FREE_SPINS_CHOICE_STARTED",
              //   "MaxBuyFlag:",
              //   MaxBuyFlag,
              //   MaxBuyFlag === 1 ? "(will skip picker UI)" : "(will show picker)"
              // );
              Zen.DataManager.setValue(
                Zen.Slots.GameServiceData.GAME_STATE,
                GameStates.FREE_SPINS_CHOICE_STARTED
              );
              this._latestGameState = GameStates.FREE_SPINS_CHOICE_STARTED;
              
              // If MaxBuyFlag=1, trigger finish round flow to send the second request immediately
              // The finish round action builder will skip the picker UI and send the request
              if (MaxBuyFlag === 1) {
                // console.log(
                //   "[MYSTERY OPTION HANDLING] MaxBuyFlag=1, triggering finish round to send second request"
                // );
                Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
                return true;
              }
            }
          }
          // If nextStage is MaxFreeSpins, we should go directly to MAX_FREE_SPINS_STARTED
          // This handles both purchase response and second request response (FreeSpinsChoice with pickIndex=8)
          else if (nextStage === "MaxFreeSpins" || currentStage === "MaxFreeSpins") {
            // Always set the state to MAX_FREE_SPINS_STARTED
            // The service config should match this, but we ensure it here as a fallback
            // console.log(
            //   "[MYSTERY OPTION HANDLING] Correcting game state: nextStage/currentStage is MaxFreeSpins, setting to MAX_FREE_SPINS_STARTED",
            //   "requestType:",
            //   request.requestType,
            //   "previousState:",
            //   previousState,
            //   "currentState before:",
            //   currentState
            // );
            Zen.DataManager.setValue(
              Zen.Slots.GameServiceData.GAME_STATE,
              GameStates.MAX_FREE_SPINS_STARTED
            );
            this._latestGameState = GameStates.MAX_FREE_SPINS_STARTED;
            
            // If this is the second request (REQUEST_FREE_SPINS_CHOICE), trigger transition immediately
            // This handles the case where we're coming from FREE_SPINS_CHOICE_STARTED
            if (request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE) {
              // console.log(
              //   "[MYSTERY OPTION HANDLING] Second request response detected, triggering transition to MAX_FREE_SPINS_STARTED",
              //   "previousState:",
              //   previousState
              // );
              
              // Update spin button to show it's ready for free spin
              Zen.Message.postPriority(
                Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                {
                  newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
                },
                true
              );

              // Trigger the standard finish-round flow so the transition into max free spins runs
              // Use setTimeout to defer execution until after the current response processing completes
              // This ensures the spin result is fully processed before FinishRoundTask accesses it (prevents Vector3 NaN errors)
              setTimeout(() => {
                Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
              }, 0);
              
              return true;
            }
          }
        }
      }

      // Special handling: When transitioning from FREE_SPINS_CHOICE_STARTED to MAX_FREE_SPINS_STARTED
      // via a REQUEST_FREE_SPINS_CHOICE (second request with pickIndex=8 for auto-resolve)
      // This happens when Mystery option auto-resolves to Max
      if (
        previousState === GameStates.FREE_SPINS_CHOICE_STARTED &&
        currentState === GameStates.MAX_FREE_SPINS_STARTED &&
        request.requestType === Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE
      ) {
        // console.log(
        //   "[GAME STATE TRANSITION LOG] Handling FREE_SPINS_CHOICE_STARTED -> MAX_FREE_SPINS_STARTED transition (auto-resolve with pickIndex=8)"
        // );

        // Update spin button to show it's ready for free spin
        Zen.Message.postPriority(
          Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
          {
            newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
          },
          true
        );

        // Trigger the standard finish-round flow so the transition into max free spins runs
        // (FinishRoundTask now guards against missing spin info)
        Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
      }

      // Special handling: When transitioning from BASE_GAME to MAX_FREE_SPINS_STARTED
      // via a REQUEST_PURCHASE (mystery option), we need to directly trigger the transition actions
      if (
        previousState === GameStates.BASE_GAME &&
        currentState === GameStates.MAX_FREE_SPINS_STARTED &&
        request.requestType === Zen.Slots.Messages.REQUEST_PURCHASE
      ) {
        // console.log(
        //   "[GAME STATE TRANSITION LOG] Handling BASE_GAME -> MAX_FREE_SPINS_STARTED transition via feature buy"
        // );

        // Update spin button to show it's ready for free spin
        Zen.Message.postPriority(
          Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
          {
            newState: Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN,
          },
          true
        );

        // Trigger the standard finish-round flow so the transition into max free spins runs
        // (FinishRoundTask now guards against missing spin info)
        Zen.Message.post(Zen.Slots.Messages.GAME_FINISH_ROUND);
      }

      // this.updateBetChangeFactor();

      // Process level meter from LevelUpCoinLevel token
      this.processLevelMeterFromTokens(request);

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
      const purchaseCost = GameUtilities.getFeatureBuyCost(purchaseIndex);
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
        if (this.isFeatureBuy2) featureBuyOption = 2;

        switch (featureBuyOption) {
          case 0:
            return "FreeSpinsStandard";
          case 1:
            return "FreeSpinsEnhanced";
          case 2:
            return "JackpotPick";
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
    private sendStaticFeatureBuyAnalytics(info: {
      spinMethod?: number;
      isStopPressed?: boolean;
      isQuickSpin?: boolean;
    }): void {
      // console.log("[Debug] sendStaticFeatureBuyAnalytics called");
      // Build local context for analytics
      let localContext: any = {};
      localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_METHOD] =
        info.spinMethod || Zen.CasinoSystemAdapter.TitanSpinMethod.METHOD_TAP;

      if (info.isStopPressed) {
        localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] =
          Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_SPINSTOP;
      } else if (info.isQuickSpin) {
        localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] =
          Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_QUICKSPIN;
      } else {
        localContext[Zen.CasinoSystemAdapter.TitanAnalytics.KEY_SPIN_SPEED] =
          Zen.CasinoSystemAdapter.TitanSpinSpeed.SPIN_SPEED_NORMAL;
      }

      // Prepare analytics event data
      const analyticsEventData: Zen.CasinoSystemAdapter.IAnalyticsEventData = {
        id: 5000,
        local: localContext,
        name: "",
      };

      // Get the existing TitanClient instance
      const titanClient =
        Zen.DataManager.getValue<Zen.CasinoSystemAdapter.TitanClient>(
          "CasinoAdapter"
        );
      if (!titanClient) {
        Zen.Diagnostics &&
          Zen.Diagnostics.error &&
          Zen.Diagnostics.error("TitanClient not found in DataManager.");
        return;
      }

      // Get spin start time
      const spinStartTime = titanClient.getSpinStartTime
        ? titanClient.getSpinStartTime()
        : undefined;
      if (typeof spinStartTime !== "number") {
        Zen.Diagnostics &&
          Zen.Diagnostics.error &&
          Zen.Diagnostics.error("Spin start time not available.");
        return;
      }

      // Calculate duration
      const duration: number = Date.now() - spinStartTime;

      // Get the model and send the analytics event
      const model = titanClient.getModel ? titanClient.getModel() : undefined;
      if (
        !model ||
        !model.gameApi ||
        !model.gameApi.analytics ||
        !model.gameApi.analytics.timing
      ) {
        Zen.Diagnostics &&
          Zen.Diagnostics.error &&
          Zen.Diagnostics.error("Analytics timing function not available.");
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

      Zen.MessagePublisher.subscribe(
        "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED",
        (m) => {
          this.isFeatureBuy0 = true;
        }
      );

      Zen.MessagePublisher.subscribe(
        "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED",
        (m) => {
          this.isFeatureBuy1 = true;
        }
      );

      Zen.MessagePublisher.subscribe(
        "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_DEPRESSED",
        (m) => {
          this.isFeatureBuy2 = true;
        }
      );

      if (this.isFeatureBuy0 || this.isFeatureBuy1 || this.isFeatureBuy2) {
        // this.sendStaticFeatureBuyAnalytics({});
        Zen.Message.postPriority(
          Zen.ClientServiceMessage.FEATURE_BUY_TRIGGERED
        );
        // console.log("[Debug] Feature Buy Triggered posted!" )

        //   console.log("[Debug] After Injecting Feature Buy Analytics Data");
        // console.log(`[Debug] isFeatureBuy0: ${this.isFeatureBuy0}, isFeatureBuy1: ${this.isFeatureBuy1}, isFeatureBuy2: ${this.isFeatureBuy2}`);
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

      if (this.isFeatureBuy0 || this.isFeatureBuy1 || this.isFeatureBuy2) {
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

    /**
     * Handles the auto-resolve FreeSpinsChoice request when MaxBuyFlag=1.
     * Sends a request with pickIndex=8 to complete the Mystery→Max auto-resolve flow.
     */
    private onSendAutoResolveFreeSpinsChoiceRequest(message: Zen.IMessage): boolean {
      // console.log(
      //   "[AUTO RESOLVE FREE SPINS CHOICE] Sending auto-resolve request with pickIndex=8"
      // );

      // Get the bonus game data (FreeSpinsChoice)
      const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue(
        Zen.Slots.BonusGameData.CURRENT_GAME
      );

      // Create the request with pickIndex=8 for auto-resolve
      const freeSpinsChoiceRequest = new Zen.Slots.FreeSpinsChoiceRequest();
      freeSpinsChoiceRequest.pickIndex = 8; // Auto-resolve pickIndex
      freeSpinsChoiceRequest.bonusGame = bonusGame?.id ?? "FreeSpinsChoice";

      // console.log(
      //   "[AUTO RESOLVE FREE SPINS CHOICE] Request Data:",
      //   JSON.stringify(freeSpinsChoiceRequest, null, 2)
      // );

      // Send the request to the server
      Zen.ServerManager.sendRequest(
        Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE,
        freeSpinsChoiceRequest
      );

      return true;
    }

    private initializeProgressiveMap(): void {
      if (this._progressiveMap === undefined) {
        this._progressiveMap = Zen.Engine.getConfigSetting("progressiveMap");
      }
    }

    private onGameStartRound(msg: Zen.IMessage): boolean {
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;
      const isFreeSpinsChoiceState: boolean =
        gameState === GameStates.FREE_SPINS_CHOICE_STARTED ||
        gameState === GameStates.FREE_SPINS_CHOICE;
      const isFreeSpinsOptionMenuActive: boolean =
        Zen.DataManager.getValue<boolean>(Game.FreeSpinsOptionMenu.Data.ACTIVE) ===
        true;

      // Ignore spin/start requests while the Free Spins choice flow is active.
      // This guards against mixed input (mouse spam + space) posting GAME_START_ROUND
      // and accidentally entering round-start logic before choice resolution.
      if (isFreeSpinsChoiceState || isFreeSpinsOptionMenuActive) {
        return true;
      }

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
    private onFreeSpinsOptionMenuHidden(message: Zen.IMessage): boolean {
      Zen.DataManager.setValue<boolean>(
        Game.FreeSpinsOptionMenu.Data.ACTIVE,
        false
      );
      return true;
    }

    /**
     * Updates the level meter with a specific level value.
     * This is the main method that processes the level and updates the coins.
     * Automatically triggers animation when all slots are complete and window shifts.
     * Can be called directly with a hardcoded value for testing.
     * 
     * @param level The level value (1-based)
     * @param messages Optional array of messages for levels that are multiples of 3
     */
    public updateLevelMeter(level: number, messages?: string[], isRefreshRestore: boolean = false): void {
      // Allow level 0 (no coins lit yet) so that multiplier text/messages
      // can still be initialized on the meter. Only negative / NaN values
      // are treated as invalid.
      if (level === undefined || isNaN(level) || level < 0) {
        ////Zen.Diagnostics.log(`[Level Meter] Invalid level value received: ${level}, skipping update`);
        return;
      }

      // If animation is in progress, skip update
      if (Game.isAnimationInProgress()) {
        ////Zen.Diagnostics.log(`[Level Meter] Animation in progress, skipping update for level: ${level}`);
        return;
      }

      const currentLevel = this._currentLevelMeterLevel;
      const nextLevel = level;

      // If messages not provided, they will be retrieved from token by resolveLevelMessages()
      const levelMessages = messages;

      if (currentLevel === 0 && isRefreshRestore) {
        // Refresh restore: activate coins immediately without trail (state restoration, not a spin).
        const slots = Game.processLevel(nextLevel, levelMessages);
        Game.updateLevelMeterCoins(slots);
        this._currentLevelMeterLevel = nextLevel;
      } else {
        // Normal spin (including the very first spin from level 0): use trail animation.
        // updateLevelMeterWithAnimation computes newly-activated slots and plays trails for them.
        Game.updateLevelMeterWithAnimation(currentLevel, nextLevel, levelMessages);
        this._currentLevelMeterLevel = nextLevel;
      }
    }

    /**
     * Message handler for manual level meter updates (for testing).
     * Usage: Zen.Message.post("Game.LevelMeter.Operations.DO_UPDATE_LEVEL_METER", { level: 5 });
     * @param message The message containing the level in the parcel
     */
    private onUpdateLevelMeter(message: Zen.IMessage): boolean {
      const parcel = message.parcel as any;
      if (parcel && typeof parcel.level === "number") {
        this.updateLevelMeter(parcel.level, parcel.messages);
      }
      return true;
    }

    /**
     * Processes the level meter based on the level attribute from the module response.
     * Extracts the level value and updates the coin states accordingly.
     * This will be used when server response is ready.
     * 
     * @param request The packet request parcel containing the response data
     */
    private processLevelMeterFromResponse(request: Zen.PacketRequestParcel): void {
      // Check if responseData exists
      if (!Zen.Utilities.exists(request.responseData)) {
        return;
      }

      const responseData = request.responseData;

      // Try to extract level from Module.attributes.level
      // The structure may vary, so we check multiple possible locations
      let level: number | undefined;

      // Check for Module.attributes.level (most likely location)
      if (
        Zen.Utilities.exists(responseData.Module) &&
        Zen.Utilities.exists(responseData.Module.attributes) &&
        Zen.Utilities.exists(responseData.Module.attributes.level)
      ) {
        level = parseInt(responseData.Module.attributes.level, 10);
      }
      // Alternative: Check Response.Module.attributes.level
      else if (
        Zen.Utilities.exists(responseData.Response) &&
        Zen.Utilities.exists(responseData.Response.Module) &&
        Zen.Utilities.exists(responseData.Response.Module.attributes) &&
        Zen.Utilities.exists(responseData.Response.Module.attributes.level)
      ) {
        level = parseInt(responseData.Response.Module.attributes.level, 10);
      }
      // Alternative: Check Game.attributes.level
      else if (
        Zen.Utilities.exists(responseData.Game) &&
        Zen.Utilities.exists(responseData.Game.attributes) &&
        Zen.Utilities.exists(responseData.Game.attributes.level)
      ) {
        level = parseInt(responseData.Game.attributes.level, 10);
      }
      // Alternative: Check Response.Game.attributes.level
      else if (
        Zen.Utilities.exists(responseData.Response) &&
        Zen.Utilities.exists(responseData.Response.Game) &&
        Zen.Utilities.exists(responseData.Response.Game.attributes) &&
        Zen.Utilities.exists(responseData.Response.Game.attributes.level)
      ) {
        level = parseInt(responseData.Response.Game.attributes.level, 10);
      }

      // If level was found and is valid, process it
      if (level !== undefined && !isNaN(level) && level > 0) {
        this.updateLevelMeter(level);
      }
    }
    /**
     * Processes the level meter based on LevelUpCoinCount (and optionally LevelUpCoinCoinsPerLevel)
     * from the service response. Stores the derived level value for persistence across refreshes.
     *
     * Level calculation (if coins-per-level is available):
     *   level = floor(LevelUpCoinCount / LevelUpCoinCoinsPerLevel) + 1
     *
     * If LevelUpCoinCount token is missing, a default of 0 is used.
     * @param request The packet request parcel containing the response data
     */
    private processLevelMeterFromTokens(request: Zen.PacketRequestParcel): void {
      const isRefresh = request.requestType === Zen.Slots.Messages.REQUEST_REFRESH;
     ////Zen.Diagnostics.log(`[Level Meter] ========== PROCESSING LEVEL METER ${isRefresh ? "ON REFRESH" : "ON SPIN"} ==========`);

      try {
        // Helper to safely parse a non-negative integer, defaulting to 0 on any issue.
        const parseNonNegativeInt = (value: any, fieldName: string): number => {
          if (!Zen.Utilities.exists(value)) {
            return 0;
          }

          let parsed: number;
          if (typeof value === "number") {
            parsed = value;
          } else if (typeof value === "string") {
            parsed = parseInt(value, 10);
          } else if (value && value.value !== undefined) {
            const inner = value.value;
            if (typeof inner === "number") {
              parsed = inner;
            } else if (typeof inner === "string") {
              parsed = parseInt(inner, 10);
            } else {
              parsed = NaN;
            }
          } else {
            parsed = NaN;
          }

          if (!isNaN(parsed) && parsed >= 0) {
            return Math.floor(parsed);
          }

          Zen.Diagnostics.warn(
            ////`[Level Meter] ✗ Invalid ${fieldName} value: ${value}, using default 0`
          );
          return 0;
        };

        // Check LevelUpCoinActive first. If 0, the feature is inactive and we should
        // clear the meter (if it was previously active) and skip further processing.
        const rawActive = Zen.DataManager.getValue<any>(
          Zen.Slots.GameServiceData.TOKEN,
          "LevelUpCoinActive"
        );
        const isActiveFlag = parseNonNegativeInt(
          rawActive,
          "LevelUpCoinActive"
        );
        const isActive = isActiveFlag === 1;

        if (!isActive) {
          if (this._isLevelMeterActive) {
            ////Zen.Diagnostics.log(
              ////"[Level Meter] LevelUpCoinActive went to 0 - clearing level meter UI"
            ////);
            this._isLevelMeterActive = false;
            this._currentLevelMeterLevel = 0;
            Zen.DataManager.setValue(Game.General.Data.LEVEL_METER_LEVEL, 0);

            // Turn off all coins in the meter (slots 1-9)
            const slots: Game.SlotData[] = [];
            for (let i = 0; i < 9; i++) {
              slots.push({
                slotNumber: i + 1,
                status: Game.SlotStatus.DEACTIVE,
                msg: null,
                multiplierText: null,
                spinsText: null
              });
            }
            Game.updateLevelMeterCoins(slots);
          } else {
           //// Zen.Diagnostics.log(
              ////"[Level Meter] LevelUpCoinActive is 0 - meter already inactive, skipping update"
            ////);
          }

          return;
        }

        // Mark meter as active and continue.
        this._isLevelMeterActive = true;

        // On refresh, prioritize stored value to restore level meter immediately
        if (isRefresh) {
          const storedLevel = Zen.DataManager.getValue<number>(
            Game.General.Data.LEVEL_METER_LEVEL
          );
          if (Zen.Utilities.exists(storedLevel) && !isNaN(storedLevel) && storedLevel > 0) {
              ////Zen.Diagnostics.log(`[Level Meter] ✓ Refresh detected - restoring stored level value immediately: ${storedLevel}`);
            // Reset current level to 0 to force immediate restoration without animation
            this._currentLevelMeterLevel = 0;
            this.updateLevelMeter(storedLevel, undefined, true);
            // Continue to check for token to update if available
          } else {
           //// Zen.Diagnostics.log(`[Level Meter] Refresh detected but no stored level value available`);
          }
        }

        // Try to retrieve level-based tokens from the service:
        //  - LevelUpCoinLevel                (current level, starts at 1)
        //  - LevelUpCoinCoinsPerLevel       (coins required per level)
        //  - LevelUpCoinCoinsTowardsNextLevel (coins already collected in current level)
        const rawLevel = Zen.DataManager.getValue<any>(
          Zen.Slots.GameServiceData.TOKEN,
          "LevelUpCoinLevel"
        );
        const rawCoinsPerLevel = Zen.DataManager.getValue<any>(
          Zen.Slots.GameServiceData.TOKEN,
          "LevelUpCoinCoinsPerLevel"
        );
        const rawCoinsTowardsNext = Zen.DataManager.getValue<any>(
          Zen.Slots.GameServiceData.TOKEN,
          "LevelUpCoinCoinsTowardsNextLevel"
        );

        const level = parseNonNegativeInt(rawLevel, "LevelUpCoinLevel");
        const coinsPerLevel = parseNonNegativeInt(
          rawCoinsPerLevel,
          "LevelUpCoinCoinsPerLevel"
        );
        const coinsTowardsNext = parseNonNegativeInt(
          rawCoinsTowardsNext,
          "LevelUpCoinCoinsTowardsNextLevel"
        );

        // If we don't have a valid level or coinsPerLevel, we can't trust the math.
        if (level <= 0 || coinsPerLevel <= 0) {
          ////Zen.Diagnostics.log(
          ////  `[Level Meter] Level or coinsPerLevel not available/valid (level=${level}, coinsPerLevel=${coinsPerLevel}), skipping token-based update`
          ////);
        } else {
          // Clamp coinsTowardsNext so we never exceed the coins-per-level range
          const clampedCoinsTowardsNext = Math.min(
            coinsTowardsNext,
            Math.max(coinsPerLevel - 1, 0)
          );

          // Convert backend structure into a linear meter coin count:
          //   totalCoins = (level - 1) * coinsPerLevel + coinsTowardsNextLevel
          let totalCoins =
            (level - 1) * coinsPerLevel + clampedCoinsTowardsNext;

          // Safety clamp: meter UI is 0–9 coins, but we still allow higher logical values
          // and let the meter windowing logic decide what to show visually.
          if (totalCoins < 0) {
            totalCoins = 0;
          }

          // Persist this linear coin index as the "level" driving the meter window logic.
          Zen.DataManager.setValue(
            Game.General.Data.LEVEL_METER_LEVEL,
            totalCoins
          );
          ////Zen.Diagnostics.log(
          ////  `[Level Meter] ✓ Using level/coins tokens - level=${level}, coinsPerLevel=${coinsPerLevel}, coinsTowardsNext=${coinsTowardsNext}, totalCoins=${totalCoins}`
          ////);

          // Only update if not already updated from stored value on refresh
          if (!isRefresh || this._currentLevelMeterLevel !== totalCoins) {
            this.updateLevelMeter(totalCoins);
          }

          return;
        }

        // For non-refresh packets, if tokens are missing/invalid we now
        // avoid falling back to an old stored value to prevent leaking
        // the previous session's level into a new feature session.
        // Fallback to stored level is only used during refresh or on error.

        // No usable token-based level found for this non-refresh response.
        ////Zen.Diagnostics.warn(
        ////  `[Level Meter] ✗ No valid level/coin token combination available for non-refresh packet - leaving meter unchanged`
        ////);
      } catch (error) {
        ////Zen.Diagnostics.error("[Level Meter] Error processing level from tokens, trying stored value", error);
        
        // On error, only use stored value as fallback during refresh.
        if (isRefresh) {
          const storedLevel = Zen.DataManager.getValue<number>(
            Game.General.Data.LEVEL_METER_LEVEL
          );
          if (Zen.Utilities.exists(storedLevel) && !isNaN(storedLevel) && storedLevel > 0) {
           ////Zen.Diagnostics.log(`[Level Meter] ✓ Using stored level value after error on refresh - levelValue: ${storedLevel}`);
            this.updateLevelMeter(storedLevel, undefined, true);
          } else {
            ////Zen.Diagnostics.warn(`[Level Meter] ✗ Error occurred during refresh and no stored level value available - levelValue: undefined`);
          }
        }
      }
    }


  }

  Zen.DataManager.registerContainer(new GameDataContainer());
}