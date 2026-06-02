/// <reference path="../managers/gameObjectManager.ts" />

module Zen {

    /**
     * A factory for creating standard game objects.
     */
    export class GameObjectFactory<T extends GameObjectConfig, U extends GameObject> implements IGameObjectFactory {

        /**
         * Represents a reference to an object config class constructor via a function definition of the same data shape/signature
         */
        protected _configClass: new ( rawConfig?: any ) => T;

        /**
         * Represents a reference to an object class constructor via a function definition of the same data shape/signature
         */
        protected _objectClass: new ( parsedConfig: T ) => U;

        /**
         * The string to use in configuration to denote that this factory should be used for creating the configured object(s).
         */
        protected _objectType: string = "GameObject";

        /**
         * Represents whether or not this factory instance will create objects from configs without an explicitly defined "type" field.
         */
        protected _acceptUndefined: boolean;

        /**
         * 
         * @param configClass A reference to an object config class which will be dynamically instantiated by this factory to create object definitions.
         * @param objectClass A reference to an object class which will be dynamically instantiated by this factory when creating object instances.
         * @param objectType The string which should be used in configuration to denote that this factory instance should be used.
         * @param acceptUndefined Whether or not this game object factory will create instances from configs without an explicitly defined "type" field.
         */
        public constructor( configClass: new ( rawConfig?: any ) => T, objectClass: new ( parsedConfig: T ) => U,
            objectType: string, acceptUndefined: boolean = false ) {
            this._configClass = configClass;
            this._objectClass = objectClass;
            this._objectType = objectType;
            this._acceptUndefined = acceptUndefined;
        }

        /**
         * Gets the type of GameObject created by this factory.
         */
        public get objectType(): string {
            return this._objectType;
        }

        /**
         * Returns a game object created by this factory from the provided configuration.
         * @param configuration The configuration from which to extract the game object.
         */
        public getObject( objConfig: any ): IGameObject {

            // NOTE: This base game object factory also handles type not being defined.
            if ( ( objConfig.type === undefined && this._acceptUndefined ) || String( objConfig.type ).toLowerCase() === this._objectType.toLowerCase() ) {
                const config = new this._configClass();
                config.populateFromJson( objConfig );
                return new this._objectClass( config );
            }

            throw new Error( "Invalid type configured when creating game object. " + objConfig.name );
        }
    }

    // Auto-register this factory.
    GameObjectManager.registerFactory( new GameObjectFactory( GameObjectConfig, GameObject, "GameObject", true ) );
}
