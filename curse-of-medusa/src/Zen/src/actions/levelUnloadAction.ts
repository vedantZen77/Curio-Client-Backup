module Zen {

    /**
     * Triggers level unloading based on what is passed in the constructor.
     * This action completes immediately.
     */
    export class LevelUnloadAction extends BaseAction {

        private _unloadLevelNames: string[];

        /**
         * Creates a new level unload action.
         * @param unloadLevelNames The names of the levels to be unloaded.
         */
        public constructor( unloadLevelNames: string[] ) {
            super();
            this._unloadLevelNames = unloadLevelNames;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = unloadLevelNames;
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): LevelUnloadAction {
            return new LevelUnloadAction( ArrayUtilities.wrapAsArray( jsonConfiguration.levelNames ) );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            // Actually trigger the loads. This should be done after the subscriptions above
            // to avoid any potential race conditions on level load.
            let levelChangeParcel = new Zen.LevelInfoParcel( this._unloadLevelNames );
            Message.post( LevelMessage.UNLOAD, levelChangeParcel );

            this.complete();
        }
    }

    ActionManager.registerFactory( LevelUnloadAction.fromJson, "unloadLevels" );
}
