module Game {

    /**
     * Fire off needed analysis for and timing updates for any qualifying anticipations
     */
    export class AnticipationSetupActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The asset sets required to perform anticipation.
         */
        private _requiredAssetSets: string[] = [Game.AssetSetNames.BASE_SECONDARY];

        /**
         * The reel/anticipation group used for this analysis, as defined in slotEvalConfig.json and anticipationConfig.json respectively.
         * NOTE: general is the only group in this game at this time.
         */
        private _anticipationGroup: string = "general";

        /**
         * The info describing the completing round.
         */
        protected _roundContext: FinishRoundContext;

        /**
         * Constructs an AnticipationSetupActionBuilder
         * @param roundContext The finish round context information
         */
        public constructor( roundContext: FinishRoundContext ) {
            super();
            this._roundContext = roundContext;
        }

        /**
         * Destroys this action builder, unloading its resources..
         */
        public destroy(): void {
            super.destroy();
            this._roundContext = undefined;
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

            // Analyze anticipation cases.
            const anticipationContext: Zen.Slots.AnticipationContext = {
                group: this._anticipationGroup,
                spinResult: this._roundContext.spinResult,
                symbolListOverride: GameUtilities.getMainReelSymbols( "initialState" )
            };
            this.put( new Zen.Slots.AnticipationAnalysisAction( anticipationContext ) );

            // Update land timings according to above analysis.
            this.put( new UpdateAnticipationLandTimingsAction() );
        }
    }

}