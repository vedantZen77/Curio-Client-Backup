/// <reference path="objectPoolConfig.ts" />

module Zen.Resources {

    /**
     * Checks whether the element is initalized and available
     */
    export interface IObjectPoolElement extends Zen.IDestroyable {

        /**
         * Whether or not the element has been initialized
         */
        isElementInitialized: boolean;

        /**
         * Whether or not the element is available
         */
        isElementAvailable: boolean;

        /**
         * Resets this object as if 'new' were called.
         */
        reset(): void;
    }

    /**
     * A generic object pool for the pre-allocated objects.
     * Set the initial size and GC percentage thread pool of the object pool through the constructor.
     * @param elementType The type that was used in the template. It is used to create new instances of pooled elements
     * @param total number - The number of objects to make available in the pool (default 0)
     * @param gcPerc number - The percentage of available entries to trigger garbage collection (default 50)
     */
    export class ObjectPool<T extends IObjectPoolElement> extends BaseSubscribable implements ICollectionObject {

        private _config: ObjectPoolConfig;
        private _timerName: string;

        /**
         * The array of objects
         */
        protected _pool: T[] = [];

        /**
         * The array of objects in use
         */
        protected _inUse: T[] = [];

        /**
         * The total number of objects in pool
         */
        protected _total: number;

        /**
         * The string identifier of the pool - used by aggregators and KeyedObjectCollections (through 'id' accessor) of multiple 
         * pools.
         */
        public readonly id: string;

        /**
         * @param total Total number of objects in pool
         * @param gcPerc Percentage of available entries to trigger garbage collection (default 50)
         * @param growthRate Number of objects to expand the pool by at a time if it is full
         * @example new ObjectPool<Message.SimpleMessage>(Message.SimpleMessage); will cause new Message.Message elements to be created
         * when initializing
         */
        // tslint:disable-next-line: naming-convention
        public constructor( private elementType: new () => T, poolConfig: ObjectPoolConfig ) {
            super();

            this._config = poolConfig;

            this.id = this._config.name;

            this._total = this._config.initialCount;
            if ( ( this._total < 1 ) && ( this._config.growthRate < 1 ) ) {
                throw new Error( "objectPool: An object pool tried to start with a pool size 'total' of " + this._total + " and a 'growthRate' of "
                    + this._config.growthRate + ". Pool sizes must be at least 1 OR the growthRate must be at least 1." );
            }

            for ( let i = 0; i < this._total; i++ ) {
                this._pool.push( this.createNew() );
            }

            // Subscribe to the recycleMessages
            for ( let messageCode of this._config.recycleMessages ) {
                this.subscribe( messageCode, this.onGarbageCheck.bind( this ) );
            }

            if ( this._config.garbageCheckInterval !== undefined ) {
                // Save off a unique timer for this pool. It will be reused.
                this._timerName = Zen.TimerManager.startUniqueTimer( `${this.id}:GCTimer`, this._config.garbageCheckInterval,
                    this.onGarbageCheckTimer.bind( this ) );
            }
        }

        /**
         * Destroys the object pool
         */
        public destroy(): void {
            super.destroy();

            if ( this._inUse !== undefined ) {
                for ( let obj of this._inUse ) {
                    obj.reset();
                }
                this._inUse = undefined;
            }
            if ( this._pool !== undefined ) {
                for ( let obj of this._pool ) {
                    obj.reset();
                }
                this._pool = undefined;
            }
            this._config = undefined;
        }

        /**
         * Grows the pool by num units.
         * @param num - Number of units
         */
        public grow( num: number ): void {
            let i = 0;

            for ( i = 0; i < num; i++ ) {
                this._pool.push( this.createNew() );
            }

            // adjust _total to reflect the additional units
            this._total += num;
        }

