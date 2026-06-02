/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Handles the display of the tutorial panel
     */
    export class TutorialTask extends Zen.BaseTask<TutorialTaskConfig> {

        /**
         * Creates a new TutorialTask.
         * @param config The configuration to use for this task.
         */
        public constructor( config: TutorialTaskConfig ) {
            super( config.name, config );
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * Starts this task.
         * @param onComplete Callback that can be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {
            this.clear();

            const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            let hasTutorial: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TUTORIAL );

            if ( !Zen.ArrayUtilities.contains( this._config.allowedStates, gameState ) ) {
                hasTutorial = false;
            }

            // Show mobile tutorial
            // These actions are holding up the StartGame task and should be reworked so that they complete immediately. -DH
            if ( hasTutorial ) {
                this.add( new Zen.MessagePostAction( "SHOW_TUTORIAL_PANEL", undefined, true ) );
                this.add( new Zen.HandleDelayAndMessageAction( "TUTORIAL_PANEL_FADE", 5 ) );
            } else {
                this.add( new Zen.MessagePostAction( "HIDE_TUTORIAL_PANEL", undefined, true ) );
            }

            // Complete
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }
    }
}