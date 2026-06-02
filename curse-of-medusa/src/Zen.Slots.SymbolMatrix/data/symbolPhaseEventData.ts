module Zen.Slots {

    /**
     * A data structure to hold symbol-specific event data when a symbol
     * phase event occurs.
     */
    export class SymbolPhaseEventData {

        /**
         * The name of the phase event.
         */
        public phaseEventName: string;

        /**
         * The cell affected by this phase.
         */
        public affectedCell: ISymbolMatrixCell;

        /**
         * Creates a new SymbolPhaseEventData.
         * @param phaseEventName The name of the phase event.
         * @param affectedCells The cell affected by this phase event.
         */
        public constructor( phaseEventName: string, affectedCell: ISymbolMatrixCell ) {
            this.phaseEventName = phaseEventName;
            this.affectedCell = affectedCell;
        }
    }
}