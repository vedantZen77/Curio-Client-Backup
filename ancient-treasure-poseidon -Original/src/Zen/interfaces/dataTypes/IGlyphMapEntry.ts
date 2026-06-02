module Zen {

    /**
     * Interface for glyph map entries, which are used by bitmapped fonts
     */
    export interface IGlyphMapEntry {
        /**
         * Array of numeric character codes, for cases where the characters cannot be represented
         * in the text of a JSON file
         */
        codeValues?: number[];

        /**
         * The character string to replace
         */
        code?: string;

        /**
         * The character to swap in so that bitmapped fonts work
         */
        mapping: string;
    }
}