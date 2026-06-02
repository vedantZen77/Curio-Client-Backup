module Game {
  /**
   * The names of all asset sets defined for this game.
   */
  export enum AssetSetNames {
    /** Prerequisite assets to set up base initial assets. */
    BASE_INITIAL_PREREQ = "Game.AssetSetNames.BASE_INITIAL_PREREQ",

    /** Initial assets required to enter the game. */
    BASE_INITIAL = "Game.AssetSetNames.BASE_INITIAL",

    /** Prerequisite common assets to set up various secondary assets. */
    COMMON_SECONDARY_PREREQ = "Game.AssetSetNames.COMMON_SECONDARY_PREREQ",

    /** Prerequisite assets to set up base secondary assets. */
    BASE_SECONDARY_PREREQ = "Game.AssetSetNames.BASE_SECONDARY_PREREQ",

    /** High quality and low priority assets for base. */
    BASE_SECONDARY = "Game.AssetSetNames.BASE_SECONDARY",

    /** Initial symbol assets required to set up the reels. */
    SYMBOLS_INITIAL = "Game.AssetSetNames.SYMBOLS_INITIAL",

    /** Prerequisite assets to set up symbol secondary assets. */
    SYMBOLS_SECONDARY_PREREQ = "Game.AssetSetNames.SYMBOLS_SECONDARY_PREREQ",

    /** Moderate resolution symbols with fundamental animations. */
    SYMBOLS_SECONDARY = "Game.AssetSetNames.SYMBOLS_SECONDARY",

    /** Prerequisite assets to set up symbol tertiary assets. */
    SYMBOLS_TERTIARY_PREREQ = "Game.AssetSetNames.SYMBOLS_TERTIARY_PREREQ",

    /** High resolution symbols with full animations. */
    SYMBOLS_TERTIARY = "Game.AssetSetNames.SYMBOLS_TERTIARY",

    /** Essential audio for the core game experience. */
    AUDIO_PRIMARY = "Game.AssetSetNames.AUDIO_PRIMARY",

    /** Supporting audio for the best game experience. */
    AUDIO_SECONDARY = "Game.AssetSetNames.AUDIO_SECONDARY",

    /** Prerequisite assets to set up big win assets. */
    BIG_WIN_PREREQ = "Game.AssetSetNames.BIG_WIN_PREREQ",

    /** Assets for big win presentation. */
    BIG_WIN = "Game.AssetSetNames.BIG_WIN",

    /** Assets for particle emitters. */
    PARTICLES = "Game.AssetSetNames.PARTICLES",

    /** Prerequisite assets to set up free spins assets. */
    FREE_SPINS_PREREQ = "Game.AssetSetNames.FREE_SPINS_PREREQ",

    /** Assets required for the free spins bonus. */
    FREE_SPINS = "Game.AssetSetNames.FREE_SPINS",

    /** Secondary assets for the free spins bonus. */
    FREE_SPINS_SECONDARY = "Game.AssetSetNames.FREE_SPINS_SECONDARY",

    /** Prerequisite assets to set up free spins choice menu initial assets. */
    FREE_SPINS_CHOICE_INITIAL_PREREQ = "Game.AssetSetNames.FREE_SPINS_CHOICE_INITIAL_PREREQ",

    /** Initial load assets for the free spins choice menu. */
    FREE_SPINS_CHOICE_INITIAL = "Game.AssetSetNames.FREE_SPINS_CHOICE_INITIAL",

    /** Secondary load prerequisite assets for the free spins choice menu. */
    FREE_SPINS_CHOICE_SECONDARY_PREREQ = "Game.AssetSetNames.FREE_SPINS_CHOICE_SECONDARY_PREREQ",

    /** Secondary load assets for the free spins choice menu. */
    FREE_SPINS_CHOICE_SECONDARY = "Game.AssetSetNames.FREE_SPINS_CHOICE_SECONDARY",

    /** Prerequisite assets to set up the initial version of the pick bonus assets. */
    PICK_BONUS_INITIAL_PREREQ = "Game.AssetSetNames.PICK_BONUS_INITIAL_PREREQ",

    /** Assets required for the initial version of the pick bonus. */
    PICK_BONUS_INITIAL = "Game.AssetSetNames.PICK_BONUS_INITIAL",

    /** Prerequisite assets to set up the pick bonus assets. */
    PICK_BONUS_PREREQ = "Game.AssetSetNames.PICK_BONUS_PREREQ",

    /** Assets required for the pick bonus. */
    PICK_BONUS = "Game.AssetSetNames.PICK_BONUS",

    /** Initial load assets for the collect jackpot. */
    JACKPOT_INITIAL = "Game.AssetSetNames.JACKPOT_INITIAL",

    /** Secondary load prerequisite assets for the collect jackpot. */
    JACKPOT_SECONDARY_PREREQ = "Game.AssetSetNames.JACKPOT_SECONDARY_PREREQ",

    /** Secondary load assets for the collect jackpot. */
    JACKPOT_SECONDARY = "Game.AssetSetNames.JACKPOT_SECONDARY",

    /** Initial load assets for the collect feature buy. */
    FEATUREBUY_INITIAL = "Game.AssetSetNames.FEATUREBUY_INITIAL",

    /** Secondary load prerequisite assets for the collect feature buy. */
    FEATUREBUY_SECONDARY_PREREQ = "Game.AssetSetNames.FEATUREBUY_SECONDARY_PREREQ",

    /** Secondary load assets for the collect feature buy. */
    FEATUREBUY_SECONDARY = "Game.AssetSetNames.FEATUREBUY_SECONDARY",

    /** Prerequisite assets to set up feature transition assets. */
    TRANSITIONS_PREREQ = "Game.AssetSetNames.TRANSITIONS_PREREQ",

    /** Initial load assets for the feature transitions. */
    TRANSITIONS_INITIAL = "Game.AssetSetNames.TRANSITIONS_INITIAL",

    /** Secondary load assets required for the feature transitions. */
    TRANSITIONS_SECONDARY = "Game.AssetSetNames.TRANSITIONS_SECONDARY",
  }
}
