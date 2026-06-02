module Game {

    /**
     * The basic data context for a running task.
     */
    export class TaskContext {

        /**
         * The task configuration for the associated task.
         */
        public readonly taskConfig: Zen.BaseTaskConfig;

        /**
         * The spin result present when the context was gathered.
         */
        public readonly spinResult: Zen.Slots.ISpinResult;

        /**
         * The game state present when the context was gathered.
         */
        public readonly gameState: string;

        /**
         * Creates a new data context for a task.
         * @param taskConfig The config of the task which this pertains to.
         */
        public constructor( taskConfig: Zen.BaseTaskConfig ) {
            this.taskConfig = taskConfig;
            this.spinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            this.gameState = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );

            if ( this.spinResult === undefined ) {
                throw new Error( `Expected a spin result for game state ${this.gameState}, but nothing was returned.` );
            }
        }
    }
}