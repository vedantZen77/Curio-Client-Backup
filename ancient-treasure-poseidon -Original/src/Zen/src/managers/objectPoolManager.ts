
/// <reference path="../resources/pool/objectPoolTypes.ts" />
/// <reference path="../resources/pool/objectPoolConfig.ts" />
/// <reference path="../resources/pool/objectPool.ts" />

module Zen {
    
    /** A collection of message pools. */
    export type MessagePoolCollection = Dictionary<Resources.ObjectPool<Message>>;

    /**
     * Maintains the globally available object pools defined within gameConfig.json and provides 
     * access to them by name through a public static collection of dictionaries. The pools are 
     * configured from within the gameConfig.json under the "objectPools" attribute.
     */
    export class ObjectPoolManager {

        /**
         * The collection of Message pools available across all levels. Usually there will be only one, 
         * but it may be advantageous to use several different message pools for complex games.
         */
        public static messagePools: Dictionary<Resources.ObjectPool<Message>> = {};

        /**
         * The only thing we know about the default message pool prior to our own config is it's name
         * (if a default has even been specified).  Here is the access to that name from the game configSettings
         * entry of "defaultMessagePool"
         */
        public static defaultMessagePoolStr: string;

        /**
         * Once this manager is populated, if there is a default message pool, this will hold that reference to be
         * used by messaging.
         */
        public static defaultMessagePool: Resources.ObjectPool<Message>;

        /**
         * When sent 
         * @param jsonConfiguration the JSON configuration object. An array of IPoolConfig shaped objects.
         */
        public static populateFromJson( jsonConfiguration: any ) {
            let objectPools: Resources.ObjectPoolConfig[] = jsonConfiguration as Resources.ObjectPoolConfig[];
            for ( let objectPool of objectPools ) {
                // currently only Message supports pools
                switch ( objectPool.poolType ) {
                    case Resources.ObjectPoolTypes.MESSAGE: {
                        let messagePool = new Resources.ObjectPool<Message>( Zen.Message, objectPool );
                        ObjectPoolManager.messagePools[objectPool.name] = messagePool;
                        break;
                    }
                    default: {
                        throw new Error( "ObjectPoolManager::populateFromJson - unsupported object pool type in configuration: '" +
                            objectPool.poolType + "'" );
                    }
                }
            }

            if ( ObjectPoolManager.defaultMessagePoolStr ) {
                ObjectPoolManager.defaultMessagePool = ObjectPoolManager.messagePools[ObjectPoolManager.defaultMessagePoolStr];
            }
        }

        /**
         * Destroy all object pools
         */
        public static destroy(): void {
            for ( let key of Object.keys( ObjectPoolManager.messagePools ) ) {
                let pool = ObjectPoolManager.messagePools[key];
                pool.destroy();
            }
            ObjectPoolManager.messagePools = {};
            ObjectPoolManager.defaultMessagePool = undefined;
        }
    }
}