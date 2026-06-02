/// <reference path="gameStateManager.ts" />
/// <reference path="gameStateData.ts" />

module Zen {
    /**
     * Data container for game state manager, instantiated as a singleton separate from the
     * actual GameStateManager so that the latter can remain a true static.
     */
    class GameStateProvider extends BaseSubscribable implements IDataContainer {

        /**
         * The name of the data container
         */
        public readonly name: string = "GameStateProvider";

        /**
         * Create the GameStateProvider singleton
         */
        public constructor() {
            super();
            GameStateManager.initialize();
        }

        /**
         * Gets a value using the provided property name and parameter.
         * @param propertyName The name of the property to get.
         * @param param The parameter to be used when getting.
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            if ( propertyName !== undefined ) {
                if ( propertyName.indexOf( GameStateData.STATE + ":" ) === 0 ) {
                    value = GameStateManager.getState( propertyName.substr( GameStateData.STATE.length + 1 ) );
                } else {
                    switch ( propertyName ) {
                        case GameStateData.STATE:
                            value = GameStateManager.getState( param );
                            break;
                        case GameStateData.GET_ALL:
                            value = GameStateManager.getAll( Boolean( param ) );
                            break;
                    }
                }
            }

            return value as T;
        }

        /**
         * Sets a value using the provided property name and parameter.
         * @param propertyName The name of the property to be set.
         * @param value The value to set.
         * @param param The parameter to be used when setting.
         */
        public setValue<T>( propertyName: any, value: T, param?: any ): boolean {
            switch ( propertyName ) {
                case GameStateData.STATE:
                    GameStateManager.setState( param, value as any );
                    return true;

                case GameStateData.GET_ALL:
                    throw new Error( `GameStateProvider.setValue: Property is read only : ${propertyName}` );
            }

            return false;
        }
    }

    DataManager.registerContainer( new GameStateProvider() );
}