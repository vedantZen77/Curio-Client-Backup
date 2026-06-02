module Game {

    /**
     * The configuration for a finish round task.
     */
    export class FinishRoundTaskConfig extends Zen.Slots.BaseFinishRoundTaskConfig {

        /**
         * The states under which the win cycle must complete before the task continues.
         */
        public waitForCycleStates: GameStates[];

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.waitForCycleStates = jsonConfiguration.waitForCycleStates;
        }
    }

    // Register a factory for this type.
    Zen.TaskManager.registerFactory( new Zen.TaskFactory( FinishRoundTaskConfig, FinishRoundTask, "finishRound" ) );
}