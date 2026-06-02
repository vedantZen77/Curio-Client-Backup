module Zen.Slots {

    /**
     * A cache of action builders to be used in certain game situations which are indexed by some situational value.
     *
     * For example, the 'refresh' action builders will typically be indexed by game state so the correct action builder
     * for the current game state can easily be retrieved when refreshing.
     */
    export class ActionBuilders {

        /**
         * The action builders to use when refreshing into the game. These are typically indexed by game state so the
         * correct refresh action builder can easily be retrieved based on the state when refreshing into the game.
         */
        public static readonly REFRESH: Dictionary<Zen.ActionBuilderConstructor> = {};
    }
}