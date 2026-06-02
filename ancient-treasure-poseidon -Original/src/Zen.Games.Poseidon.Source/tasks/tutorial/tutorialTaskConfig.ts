module Game {

    /**
     * The configuration for a tutorial task.
     */
    export class TutorialTaskConfig extends Zen.BaseTaskConfig {

        /**
         * The states the tutorial is allowed to display in.
         */
        public allowedStates: string[];

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.allowedStates = ( jsonConfiguration.allowedStates ?? [GameStates.BASE_GAME] );
        }
    }

    // Register a factory for this type.
    Zen.TaskManager.registerFactory( new Zen.TaskFactory( TutorialTaskConfig, TutorialTask, "tutorial" ) );
}