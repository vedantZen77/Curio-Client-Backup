module Zen {

    /**
     * A simple data object that defines mixed text token structures.
     */
    export interface IMixedTextTokenDefinition {

        /**
         * The string used to identify an element in the parsed string array as
         * a token of some kind.
         */
        tokenString: string;

        /**
         * The name of a component or attached child object to clone when creating 
         * a game object to insert into a mixed text object any time the tokenString 
         * is found.
         */
        entityName: string;

        /**
         * Any extra padding to add or remove from the sides of the inserted object
         * when positioning it between elements on either side.
         * Defaults to
         * {
         *    bottom: 0
         *    left: 0,
         *    right: 0,
         *    top: 0
         * }
         */
        padding: UIPadding;
    }
}