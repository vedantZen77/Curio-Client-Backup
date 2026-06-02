module Zen {

    /**
     * An action which waits for a level to be loaded. If it is already loaded, it immediately completes.
     */
    export class WaitForLevelLoadedAction extends BaseAction {

        private _name: string;

        /**
         * Creates a new WaitForLevelLoaded action.
         * @param name The level name to wait for.
         */
        public constructor( name: string ) {
            super();
            this._name = name;

            /* DEBUG_START */
            this.debugParams = name;
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): WaitForLevelLoadedAction {
            return new WaitForLevelLoadedAction( jsonConfiguration.levelName );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            if ( LevelManager.levelIsLoaded( this._name ) ) {
                this.complete();
            } else {
                this.subscribe( LevelMessage.LEVEL_LOADED + this._name, this.levelLoaded.bind( this ) );
            }
        }

        /**
         * Callback function for when a level is loaded.
         * @param message The message containing info about the loaded level.
         */
        private levelLoaded( message: IMessage ): boolean {
            this.complete();
            return true;
        }
    }

    ActionManager.registerFactory( WaitForLevelLoadedAction.fromJson, "verifyLevelLoaded" );
}