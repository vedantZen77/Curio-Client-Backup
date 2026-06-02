module Game {
  /**
   * Triggers cascade anticipation sequence if required, based on cascade result and game state.
   * Completes immediately if there's no anticipation needed.
   */
  export class CascadeAnticipationAction extends Zen.BaseAction {
    private _triggerSuccessiveSymbolHit: boolean = false;
    private _cascadeIndex: number;

    /**
     * Constructor for CascadeAnticipationAction
     * @param cascadeIndex Index of the cascade step
     */
    public constructor(cascadeIndex: number) {
      super();
      this._cascadeIndex = cascadeIndex;
    }

    /**
     * Executes the anticipation action.
     * If anticipation result is missing, completes immediately.
     * Otherwise, triggers anticipation sequence and listens for its completion.
     */
    public execute(): void {
      const anticipationResult = Zen.DataManager.getValue(
        Zen.Slots.GameData.ANTICIPATION_RESULT
      );

      // Exit early if no anticipation is required
      if (anticipationResult === undefined) {
        this.complete();
        return;
      }

      const isInFreeSpins: boolean = Zen.DataManager.getValue(
        General.Data.IS_IN_FREESPINS
      );

      if (isInFreeSpins) {
        // In free spins: Check if top bonus reel has explosion positions
        const bonusReelSpinResult: Zen.Slots.ISpinResult =
          GameUtilities.getBonusMatrixSpinResult();
        const cascade = bonusReelSpinResult.cascades[this._cascadeIndex];

        // Exit if this bonus reel cascade has no explode positions (nothing to anticipate)
        if (cascade.explodePositions.length <= 0) {
          this.complete();
          return;
        }

        // Subscribe to bonus reel cascade anticipation completion
        this.subscribe(
          Anticipation.Notifications
            .ON_BONUS_REEL_CASCADE_ANTICIPATION_COMPLETED,
          this.onAnticipationComplete.bind(this)
        );

        // Check if successive feature symbols landed during this cascade
        this._triggerSuccessiveSymbolHit =
          this.didSuccessiveFeatureSymbolLand(cascade);

        // Trigger anticipation for bonus reel cascade
        Zen.Message.postPriority(
          Anticipation.Operations.DO_BONUS_REEL_CASCADE_ANTICIPATION
        );
      } else {
        // Normal mode anticipation
        this.subscribe(
          Anticipation.Notifications.ON_CASCADE_ANTICIPATION_COMPLETED,
          this.onAnticipationComplete.bind(this)
        );

        // Trigger regular cascade anticipation
        Zen.Message.postPriority(
          Anticipation.Operations.DO_CASCADE_ANTICIPATION
        );
      }
    }

    /**
     * Checks whether more feature symbols landed at the end of the cascade
     * than were present at the start, indicating a successive feature hit.
     * @param cascade The cascade result to analyze
     */
    private didSuccessiveFeatureSymbolLand(
      cascade: Zen.Slots.ICascadeResult
    ): boolean {
      const featureSymbols = GameDataContainer.FEATURE_SYMBOL_NAMES;

      // Count feature symbols at start of cascade
      const startCount = this.countMatchingSymbols(
        cascade.startState,
        featureSymbols
      );

      // Count feature symbols at end of cascade
      const endCount = this.countMatchingSymbols(
        cascade.endState,
        featureSymbols
      );

      // Return true if new symbols landed
      return endCount > startCount;
    }

    /**
     * Utility to count matching feature symbols in a given symbol array
     * @param symbols The array of symbols to search
     * @param matchList List of symbols to count
     */
    private countMatchingSymbols(
      symbols: string[],
      matchList: string[]
    ): number {
      let count = 0;
      for (const symbol of symbols) {
        if (matchList.indexOf(symbol) >= 0) {
          count++;
        }
      }
      return count;
    }

    /**
     * Handler for anticipation completion message.
     * Posts additional hit notification if required.
     * Completes this action.
     * @param message Message object (unused here)
     */
    private onAnticipationComplete(message: Zen.IMessage): boolean {
      if (this._triggerSuccessiveSymbolHit) {
        Zen.Message.postPriority(
          Anticipation.Notifications.ON_BONUS_REEL_CASCADE_ANTICIPATION_HIT
        );
      }

      this.complete();
      return true;
    }
  }
}
