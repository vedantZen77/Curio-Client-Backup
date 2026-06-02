module Zen.Slots {

    /** A class that contains specific information to specify the timings of a spinning type of animator. */
    export class SymbolMatrixSpinAnimatorTimings implements ISymbolMatrixAnimatorTimings {

        /** The clock timings for the animator. */
        public clockTimings: Dictionary<Dictionary<number[]>>;

        /**
         * Creates a new SymbolMatrixSpinAnimatorTimings instance. 
         * @param clockTimings 
         */
        public constructor( clockTimings: Dictionary<Dictionary<number[]>> ) {
            this.clockTimings = clockTimings;
        }
    }
}