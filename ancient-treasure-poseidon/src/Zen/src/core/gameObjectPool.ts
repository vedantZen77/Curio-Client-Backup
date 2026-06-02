module Zen {

    /**
     * A special object pool which holds pre-initialized game objects incliding their components and behaviours.
     */
    export class GameObjectPool {

        private _rootObject: IGameObject;
        private _poolObject: IGameObject;
        private _config: GameObjectPoolConfig;
        private _objectCount: number = 0;

        /**
         * The string identifier of this pool. Used a key for the object pools dictionary.
         */
        public name: string;

        /**
         * Indicates if this pool is allowed to grow in size. Default: true
         */
        public allowsGrowth: boolean = true;

        /**
         * The number of initial object instances the pool should create and make available. Ideally, this number should
         * be the maximum number of objects needed during a single update cycle. Default: 100
         */
        public initialCount: number = 100;

        /**
         * Creates a new game object pool.
         * @param config The configuration to be used for this pool.
         * @param rootObject The root object this pool will exist under.
         */
        public constructor( config: GameObjectPoolConfig, rootObject: IGameObject ) {
            this.name = config.name;
            this.allowsGrowth = config.allowsGrowth;
            this.initialCount = config.initialCount;
            this._rootObject = rootObject;
            this._config = config;

            // Create the pool game object, which is the container holding everything in the pool.
            let poolObjectConfig = new GameObjectConfig();
            poolObjectConfig.name = `gameObjectPool_${this.name}`;
            poolObjectConfig.isVisible = false;
            poolObjectConfig.isActive = false;
            this._poolObject = new GameObject( poolObjectConfig );
            this._rootObject.addChild( this._poolObject );
        }

        /**
         * Performs initialization routines on this game object pool. This includes populating the pool.
         */
        public initialize(): void {
            for ( let i = 0; i < this.initialCount; ++i ) {
                this.attachObject( i );
            }
        }

        /**
         * Gets the next available object in this pool, furst detaching it from the internal game object in this pool.
         * The resulting game object should be added as a child by the caller of this method.
         */
        public getObject(): IGameObject {
            if ( this._poolObject.children.length === 0 ) {

                // Create new, initialize, load.
                this.attachObject( this._objectCount );
                this._poolObject.children[0].initialize( Zen.Engine.components, Zen.Engine.behaviors );
                this._poolObject.children[0].load();
                this._poolObject.children[0].preupdate();
            }

            // Remove the first child from the pool and return it.
            let obj = this._poolObject.children[0];
            this._poolObject.removeChild( obj, false );
            return obj;
        }

        /**
         * Returns the provided object to this pool. If attached to another object, it is removed automatically.
         * @param object
         */
        public returnObject( object: IGameObject ): void {
            if ( object.getParent() !== undefined ) {
                object.getParent().removeChild( object );
            }

            this._poolObject.addChild( object );
        }

        private attachObject( index: number ): void {

            // Clone the config.
            let jsonConfig: any = { ...( this._config.objectConfig ) };
            jsonConfig.name += `_${index}`;
            GameObjectManager.attachObjectFromConfiguration( jsonConfig, this._poolObject );
            this._objectCount++;
        }
    }
}