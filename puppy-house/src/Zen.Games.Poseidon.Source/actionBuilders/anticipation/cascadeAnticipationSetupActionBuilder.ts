module Game {
  /**
   * Builds anticipation analysis for a specific cascade.
   * Handles both general and freespin (bonus) anticipation setups.
   */
  export class CascadeAnticipationSetupActionBuilder extends Zen.BaseActionBuilder {
    private _requiredAssetSets: string[] = [Game.AssetSetNames.BASE_SECONDARY];
    private _generalAnticipationGroup: string = "general";
    private _bonusAnticipationGroup: string = "bonusReel";
    private _cascadeIndex: number;
    private _bonusCascadeIndex: number;

    /**
     * Constructor receives the current cascade index and prepares relevant indices.
     * - _cascadeIndex: one before current (used for general analysis).
     * - _bonusCascadeIndex: the actual current index (used for bonus analysis).
     */
    public constructor(cascadeIndex: number) {
      super();
      this._cascadeIndex = cascadeIndex - 1;
      this._bonusCascadeIndex = cascadeIndex;
    }

    /**
     * Cleans up internal references.
     */
    public destroy(): void {
      super.destroy();
      this._requiredAssetSets = undefined;
    }

    /**
     * Main execution point after condition check passes.
     * Validates required assets, performs correct anticipation analysis based on game state,
     * and triggers the cascade anticipation action.
     */
    protected buildOnConditionsPass(): void {
      if (!this.areRequiredAssetsLoaded()) return;

      this.buildAnticipationAnalysis();
      this.put(new CascadeAnticipationAction(this._bonusCascadeIndex));
    }

    /**
     * Verifies all required asset sets are loaded before proceeding.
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
     * Builds and adds anticipation analysis actions depending on the current game mode:
     * - If in freespins, analyze retrigger anticipation for top bonus reel.
     * - If in base game and cascade index > 0, analyze general anticipation.
     */
    private buildAnticipationAnalysis(): void {
      const isInFreeSpins: boolean = Zen.DataManager.getValue(
        General.Data.IS_IN_FREESPINS
      );

      if (isInFreeSpins && this._bonusCascadeIndex >= 0) {
        const anticipationContext: Zen.Slots.AnticipationContext = {
          group: this._bonusAnticipationGroup,
          cascadeIndex: this._bonusCascadeIndex,
          //spinResult: GameUtilities.getBonusMatrixSpinResult(),
        };
        this.put(new Zen.Slots.AnticipationAnalysisAction(anticipationContext));
      } else if (!isInFreeSpins && this._cascadeIndex > 0) {
        const anticipationContext: Zen.Slots.AnticipationContext = {
          group: this._generalAnticipationGroup,
          cascadeIndex: this._cascadeIndex,
        };
        this.put(new Zen.Slots.AnticipationAnalysisAction(anticipationContext));
      }
    }
  }
}