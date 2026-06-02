module Zen.Slots {

    /** Class for holding parameters for looping through a single dimension of a symbol matrix grid in a configurable manner */
    export class SymbolMatrixGridLoopParams {

        /** The index to start at for this coordinate */
        public start: number;

        /** The index to end at for this coordinate. It should be one past the last desired index */
        public end: number;

        /** The step amount (1 or -1 to indicate the direction) */
        public step: number;

        public constructor( start: number, end: number, step: number ) {
            this.start = start;
            this.end = end;
            this.step = step;
        }
    }
}