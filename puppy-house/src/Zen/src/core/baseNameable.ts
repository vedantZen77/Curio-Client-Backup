/// <reference path="baseIdentifiable.ts" />

module Zen {

    /**
     * Abstract base class for objects that incorporate a name that is recoded in the names registry.
     * Zen.Message utilizes this feature to broadcast to all object instances of a specific name swiftly.
     */
    export abstract class BaseNameable extends BaseIdentifiable implements INameable {

        /**
         * The static dictionary that functions as a registry of instanced named objects by name
         */
        public static names: Dictionary<INameable[]> = {};

        private _name: string;

        /**
         * This is an abstract class. One doesn't construct anything with this. One should only access this through a call to super
         * from a derived class.
         * @param name the name of the object. Recommended to be unique.
         */
        public constructor( name?: string ) {
            super();
            if ( !name ) {
                name = "_id:" + String( this.zenId );
            }

            // Add this to the registry through the static "names" property while also setting the instanced _name property.
            this.addName( name );
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this.removeName();
            super.destroy();
        }

        /**
         * Gets the official name of a Zen entity. It need not be unique, but keep in mind that messages broadcast via name
         * will be sent to ALL object instances of the same name that can receive messages.
         */
        public get name(): string {
            return this._name;
        }

        /**
         * Sets the official name of a Zen entity. It need not be unique, but keep in mind that messages broadcast via name
         * will be sent to ALL object instances of the same name that can receive messages.
         */
        public set name( value: string ) {
            this.addName( value );
        }

        /**
         * Sets and adds the name to the global registry object used for indexing entities by name.
         * @param name The name to be added.
         */
        public addName( name: string ): void {
            if ( !name ) {
                name = "_id:" + String( this.zenId );
                zenDiagnostics.warn( "Object id:" + this.zenId + " attempt to set name to " +
                " nothing (\"\"). Using \"_id:" + this.zenId + "\" instead." );
            }

            if ( this._name === name ) { 

                // Attempting to set an object to it's own name.
                return;
            }

            if ( this._name ) {

                // Names are different, first remove the reference from the name registry
                this.removeName();
            }

            if ( typeof BaseNameable.names[name] === "undefined" ) {
                BaseNameable.names[name] = new Array<INameable>();
            }

            // Add the name reference into the names registry.
            BaseNameable.names[name].push( this );

            // Set this object's private _name.
            this._name = name;
        }

        /**
         * Sets name to undefined and removes the entity reference from the global registry object indexed under what the name was.
         */
        public removeName(): boolean {
            if ( !this._name ) {
                return false;
            }

            let obj = this;
            let names = BaseNameable.names[this._name];
            let name = this._name;

            // Set the object name to undefined.
            this._name = undefined;

            // Remove the object reference from the names registry.
            if ( names ) {
                for ( let i = 0; i < names.length; i++ ) {
                    if ( names[i] === obj ) {
                        names[i] = undefined;
                        names.splice( i, 1 );
                        if ( names.length === 0 ) {
                            delete BaseNameable.names[name];
                        }
                        break;
                    }
                }
                return true;
            } else {
                return false;
            }
        }

        /**
         * Gets the entity's unique name
         */
        public get uniqueName(): string {
            return this._name + ":" + String( this.zenId );
        }
    }
}