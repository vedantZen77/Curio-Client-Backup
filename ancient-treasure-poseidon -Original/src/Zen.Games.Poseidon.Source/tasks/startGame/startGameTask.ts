/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * The StartGameTask is called when the game starts and after the intro screen is hidden. It is responsible
     * for standing a game up into its initial state.
     */
    export class StartGameTask extends Zen.BaseTask<StartGameTaskConfig> {

        /**
         * Creates a new StartGameTask.
         * @param config The configuration to use for this task..
         */
        public constructor( config: StartGameTaskConfig ) {
            super( config.name, config );
        }

        /**
         * Starts this task.
         * @param onComplete Callback that can be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {

            this.clear();

            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;
            const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig( gameState );
            const requiredAssetSets: string[] = Zen.LevelManager.getRequiredAssetsFromState( stateLevelInfo, true );

            this.add( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, spinResult.activeMultiplier ) );

            this.add( new Zen.VerifyAssetSetsAction( requiredAssetSets, true ) );

            // Should show base game and ui levels.
            this.add( new Zen.LevelLoadAction( stateLevelInfo.levels ) );

            // Distribute jackpot wheel console bar fields while the console is on and then hide them
            this.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS, undefined, true ) );

            // Update console state
            this.add( new UpdateConsoleStateAction() );

            // Initialize console values
            this.add( new Zen.Slots.InitializeCoinSizeAction() );

            if ( Zen.DataManager.getValue( Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_DISCARD_ICON ) ) {
                this.add( new Zen.MessagePostAction( Zen.Slots.FreeGamesMessage.REMOVE_DISCARD ) );
            }
            if ( Zen.DataManager.getValue( Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_EXPIRATION ) ) {
                this.add( new Zen.MessagePostAction( Zen.Slots.FreeGamesMessage.REMOVE_EXPIRATION ) );
            }

            // Update free spins meter for startup
            this.add( new SetFreeSpinsSpinCountMeterAction() );

            // Restore the main symbol matrix.
            this.add( new Zen.Slots.RestoreSymbolMatrixAction( GameDataContainer.SYMBOL_MATRIX_NAME, spinResult.reelState.symbolList ) );
            this.add( new SetSymbolsToAnimationStateAction( GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );

            // Restore the bonus symbol matrix.
            this.add( new Zen.Slots.RestoreSymbolMatrixAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, GameUtilities.getBonusMatrixSymbols() ) );
            this.add( new SetSymbolsToAnimationStateAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );

            // Hide tutorial at first, show it later
            this.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.HIDE_TUTORIAL_PANEL, undefined, true ) );

            // Start music.
            this.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, undefined, true ) );

            // Intro screen.
            this.add( new Zen.Slots.LoadCompleteAction( Zen.Engine.getConfigSetting<number>( "continueToLoadRemainingDelay" ) ) );

            // Distribute console bar fields while the console is on and then hide them
            this.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS, undefined, false ) );

            // Complete
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }
    }
}