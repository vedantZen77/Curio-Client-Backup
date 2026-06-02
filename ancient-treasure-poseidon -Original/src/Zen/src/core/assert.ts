module Zen {

    /**
     * Asserts a condition to be true. If the condition is false, this method causes an error to be thrown with a provided message.
     * @param condition A condition which, if falsey, causes an error to be thrown with a provided message.
     * @param message The message to be included in the thrown error.
     */
    export function assert( condition: any, message: string ): asserts condition {
        if ( !condition ) {
            zenDiagnostics.error( message );
        }
    }

    /**
     * Asserts that an object exists. If it doesn't, this method causes an error to be thrown.
     * @param object An object which, if null or undefined, causes an error to be thrown.
     * @param name The name of the variable that should be reported in the error message.
     * 
     * Note: Could not find a proper "asserts" clause to indicate that object cannot be "null" or "undefined" after
     *   the "assertExists" call.  Experimented with "asserts object is Exclude<any, null | undefined>"
     *   but that still allows the object to be "any", which still implicitly includes "null" and "undefined".
     */
    export function assertExists( object: any, name: string ) {
        Zen.assert( Utilities.exists( object ), `${name} does not exist.` );
    }
}