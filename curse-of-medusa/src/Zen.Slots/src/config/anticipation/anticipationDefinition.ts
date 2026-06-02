module Zen.Slots {

    /**
     * Collection of configuration options for one anticipation sequence
     */
    export class AnticipationDefinition extends BaseConfig {

        /** Required and optional fields to pull from config. */
        private _requiredFields: string[] = ["symbols", "minSymbols", "anticipationType","id"];
        private _optionalFields: string[] = ["requiredLineSymbols", "symbolGroups", "alignmentSymbolGroups", "minReels", "maxSymbols", "appendLineIndex", "maxSymbolGroupsToSearch","requiredSymbolGroupMatches"];
        private _optionalFieldsConditional: string[] = ["conditions"];

        /**
         * The ID of this anticipation
         */
        public id: string;

        /**
         * (Optional) The necessary conditions for the anticipation analysis to pass.
         */
        public conditions: Conditional;

        /**
         * The symbols that make up this anticipation sequence. Anticipation "passed" for each group if ANY of these symbols are contained
         * sequentially along a line (for non-scatter anticipations) or anywhere in the symbol group (for scatter anticipations).
         */
        public symbols: string[];

        // TODO: There are a few items that are payline sequence only. There may be some reel items that are bound to it also.
        // It would be nice to clean up this approach and separate those definitions outside of this.
        // Once reel anticipation is working, revisit this
        /**
         * Required symbols that make up this anticipation sequence. As opposed to the above symbol list which acts as an "or" (any of them
         * pass as a valid anticipation symbol), at least one instance of each of these symbols MUST be contained in the symbol sequence for
         * it to successfully pass as an anticipation sequence.
         *
         * e.g. { symbols: ["Low1", "Wild"], requiredSymbols: ["Wild"] } will pass for a sequential sequence of mixed Low1s and Wilds or a
         * sequential sequence of just Wilds, but not for a sequential sequence of just Low1s as Wild is a required symbol.
         *  Ignored in scatter and reel anticipation definitions.
         *
         * This array is cloned and used upon each payline's analysis, and each time an instance of a required symbol is encountered in the
         * line the first instance of that symbol name is removed from the cloned array. This also allows you to, if desired, include a symbol
         * name in this array X times to required X instances of it to occur on the line (e.g. ["Wild", "Wild"] would require two "Wild"s)
         */
        public requiredLineSymbols: string[];

        /**
         * (Optional) Array of symbol groups that are to be used in the evaluation.
         * If not provided, will use the evaluation's group list
         */
        public symbolGroups?: string[];

        /**
         * What type of anticipation does this definition represent
         */
        public anticipationType: AnticipationType;

        /**
         * TRUE if the symbols must be sequential, starting from the first reel.
         * FALSE if the symbols can be anywhere
         */
        public isLeftToRight: boolean = false;

        /**
         * TRUE if the symbols must be aligned at the same height on each reel
         * FALSE if the symbols can be at any vertical position
         * Useful for mega symbols
         */
        public requiresAlignment?: boolean = false;

        /**
         * (Optional) Array of symbol groups that need to be aligned with one another if requiresAlignment is TRUE
         * If not provided, will use symbolGroups or the evaluation's group list
         */
        public alignmentSymbolGroups?: string[];

        /**
         * Minimum number of reels that need symbols in order to anticipate
         */
        public minReels: number;

        /**
         * Minimum number of symbols to anticipate
         */
        public minSymbols: number;

        /**
         * Maximum number of symbols to anticipate
         */
        public maxSymbols: number;

        /**
         * (Optional) Whether to append the index of the anticipating line to the anticipation state name.
         * Defaults to false. Ignored in scatter and reel anticipation definitions.
         */
        public appendLineIndex?: boolean = false;

        /**
         * (Optional) How many symbol groups to search. Reel Anticipation Only.
         */
        public maxSymbolGroupsToSearch: number;

        /**
         * (Optional) Requires listed symbol groups to meet the minSymbol/maxSymbol requirement for anticipation to happen.  Reel Anticipation Only.
         */
        public requiredSymbolGroupMatches?: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFieldsConditional,
                ( fieldValue ) => new Conditional( fieldValue ) );
                
            this.isLeftToRight = Boolean( jsonConfiguration.isLeftToRight );
            this.requiresAlignment = Boolean( jsonConfiguration.requiresAlignment );

            // Make sure minReels is defaulted for Reel Anticipation
            if ( this.anticipationType === AnticipationType.REEL && !Zen.Utilities.exists( this.minReels ) ) {
                this.minReels = 1;
            }
        }
    }
}