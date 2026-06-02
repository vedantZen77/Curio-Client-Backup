/// <reference path="../../activateOnMessage/activateOnMessageBehaviorConfig.ts" />
/// <reference path="../../behaviorFactory.ts" />
/// <reference path="../../../managers/behaviorManager.ts" />
/// <reference path="setUIVisibilityBehavior.ts" />

module Zen {

    /**
     * Configuration for the SetUIVisibilityBehavior.
     *
     * This reuses the standard ActivateOnMessageBehaviorConfig shape, so it can
     * listen to one-or-more messages and toggle visibility when they are posted.
     *
     * Example JSON:
     * {
     *   "name": "freeSpinsLastSpinVisibilitySetter",
     *   "type": "setUIVisibility",
     *   "definition": {
     *     "messages": [ "Game.FreeSpin.Operations.DO_SET_LAST_FREE_SPIN_VISIBILITY" ]
     *   }
     * }
     */
    export class SetUIVisibilityBehaviorConfig extends ActivateOnMessageBehaviorConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * We currently don't need any extra config beyond the base message-list.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register this factory so configs can reference `"type": "setUIVisibility"`.
    BehaviorManager.registerFactory(
        new BehaviorFactory( SetUIVisibilityBehaviorConfig, SetUIVisibilityBehavior, "setUIVisibility" )
    );
}
