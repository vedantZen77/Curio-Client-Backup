module Game {

    /**
     * Fire off needed analysis for any qualifying anticipations on an individual cascade.
     */
    export class CascadeAnticipationSetupActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The asset sets required to perform anticipation.
         */
        private _requiredAssetSets: string[] = [Game.AssetSetNames.BASE_SECONDARY];

        /**
         * The reel/anticipation group used for this analysis, as defined in slotEvalConfig.json and anticipationConfig.json respectively.
         */
        private _generalAnticipationGroup: string = "general";

        private _bonusAnticipationGroup: string = "bonusReel";

        private _cascadeIndex: number;

        private _bonusCascadeIndex: number;

        /**
         * Constructs a CascadeAnticipationSetupActionBuilder
         */
        public constructor( cascadeIndex: number ) {
            super();

            // For general anticipation analysis, we want to use the entry state to this cascade, so the result of the previous cascade.
            this._cascadeIndex = cascadeIndex - 1;

            // For the retrigger anticipation analysis, use the cascade index that was passed in
            this._bonusCascadeIndex = cascadeIndex;
        }

        /**
         * Destroys this action builder, unloading its resources..
         */
        public destroy(): void {
            super.destroy();
            this._requiredAssetSets = undefined;
        }

        /**
         * End of round handler for base game.
         */
        protected buildOnConditionsPass(): void {

            // Return if anticipation isn't loaded yet.
            for ( const assetSet of this._requiredAssetSets ) {
                if ( !Zen.AssetManager.isAssetSetLoaded( assetSet ) ) {
                    return;
                }
            }

            // Determine what anticipation to analyze for. If in freespin, do the 'bonusReel' retrigger analysis.
            // Otherwise, do the general analysis
            const isInFreeSpins: boolean = Zen.DataManager.getValue( General.Data.IS_IN_FREESPINS );
           
            if ( isInFreeSpins && this._bonusCascadeIndex >= 0 ) {
                // Handle the retrigger anticipation
                // analyze the top symbol group specific anticipation
                let anticipationContext: Zen.Slots.AnticipationContext = {
                    group: this._bonusAnticipationGroup,
                    cascadeIndex: this._bonusCascadeIndex,
                    spinResult: GameUtilities.getBonusMatrixSpinResult()
                };
                this.put( new Zen.Slots.AnticipationAnalysisAction( anticipationContext ) );
            } else if ( !isInFreeSpins && this._cascadeIndex > 0 )  {
                 // Analyze general anticipation cases, unless this was the first cascade after spinning.
                // In that case we use the existent spin anticipation analysis.
                let anticipationContext: Zen.Slots.AnticipationContext = {
                    group: this._generalAnticipationGroup,
                    cascadeIndex: this._cascadeIndex
                };
                this.put( new Zen.Slots.AnticipationAnalysisAction( anticipationContext ) );
            }

            // Handle potential cascade anticipation. Completes immediately if the above anticipation returns no results.
            this.put( new CascadeAnticipationAction( this._bonusCascadeIndex ) );
        }
    }

}