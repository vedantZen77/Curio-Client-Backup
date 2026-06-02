module Zen.Slots {

    /** A class that contains specific information to specify the timings of a cascading type of animator. */
    export class SymbolMatrixCascadingAnimatorTimings implements ISymbolMatrixAnimatorTimings {
        
        /** The delay before the animator should be started. */
        public delay: number;

        /** The duration of the animation once it has been started. */
        public duration: number;

        public constructor( delay: number, duration: number ) {
            this.delay = delay;
            this.duration = duration;
        }
    }
}