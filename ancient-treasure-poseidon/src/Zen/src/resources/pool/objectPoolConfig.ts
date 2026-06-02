module Zen.Resources {

    /**
     * Configuration class for object pools defined within a gameConfig.json.
     */
    export class ObjectPoolConfig {

        /**
         * The string identifier of this pool. Used a key for the object pools dictionary.
         */
        public name: string;

        /**
         * The type of object pool this item is meant to intialize. It is a string of the ObjectPoolTypes "enumeration"
         * Default: ObjectPoolTypes.MESSAGE
         */
        public poolType: ObjectPoolTypes = ObjectPoolTypes.MESSAGE;

        /**
         * the number of initial object instances the pool should create and make available.  Ideally, this number should
         * be the maximum number of objects needed during a single update cycle.
         * Default: 100
         */
        public initialCount: number = 100;

        /**
         * The percentage of inUse pool items to total pool size that will trigger a GC
         * recycling event.  This will only happen when the pools garbageCheck method is called.
         * Default: 50
         */
        public recyclePercentage: number = 50;

        /**
         * The message(s) that will cause the recycling check to be called.
         * When the used portion of the pool exceeds the recyclePercentage,
         * the pools garbage collector will be called returning the pool items
         * to the pool for use by subsequent spawns.
         * Default: [ "GAME_FINISH_ROUND" ]
         */
        public recycleMessages: string[] = ["GAME_FINISH_ROUND"];

        /**
         * The amount of time to wait before automatically executing a GC call
         */
        public garbageCheckInterval: number;

        /**
         * The number of objects to grow the pool by if more are requested for spawning than currently exist in the pool.
         */
        public growthRate: number;

        /**
         * Sets the values of the PoolConfig from same named attributes within the JSON object passed as a parameter.
         * @param jsonConfiguration {any} should be of a data shape similar to IPoolConfig
         */
        public populateFromJson( jsonConfiguration: any ) {
            if ( jsonConfiguration.name !== undefined ) {
                this.name = String( jsonConfiguration.name );
            }

            if ( jsonConfiguration.poolType !== undefined ) {
                this.poolType = String( jsonConfiguration.poolType ) as ObjectPoolTypes;
            }

            if ( jsonConfiguration.initialCount !== undefined ) {
                this.initialCount = Number( jsonConfiguration.initialCount );
            }

            if ( jsonConfiguration.recyclePercentage !== undefined ) {
                this.recyclePercentage = Number( jsonConfiguration.recyclePercentage );
            }

            if ( jsonConfiguration.recycleMessages !== undefined ) {
                this.recycleMessages = jsonConfiguration.recycleMessages.slice();
            }
            if ( jsonConfiguration.growthRate !== undefined ) {
                this.growthRate = Number( jsonConfiguration.growthRate );
            }

            if ( jsonConfiguration.garbageCheckInterval !== undefined ) {
                this.garbageCheckInterval = Number( jsonConfiguration.garbageCheckInterval );
            }
        }
    }

}