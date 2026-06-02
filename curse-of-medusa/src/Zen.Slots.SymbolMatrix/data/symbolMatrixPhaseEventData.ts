module Zen.Slots {

    /**
     * A data structure to hold event-specific data when a symbol
     * matrix phase event occurs.
     */
    export class SymbolMatrixPhaseEventData {

        /**
         * The name of the phase event.
         */
        public phaseEventName: string;

        /**
         * An instance of the matrix from which the event originated.
         */
        public symbolMatrix: ISymbolMatrix;

        /**
         * An array of cells affected by this phase.
         */
        public affectedCells: ISymbolMatrixCell[];

        /**
         * Creates a new SymbolMatrixPhaseEventData.
         * @param phaseEventName The name of the phase event.
         * @param symbolMatrix An instance of the matrix from which the event originated.
         * @param affectedCells An array of cells affected by this phase event.
         */
        public constructor( phaseEventName: string, symbolMatrix: ISymbolMatrix, affectedCells: ISymbolMatrixCell[] ) {
            this.phaseEventName = phaseEventName;
            this.symbolMatrix = symbolMatrix;
            this.affectedCells = affectedCells;
        }
    }
}