        /**
         * Clears the object and moves it to the pool of objects available for use via spawn()
         *
         * @param obj  - T to be cleared and recycled
         */
        public recycle( obj: T ): void {
            // get the index into _inUse that contains the message msg
            let found: boolean = false;
            for ( let ndx = 0; ndx < this._inUse.length; ndx++ ) {
                if ( this._inUse[ndx] === obj ) {
                    obj.reset();
                    // place the cleared message into the pool 
                    this._pool.push( obj );
                    // remove the message from inUse
                    this._inUse.splice( ndx, 1 );
                    // we are done here 

                    found = true;
                    break;
                }
            }

            // Trying to recycle an object that wasn't in the pool to begin with
            if ( !found ) {
                obj.reset();
                this._pool.push( obj );
            }
        }

        /**
         * Returns a fresh object from the pool for use if there is one available
         * @return T instance
         */
        public spawn(): T {
            if ( this._pool.length < 1 ) {

                zenDiagnostics.info( `[${this.id}] ObjectPool::spawn - attempt to spawn a ${this.elementType} from an empty pool causing pool to increase in capacity!` );
                this.grow( this._config.growthRate );
            }

            // Pop an object from the pool onto the end of the _inUse array and return the object that was just pushed in
            let obj: T = ( ( this._pool.length > 0 ) ? this._inUse[this._inUse.push( this._pool.pop() ) - 1] : undefined );
            if ( obj === undefined ) {
                throw new Error( `[${this.id}] Attempted to spawn an object from an ObjectPool that has no available elements and was unable to grow.` );
            } else {
                obj.reset();
            }
            return obj;
        }

        /**
         * based on the percentage value given, this function checks the size of the inUse
         * array against the total pool size.  If the value is greater than the percentage
         * (default of 50%) of the total, it will recycle all _processed_ messages in the _inUse pool
         *
         * @param perc - Percentage of objects in use vs total pool size
         */
        public garbageCheck( perc?: number ): void {
            if ( perc === undefined ) {
                perc = this._config.recyclePercentage;
            }
            if ( ( perc > 99 ) || ( perc < 1 ) ) { // go to default if we have weird or abnormal !(1 - 99) values
                perc = 50;
            }

            let percent = perc / 100.0;
            let test = this._inUse.length / this._total;  // gonna be a number between 0.0 and 1.0
            if ( test > percent ) {  // do our own garbage collection for messages now
                this.GC();
            }
        }

        /**
         * Returns the length of the pool
         */
        public get available(): number {
            return this._pool.length;
        }

        /**
         * Returns the number of objects in use
         */
        public get used(): number {
            return this._inUse.length;
        }

        /**
         * Returns the total number of objects
         */
        public get total(): number {
            return this._total;
        }

        /**
         * Creates a new node of type T
         * @return T object 
         */
        protected createNew(): T {
            // by passing the type of the typescript object as a private variable in the constructor (elementType)
            // we can get around the TypeScript limitation of losing type information of T after transpiling to JavaScript
            // this let's us create new instances of T as long as the type of T is passed when the class is constructed. - JJS
            return new this.elementType();
        }

        /**
         * ObjectPool recycling (garbage collection) whereby all processed messages in the in use queue
         * are returned to the available pool.
         */
        // tslint:disable-next-line: naming-convention
        private GC(): void {
            // create an array of message references of isProcessed messages in the inUse 
            // to be recycled
            let arr: T[] = [];
            let i = 0;

            for ( i = 0; i < this._inUse.length; i++ ) {
                if ( this._inUse[i].isElementAvailable ) {
                    arr.push( this._inUse[i] );
                }
            }

            if ( arr.length > 0 ) {
                /* DEBUG_START */
                zenDiagnostics.info( "* GC: " + String( arr.length ) + " objects recycled" );
                /* DEBUG_END */

                // now let's recycle these dirty messages
                for ( i = 0; i < arr.length; i++ ) {
                    this.recycle( arr[i] ); // should be back into the available pool
                    arr[i] = null; // cleaning up after self here
                }
                // now the array itself
                arr.length = 0;
            }
        }

        private onGarbageCheckTimer(): void {
            this.garbageCheck( this._config.recyclePercentage );

            Zen.TimerManager.stopTimer( this._timerName );
            Zen.TimerManager.startTimer( this._timerName, this._config.garbageCheckInterval, this.onGarbageCheckTimer.bind( this ) );
        }

        private onGarbageCheck( msg: any ): boolean {
            this.garbageCheck();
            return true;
        }
    }
}