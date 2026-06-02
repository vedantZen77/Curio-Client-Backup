module Zen {

    /**
     * Interface to identifiable objects that incorporate a name.
     */
    export interface INameable extends IIdentifiable {

        /**
         * The name of the entity. It need not be unique.
         */
        name: string;

        /**
         * The unique name of the entity
         */
        readonly uniqueName: string;

        /**
         * sets name and adds the name to the global registry object used for indexing entities by name
         */
        addName( name: string ): void;

        /**
         * sets name to undefined and removes the entity reference from the global registry object indexed under what the name was.
         */
        removeName(): boolean;
    }

    /**
     * Interface for entities which simply have a name
     */
    export interface INamed {
        /** The name of the entity */
        name: string;
    }
}