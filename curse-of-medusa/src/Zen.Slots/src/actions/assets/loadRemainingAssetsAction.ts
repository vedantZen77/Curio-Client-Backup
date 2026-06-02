module Zen.Slots {

    /**
     * Notify AssetManager that game is started. This is used to defer certain assets, like sounds,
     * to load only when the feature screen is gone and the game is ready to play.
     */
    export class LoadRemainingAssetsAction extends BaseAction {

        private static readonly AUTOMATION_TIMER_LOAD_REMAINING: string = "loadRemaining";

        /**
         * Constructs an instance of a LoadRemainingAssetsAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            let loadDelay = Zen.Engine.game.gameConfig.getConfigSetting<number>( "continueToLoadRemainingDelay" );
            if ( ( loadDelay === undefined ) || ( loadDelay <= 0 ) ) {
                loadDelay = 0.01;
            }

            Zen.TimerManager.startUniqueTimer(
                Zen.AssetManager.Messages.LoadRemainingAssets,
                loadDelay,
                () => {
                    Zen.AssetManager.createVirtualAssetSet( Zen.Slots.AssetSetNames.GAME_STARTED, true );
                    Zen.Message.post( Zen.AssetManager.Messages.LoadRemainingAssets );
                    DataManager.setValue<number>(
                        Zen.AutomationProperties.TIMERS,
                        Zen.TimeUtilities.currentTime,
                        LoadRemainingAssetsAction.AUTOMATION_TIMER_LOAD_REMAINING );
                }
            );

            this.complete();
        }
    }
}