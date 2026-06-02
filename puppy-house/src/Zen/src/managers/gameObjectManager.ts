
module Zen {

    /**
     * Manages game object factories and initial load.
     */
    export class GameObjectManager {

        private static _factories: Dictionary<IGameObjectFactory> = {};

        /**
         * Creates a new game object manager. This is private so that it adheres to the 
         * singleton pattern.
         */
        private constructor() {
        }

        /**
         * Registers a game object factory with this game object manager.
         * @param factory The factory instance to be registered.
         */
        public static registerFactory( factory: IGameObjectFactory ): void {
            if ( GameObjectManager._factories[factory.objectType] !== undefined ) {
                throw new Error( "Duplicate gameObject registration : " + factory.objectType );
            }
            GameObjectManager._factories[factory.objectType] = factory;
        }

        /**
         * Attaches objects loaded from the provided configuration to the provided root object.
         * @param configuration The JSON-formatted configuration.
         * @param rootObject The root game object to attach all other objects to.
         * @param autoInitAndLoad (Optional) Whether to auto-initialize() and load() the created objects. Defaults to false.
         * @returns A collection of game objects created from configuration.
         */
        public static attachObjectsFromConfiguration( configuration: any, rootObject: IGameObject, autoInitAndLoad: boolean = false ): IGameObject[] {
            if ( configuration.scene !== undefined && configuration.scene.objects !== undefined ) {
                let configSection = configuration.scene.objects;
                return this.createObjects( configSection, rootObject, autoInitAndLoad );
            }
            return undefined;
        }

        /**
         * Attaches a single object loaded from the provided configuration to the provided root object.
         * @param configuration The JSON-formatted configuration.
         * @param rootObject The root game object to attach all other objects to.
         * @param autoInitAndLoad (Optional) Whether to auto-initialize() and load() the created object. Defaults to false.
         * @returns The game object created from configuration.
         */
        public static attachObjectFromConfiguration( objectConfiguration: any, rootObject: IGameObject, autoInitAndLoad: boolean = false ): IGameObject {
            if ( objectConfiguration !== undefined ) {
                return this.createObjects( [objectConfiguration], rootObject, autoInitAndLoad )[0];
            }
            return undefined;
        }

        private static createObjects( configSection: any, parentObject: IGameObject, autoInitAndLoad: boolean = false ): IGameObject[] {
            const createdObjects: IGameObject[] = [];
            for ( let o of Object.keys( configSection ) ) {
                let objConfig = configSection[o];

                // If there are creation conditionals for this GO in config and it fails,
                // Then stop the creation of this object and its config and move on.
                if ( Utilities.exists( ( objConfig as IGameObjectConfig ).creationConditions ) ) {
                    const creationConditional = new Conditional( ( objConfig as IGameObjectConfig ).creationConditions );
                    if ( !creationConditional.evaluate() ) {
                        continue;
                    }
                }

                let obj: IGameObject;

                if ( GameObjectManager._factories[objConfig.type] !== undefined ) {
                    obj = GameObjectManager._factories[objConfig.type].getObject( objConfig );
                } else {
                    obj = GameObjectManager._factories["GameObject"].getObject( objConfig );
                }

                if ( obj === undefined ) {
                    throw new Error( "Game Object Manager was unable to get an object from the factory: '" + objConfig.type + "'" );
                }

                // Add child game objects if there are any
                if ( objConfig.children !== undefined ) {
                    GameObjectManager.createObjects( objConfig.children, obj );
                }

                // If in a child, parent it.
                if ( parentObject !== undefined ) {
                    parentObject.addChild( obj );

                    // Load the object immediately if asked to and the parent is loaded.
                    // If the parent isn't loaded it will call initialize() and load() on its children once it loads.
                    if ( autoInitAndLoad && parentObject.isLoaded ) {
                        obj.initialize( Zen.Engine.components, Zen.Engine.behaviors );
                        obj.load();
                    }
                } else {
                    throw new Error( "GameObjectManager::createObjects() - No parent object defined!" );
                }

                createdObjects.push( obj );
            }

            return createdObjects;
        }
    }
}