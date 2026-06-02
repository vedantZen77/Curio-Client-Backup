module Zen.Slots {
    /**
     *  Contains data for the symbol lists in the vis area.
     */
    export interface ISymbolLists {

        /**
         * The array of symbols in the vis area before the insert.  For the initial spin, this will be undefined.
         * For cascading reels, after a remove and cascade, this will contain the symbols that are already in the vis
         * area just before new symbols are inserted.  The array is always of the entire vis area, with undefineds
         * where the vis area is currently empty.
         */
        symbolListPreInsert: string[];

        /**
         * The array of symbols in the vis area that are about to insert.  For the initial spin, this will have all the
         * symbols about to insert.  For cascading reels, after a remove and cascade, this will contain only the symbols
         * that are about to insert.  The array is always of the entire vis area, with undefineds where the vis area is
         * currently already occupied.
         */
        symbolListJustInsert: string[];

        // The two arrays above should always be perfectly mutually exclusive for each element.  They should have the same
        // length, and at each index, exactly one of them should have a symbol, and the other should have an undefined.
        // (The exception is that on the initial spin, the first array is itself undefined, and the second array contains
        // no undefineds.)
    }

    /** Contains data for the counts of certain symbols. */
    export interface IScatterCounts {

        /**
         * An array, indexed by symbol group, which contains the number of special symbols (whatever the config is configured
         * to look for) for each group that were in the vis area before the insert (either initial insert, or post-cascade
         * insert).
         */
        symbolCountsPerGroupPreInsert: number[];

        /**
         * An array, indexed by symbol group, which contains the number of special symbols (whatever the config is configured
         * to look for) for each group that are about to insert into the vis area (either initial insert, or post-cascade
         * insert).
         */
        symbolCountsPerGroupJustInsert: number[];

        /**
         * An array, indexed by symbol group, which contains the total number of special symbols that have been seen so far up to
         * and including this group.  All of the symbols that were there pre-insert (even for groups after this one) are considered,
         * but for symbols that are about to insert, only those up to and including this group are considered.
         */
        cumulativeSymbolCountsPerGroupPostInsert: number[];

        /**
         * An array, indexed by symbol group, which contains the total number of groups that contain at least one special symbol
         * that have been seen so far up to and including this group.  All of the symbols that were there pre-insert (even for
         * groups after this one) are considered, but for symbols that are about to insert, only those up to and including this group
         * are considered.
         */
        cumulativeGroupCountsPerGroupPostInsert: number[];
    }
}