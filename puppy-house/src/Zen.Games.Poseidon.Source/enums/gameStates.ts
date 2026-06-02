module Game {
  /**
   * Defines game states for this game.
   */
  export abstract class GameStates {
    /**
     * In "startup" mode, returned when game is not fully initialized
     */
    public static readonly STARTUP = Zen.Slots.GameStates.STARTUP;

    /**
     * In "base" game.
     */
    public static readonly BASE_GAME = Zen.Slots.GameStates.BASE_GAME;

    /**
     * Starting Free Spins.
     */
    public static readonly FREE_SPINS_STARTED =
      Zen.Slots.GameStates.FREE_SPINS_STARTED;

    /**
     * in Free Spins
     */
    public static readonly FREE_SPINS = Zen.Slots.GameStates.FREE_SPINS;

    /**
     * Free Spins completed.
     */
    public static readonly FREE_SPINS_COMPLETE =
      Zen.Slots.GameStates.FREE_SPINS_COMPLETE;

    /**
     * Starting Super Free Spins.
     */
    public static readonly SUPER_FREE_SPINS_STARTED =
      Zen.Slots.GameStates.SUPER_FREE_SPINS_STARTED;

    /**
     * In Super Free Spins
     */
    public static readonly SUPER_FREE_SPINS =
      Zen.Slots.GameStates.SUPER_FREE_SPINS;

    /**
     * Super Free Spins completed.
     */
    public static readonly SUPER_FREE_SPINS_COMPLETE =
      Zen.Slots.GameStates.SUPER_FREE_SPINS_COMPLETE;

    /**
     * Starting Max Free Spins.
     */
    public static readonly MAX_FREE_SPINS_STARTED =
      Zen.Slots.GameStates.MAX_FREE_SPINS_STARTED;

    /**
     * In Max Free Spins
     */
    public static readonly MAX_FREE_SPINS = Zen.Slots.GameStates.MAX_FREE_SPINS;

    /**
     * Max Free Spins completed.
     */
    public static readonly MAX_FREE_SPINS_COMPLETE =
      Zen.Slots.GameStates.MAX_FREE_SPINS_COMPLETE;

    /**
     * The pick bonus has just been triggered from base game.
     */
    public static readonly BONUS_STARTED_BASE_GAME = "BONUS_STARTED_BASE_GAME";

    /**
     * The pick bonus has just been triggered from free spins.
     */
    public static readonly BONUS_STARTED_FREE_SPINS =
      "BONUS_STARTED_FREE_SPINS";

    /**
     * Currently in the pick bonus.
     */
    public static readonly BONUS_ACTIVE = "BONUS_ACTIVE";

    /**
     * Currently in the pick bonus, initiated from Free Spins
     */
    public static readonly BONUS_ACTIVE_FREE_SPINS = "BONUS_ACTIVE_FREE_SPINS";

    /**
     * Pick bonus completed, returning to base game.
     */
    public static readonly BONUS_COMPLETE_BASE_GAME =
      "BONUS_COMPLETE_BASE_GAME";

    /**
     * Pick bonus completed, returning to free spins.
     */
    public static readonly BONUS_COMPLETE_FREE_SPINS =
      "BONUS_COMPLETE_FREE_SPINS";

    /**
     * Pick bonus completed on the final spin of free spins, returning to free spins then to base game.
     */
    public static readonly BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME =
      "BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME";

    /**
     * Free Spins Choice stage is starting (transitioning into choice menu).
     */
    public static readonly FREE_SPINS_CHOICE_STARTED =
      "FREE_SPINS_CHOICE_STARTED";

    /**
     * Free Spins Choice stage - player selecting from free spins option menu.
     */
    public static readonly FREE_SPINS_CHOICE = "FREE_SPINS_CHOICE";

    /**
     * Game state has not been determined.
     */
    public static readonly UNKNOWN = "UNKNOWN";
  }
}
