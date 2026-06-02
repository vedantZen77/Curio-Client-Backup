module Game {
  /**
   * Constructor signature for finish round action builders.
   * Used for registering dynamic action builder classes.
   */
  export type FinishRoundActionBuilderConstructor = new (
    roundContext: FinishRoundContext
  ) => Zen.BaseActionBuilder;

  /**
   * Constructor signature for finish pick bonus action builders.
   * Used for registering dynamic action builder classes.
   */
  export type FinishBonusActionBuilderConstructor = new (
    roundContext: FinishBonusContext
  ) => Zen.BaseActionBuilder;

  /**
   * Registry for different action builder mappings based on game context.
   */
  export class ActionBuilders {
    /** Action builders for the end of a round. */
    public static readonly FINISH_ROUND: Zen.Dictionary<FinishRoundActionBuilderConstructor> =
      {};

    /** Action builders for the end of a bonus (e.g., pick bonus). */
    public static readonly FINISH_BONUS: Zen.Dictionary<FinishBonusActionBuilderConstructor> =
      {};

    /** Action builders for post-win presentation flow. */
    public static readonly POST_WIN_PRESENTATION: Zen.Dictionary<FinishRoundActionBuilderConstructor> =
      {};
  }
}
