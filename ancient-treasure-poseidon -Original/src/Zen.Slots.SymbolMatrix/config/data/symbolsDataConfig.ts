module Zen.Slots {

    /**
     * The data structure of symbolsConfig json file.
     */
    export class SymbolsDataConfig {

        /**
         * A dictionary of lists of configured symbol matrix groups.
         */
        public symbolMatrixGroups: Dictionary<SymbolGroup[]> = {};

        /**
         * The timing configuration for various modes, such as "default", "quick" or "anticipation".
         */
        public symbolMatrixTimingModes: Dictionary<SymbolMatrixModeTimingConfig> = {};

        /**
         * The configurations for various animators.
         */
        public symbolMatrixAnimators: ISymbolMatrixAnimatorConfig[] = [];

        /**
         * Populates this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            // symbolMatrixTimings
            if ( !Zen.Utilities.exists( jsonConfiguration.symbolMatrixTimings ) ) {
                throw new MissingConfigFieldError( this, "symbolsConfig", "symbolMatrixTimings" );
            }
            this.populateTimings( jsonConfiguration.symbolMatrixTimings );

            // SymbolGroups
            this.populateSymbolGroups( jsonConfiguration.symbolMatrixGroups );

            // Animators
            this.populateAnimators( jsonConfiguration.symbolMatrixAnimators );
        }

        /**
         * Populates the timings configuration for all the given modes.
         * @param symbolMatrixTimings The contents of the 'symbolMatrixTimings' object in JSON config.
         */
        private populateTimings( symbolMatrixTimings: any ): void {
            const modeKeys = Object.keys( symbolMatrixTimings );
            for ( let mode of modeKeys ) {
                let modeConfig = new SymbolMatrixModeTimingConfig();
                modeConfig.populateFromJson( symbolMatrixTimings[mode] );
                this.symbolMatrixTimingModes[mode] = modeConfig;
            }
        }

        /**
         * Populates the symbol group configurations.
         * @param allSymbolGroupData The contents of the 'symbolMatrixGroups' object in JSON config.
         */
        private populateSymbolGroups( allSymbolGroupData: any ): void {
            for ( let key of Object.keys( allSymbolGroupData ) ) {
                let symbolGroups: SymbolGroup[] = [];
                this.symbolMatrixGroups[key] = symbolGroups;
                for ( let symbolGroupData of allSymbolGroupData[key] ) {
                    let symbolGroup = new SymbolGroup();
                    symbolGroup.populateFromJson( symbolGroupData );
                    symbolGroups.push( symbolGroup );
                }
            }
        }

        /**
         * Populates the animator configuration for all animator types.
         * @param symbolMatrixAnimators The contents of the 'symbolMatrixAnimators' object in JSON config.
         */
        private populateAnimators( symbolMatrixAnimators: any ): void {
            for ( let animator of symbolMatrixAnimators ) {
                let animatorConfig = Zen.Factory.create<ISymbolMatrixAnimatorConfig>( animator.type, animator );
                this.symbolMatrixAnimators.push( animatorConfig );
            }
        }
    }
}