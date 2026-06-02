module Game {

    /**
     * Represents the signature of a finish round action builder constructor. Can be used to register static references to action
     * builder classes to be instantiated dynamically.
     */
    export type FinishRoundActionBuilderConstructor = new ( roundContext: FinishRoundContext ) => Zen.BaseActionBuilder;

    /**
     * Represents the signature of a finish pick bonus action builder constructor. Can be used to register static references to
     * action builder classes to be instantiated dynamically.
     */
    export type FinishBonusActionBuilderConstructor = new ( roundContext: FinishBonusContext ) => Zen.BaseActionBuilder;

    /**
     * A cache of action builders to be used in certain game situations which are indexed by some situational value.
     */
    export class ActionBuilders {

        /**
         * The action builders to use at the end of the finish round task.
         */
        public static readonly FINISH_ROUND: Zen.Dictionary<FinishRoundActionBuilderConstructor> = {};

        /**
         * The action builders to use at the end of the finish round task, after win presentation.
         */
        public static readonly FINISH_BONUS: Zen.Dictionary<FinishBonusActionBuilderConstructor> = {};

        /**
         * The action builders to use after win presentation, primarily for transitions and other similar events.
         */
        public static readonly POST_WIN_PRESENTATION: Zen.Dictionary<FinishRoundActionBuilderConstructor> = {};
    }
}