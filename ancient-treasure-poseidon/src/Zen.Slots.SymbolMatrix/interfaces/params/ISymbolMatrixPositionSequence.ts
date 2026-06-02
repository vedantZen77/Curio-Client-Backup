module Zen.Slots {

    /**
     * A data structure that represents a sequence at a particular reel strip position.
     */
    export interface ISymbolMatrixPositionSequence {

        /**
         * The reel strip position of this sequence.
         */
        position: number;

        /**
         * The sequence count (length).
         */
        count: number;

    }

}
