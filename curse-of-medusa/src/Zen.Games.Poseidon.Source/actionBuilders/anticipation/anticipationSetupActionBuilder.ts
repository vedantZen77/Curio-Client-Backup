module Game {
  /**
   * Builds anticipation analysis and timing updates at the end of a round.
   */
  export class AnticipationSetupActionBuilder extends Zen.BaseActionBuilder {
    private _requiredAssetSets: string[] = [Game.AssetSetNames.BASE_SECONDARY];
    private _anticipationGroup: string = "general";
    protected _roundContext: FinishRoundContext;

    public constructor(roundContext: FinishRoundContext) {
      super();
      this._roundContext = roundContext;
    }

    public destroy(): void {
      super.destroy();
      this._roundContext = undefined;
      this._requiredAssetSets = undefined;
    }

    /**
     * Called when round ends and conditions pass.
     * Ensures assets are loaded, performs anticipation analysis and updates land timings.
     */
    protected buildOnConditionsPass(): void {
      if (!this.areRequiredAssetsLoaded()) return;

      const anticipationContext = this.createAnticipationContext();
      this.put(new Zen.Slots.AnticipationAnalysisAction(anticipationContext));
      this.put(new UpdateAnticipationLandTimingsAction());
    }

    /**
     * Checks if all required asset sets are loaded.
     */
    private areRequiredAssetsLoaded(): boolean {
      for (const assetSet of this._requiredAssetSets) {
        if (!Zen.AssetManager.isAssetSetLoaded(assetSet)) {
          return false;
        }
      }
      return true;
    }

    /**
     * Creates an anticipation context object for analysis.
     */
    private createAnticipationContext(): Zen.Slots.AnticipationContext {
      return {
        group: this._anticipationGroup,
        spinResult: this._roundContext.spinResult,
        symbolListOverride: GameUtilities.getMainReelSymbols("initialState"),
      };
    }
  }
}
