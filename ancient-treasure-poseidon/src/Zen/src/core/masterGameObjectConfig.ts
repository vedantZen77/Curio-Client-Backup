module Zen {

    /**
     * Represents the configuration for a master game object. Master game objects should never be created explicitly.
     * One static instance is created and maintained by the Engine itself. This should be loaded after game.Load is called
     * in the Engine, since that is when the game.gameConfig, which is passed to this class' constructor, is created.
     */
    export class MasterGameObjectConfig extends GameObjectConfig {

        /**
         * The game configuration.
         */
        public gameConfig: IGameConfig;

        /**
         * Creates a new instance of a master game object configuration.
         * @param gameConfig The game configuration.
         */
        public constructor( gameConfig: IGameConfig ) {
            super();

            if ( gameConfig.masterObject ) {
                this.populateFromJson( gameConfig.masterObject );
            }

            this.gameConfig = gameConfig;
        }

        /**
         * Populates the master game object from the configuration json representing a master game object.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ) {
            super.populateFromJson( jsonConfiguration );
        }
    }
}