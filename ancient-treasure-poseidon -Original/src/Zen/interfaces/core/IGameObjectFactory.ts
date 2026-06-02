
module Zen {

    /**
     * Represents an interface for game object factories.
     */
    export interface IGameObjectFactory {

        /**
         * The type of GameObject created by this factory.
         */
        readonly objectType: string;

        /**
         * Returns a game object created by this factory from the provided configuration.
         * @param configuration The configuration from which to extract game object.
         */
        getObject( configuration: any ): IGameObject;
    }
}