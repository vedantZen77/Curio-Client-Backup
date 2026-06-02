/// <reference path="gameObject.ts" />

module Zen {

    /**
     * Represents the configuration for a master game object. Master game objects should never be created explicitly.
     * One static instance is created and maintained by the Engine itself. This should be loaded after game.Load is called
     * in the Engine, since that is when the game.gameConfig, which is passed to this class' constructor, is created.
     * NOTE: This object is not renderable, so trying to attach display or interactive components *will* fail.
     */
    export class MasterGameObject extends GameObject {

        /**
         * Send out a unique message when this master object is loaded. 
         * The master game object is created after initial load so registeringListener to signals will not work as expected while refreshing.
         */
        public static readonly ON_MASTER_OBJECT_LOADED: string = "MasterGameObject:Loaded";

        /**
         * The game configuration.
         */
        public gameConfig: IGameConfig;

        /**
         * Creates a new instance of a master game object configuration.
         * @param gameConfig
         */
        public constructor( config: MasterGameObjectConfig ) {
            super( config );

            this.gameConfig = config.gameConfig;
        }

        /**
         * Loads the game object
         */
        public load() {
            super.load();
            Message.post( MasterGameObject.ON_MASTER_OBJECT_LOADED, this );
        }

        /**
         * Adds a game component to this object. Components are typically added in the level load() method.
         * NOTE: This object is not renderable, so trying to attach display or interactive components *will* fail.
         * @param component The game component to add.
         */
        public addComponent( component: IComponent ): void {

            // Note that audio source components are the exception here, since
            // they *technically* have a display component, but it is never used.
            if ( !( component instanceof AudioSourceComponent ) ) {
                throw new Error( "Components may not be attached to a MasterGameObject since it is never rendered." );
            }

            super.addComponent( component );
        }
    }
}
