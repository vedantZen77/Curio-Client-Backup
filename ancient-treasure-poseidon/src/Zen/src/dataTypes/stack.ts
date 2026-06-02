module DataTypes {

    /**
     * A generic representation of a Stack data structure that uses JavaScript arrays under the hood.
     */
    export class Stack<T> {

        private _theStack: T[];

        /**
         * Default constructor. Initializes this stack.
         */
        public constructor() {
            this._theStack = new Array<T>();
        }

        /**
         * Removes the last element in the stack and returns it.
         */
        public pop(): T {
            return this._theStack.pop();
        }

        /**
         * Looks at the last element in the stack without removing it.
         */
        public peek(): T {
            if ( this._theStack.length === 0 ) {
                return undefined;
            }

            return this._theStack[this._theStack.length - 1];
        }

        /**
         * Adds the given item to the end of the stack.
         * @param item
         */
        public push( item: T ) {
            this._theStack.push( item );
        }

        /**
         * Clones the stack and fills it with the orignal members.
         */
        public clone(): Stack<T> {
            let newStack: Stack<T> = new Stack<T>();

            this._theStack.forEach( ( item: T ) => {
                newStack.push( item );
            } );

            return newStack;
        }

        /**
         * Executes a search function to search for an item. Uses the array.some function under the hood.
         * @param searchFunc The search function to check the stack agaisnt.
         * @returns True if the items 
         */
        public search( searchFunc: ( result: T ) => any ): boolean {
            return this._theStack.some( searchFunc );
        }

        /**
         * Executes a find function to search for an item. 
         * @param searchFunc The search function to check the stack agaisnt.
         * @returns The first item found
         */
        public find( searchFunc: ( result: T ) => any ): T {
            let results = this._theStack.filter( searchFunc );
            return ( ( ( results !== undefined ) && ( results.length > 0 ) ) ? results[0] : undefined );
        }

        /**
         * Clears the contents of the stack.
         */
        public clear() {
            this._theStack = new Array<T>();
        }
    }
}