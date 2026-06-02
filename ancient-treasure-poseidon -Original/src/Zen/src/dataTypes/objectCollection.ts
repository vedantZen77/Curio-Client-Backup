module Zen {

    /** A dictionary that maps from string to T. */
    // tslint:disable-next-line: naming-convention interface-name
    export interface Dictionary<T> { [key: string]: T; }

    /** A dictionary that maps from number to T. */
    // tslint:disable-next-line: naming-convention interface-name
    export interface NumericDictionary<T> { [key: number]: T; }

    /** An interface for an object that contains a string id. */
    export interface ICollectionObject {

        /** The id. */
        id: string;
    }

    /**
     * Friendlier interface for "keyed" objects... This is basically an interface for a dictionary where all the elements
     * are of type ICollectionObject.
     */
    export class KeyedObjectCollection<T extends ICollectionObject> {

        private _collection: Dictionary<T> = {};

        /**
         * Add an object to the keyed collection.
         * @param obj The object to add to the collection. If undefined, the key is removed entirely
         */
        public addObject( obj: T ): void {
            if ( obj === undefined ) {
                delete this._collection[obj.id];
            } else {
                this._collection[obj.id] = obj;
            }
        }

        /**
         * Get an object from a keyed collection
         * @param id The ID of the object to get
         * @returns The object from the collection
         */
        public getObject( id: string ): T {
            return this._collection[id];
        }

        /**
         * Removes an object from a keyed collection
         * @param id The ID of the object to remove
         */
        public removeObject( id: string ): void {
            delete this._collection[id];
        }

        /**
         * Checks whether an object exists in the keyed collection
         * @param id The ID of the object to check
         * @returns TRUE if the object exists in the collection
         */
        public exists( id: string ): boolean {
            return ( this._collection[id] !== undefined );
        }

        /**
         * Clear the entire collection
         */
        public clear(): void {
            this._collection = {};
        }

        /**
         * Returns an array of objects in the collection
         * @returns An array of objects from the collection
         */
        public toArray(): T[] {
            let list: T[] = [];
            for ( let i of Object.keys( this._collection ) ) {
                list.push( this._collection[i] );
            }
            return list;
        }
    }

    // TODO: Not sure if we need this... likely not... but you never know. - DF
    /*
    export class GenericCollection extends KeyedObjectCollection<any> implements IConfigurable {

         configureFromJSON( json: any ) {
            for ( let key in json ) {
                json[key].id = key;
                this.addObject( json[key] );
            }
        }
    }
    */
}