module Zen {

    /**
     * The configuration class to be used with game object pools.
     */
    export class GameObjectPoolConfig {

        /**
         * The string identifier of this pool. Used a key for the object pools dictionary.
         */
        public name: string;

        /**
         * Indicates if this pool is allowed to grow in size. Default: true
         */
        public allowsGrowth: boolean = true;

        /**
         * the number of initial object instances the pool should create and make available.  Ideally, this number should
         * be the maximum number of objects needed during a single update cycle.
         * Default: 100
         */
        public initialCount: number = 100;

        /**
         * The JSON configuration of the object to be created in this pool.
         */
        public objectConfig: any;

        /**
         * Sets the values of the PoolConfig from same named attributes within the JSON object passed as a parameter.
         * @param jsonConfiguration {any} should be of a data shape similar to IPoolConfig
         */
        public populateFromJson( jsonConfiguration: any ) {
            if ( Utilities.exists( jsonConfiguration.object ) ) {
                this.objectConfig = jsonConfiguration.object;
            } else {
                throw new Error( "Game object pools must have the 'object' configuration defined." );
            }

            if ( Utilities.exists( jsonConfiguration.name ) ) {
                this.name = String( jsonConfiguration.name );
            } else {
                throw new Error( "Game object pools must have a name." );
            }

            if ( Utilities.exists( jsonConfiguration.allowsGrowth ) ) {
                this.allowsGrowth = Boolean( jsonConfiguration.allowsGrowth );
            }

            if ( Utilities.exists( jsonConfiguration.initialCount ) ) {
                this.initialCount = Number( jsonConfiguration.initialCount );
            }
        }
    }
}