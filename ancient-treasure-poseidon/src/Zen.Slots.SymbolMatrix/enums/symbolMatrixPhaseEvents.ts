module Zen.Slots {

    /**
     * Cascade-specific message codes which are sent when the symbol matrix starts or stops 
     * various phases. These are typically sent at the action level, and include a parcel 
     * that contains information about the event itself.
     */
    export enum SymbolMatrixCascadePhaseEvent {

        /** 
         * Sent when the symbol matrix *starts* the insert phase. The insert phase
         * is defined as the state where symbols of the entire matrix area
         * roll in after a new spin.
         */
        INSERT_STARTED = "SymbolMatrixPhase.Insert.Started",

        /** 
         * Sent when the symbol matrix *ends* the insert phase. The insert phase
         * is defined as the state where symbols of the entire matrix area
         * roll in after a new spin.
         */
        INSERT_ENDED = "SymbolMatrixPhase.Insert.Ended",

        /** 
         * Sent when the symbol matrix *starts* the insert *new* phase. The insert new phase
         * is defined as the state where symbols are inserted into the matrix area where
         * empty cells are left from the previous remove and cascade states.
         */
        INSERT_NEW_STARTED = "SymbolMatrixPhase.InsertNew.Started",

        /** 
         * Sent when the symbol matrix *ends* the insert *new* phase. The insert new phase
         * is defined as the state where symbols are inserted into the matrix area where
         * empty cells are left from the previous remove and cascade states.
         */
        INSERT_NEW_ENDED = "SymbolMatrixPhase.InsertNew.Ended",

        /** 
         * Sent when the symbol matrix *starts* the release phase. The release phase
         * is defined as the state where all symbols of the entire matrix area
         * roll out after initiating a new spin.
         */
        RELEASE_STARTED = "SymbolMatrixPhase.Release.Started",

        /** 
         * Sent when the symbol matrix *ends* the release phase. The release phase
         * is defined as the state where all symbols of the entire matrix area
         * roll out after initiating a new spin.
         */
        RELEASE_ENDED = "SymbolMatrixPhase.Release.Ended",

        /** 
         * Sent when the symbol matrix *starts* the remove phase. The remove phase
         * is defined as the state where winning symbols are removed (or shattered),
         * leaving empty spaces for symbols above them to cascade down.
         */
        REMOVE_STARTED = "SymbolMatrixPhase.Remove.Started",

        /** 
         * Sent when the symbol matrix *ends* the remove phase. The remove phase
         * is defined as the state where winning symbols are removed (or shattered),
         * leaving empty spaces for symbols above them to cascade down.
         */
        REMOVE_ENDED = "SymbolMatrixPhase.Remove.Ended",

        /** 
         * Sent when the symbol matrix *starts* the cascade phase. The cascade phase
         * is defined as the state after remove, where symbols which were above removed
         * (and now empty) cells cascade downward to fill the newly-left holes.
         */
        CASCADE_STARTED = "SymbolMatrixPhase.Cascade.Started",

        /** 
         * Sent when the symbol matrix *ends* the cascade phase. The cascade phase
         * is defined as the state after remove, where symbols which were above removed
         * (and now empty) cells cascade downward to fill the newly-left holes.
         */
        CASCADE_ENDED = "SymbolMatrixPhase.Cascade.Ended"
    }

    /**
     * Cascade-specific message codes which are sent when individual symbols start or stop
     * various phases. These are typically sent at the animator level, and include a parcel 
     * that contains information about the event itself.
     */
    export enum CascadeSymbolPhaseEvent {

        /** Sent when the symbol starts the insert phase. */
        SYMBOL_INSERT_STARTED = "SymbolPhase.Insert.Started",

        /** Sent when the symbol ends the insert phase. */
        SYMBOL_INSERT_ENDED = "SymbolPhase.Insert.Ended",

        /** Sent when the symbol starts the insert new phase. */
        SYMBOL_INSERT_NEW_STARTED = "SymbolPhase.InsertNew.Started",

        /** Sent when the symbol ends the insert new phase. */
        SYMBOL_INSERT_NEW_ENDED = "SymbolPhase.InsertNew.Ended",

        /** Sent when the symbol starts the release phase. */
        SYMBOL_RELEASE_STARTED = "SymbolPhase.Release.Started",

        /** Sent when the symbol ends the release phase. */
        SYMBOL_RELEASE_ENDED = "SymbolPhase.Release.Ended",

        /** Sent when the symbol starts the remove phase. */
        SYMBOL_REMOVE_STARTED = "SymbolPhase.Remove.Started",

        /** Sent when the symbol ends the remove phase. */
        SYMBOL_REMOVE_ENDED = "SymbolPhase.Remove.Ended",

        /** Sent when the symbol starts the cascade phase. */
        SYMBOL_CASCADE_STARTED = "SymbolPhase.Cascade.Started",

        /** Sent when the symbol ends the cascade phase. */
        SYMBOL_CASCADE_ENDED = "SymbolPhase.Cascade.Ended"
    }
}