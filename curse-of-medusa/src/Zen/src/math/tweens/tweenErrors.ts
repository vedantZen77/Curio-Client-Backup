module Zen {

    /**
     * Thrown when there is an error while configuring a tween behavior. 
     */
    export class InvalidTweenConfigError extends Error {
        public constructor( message: string ) {
            super( message );
            this.name = "InvalidTweenConfig";
        }
    }
}