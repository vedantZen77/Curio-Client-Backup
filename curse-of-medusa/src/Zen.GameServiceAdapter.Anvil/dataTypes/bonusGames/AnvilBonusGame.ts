module Zen.GameServiceAdapter {

  /**
   * Container for bonus game information
   */
  export class AnvilBonusGame implements Zen.Slots.IBonusGame {
    /**
     * The ID of the bonus game
     */
    public id: string;

    /**
     * The current amount won in this bonus game.
     */
    public winAmount: number;

    /**
     * The available item IDs to pick from in this game.
     */
    public items: string[];

    /**
     * The picks that have been made by the user so far.
     * May not exist if no picks have been made yet.
     */
    public picks: Slots.IBonusPick[];

    /**
     * The state of the bonus game
     */
    public state: Zen.Slots.BonusState;

    /**
     * The data as provided in the packet
     */
    public data: any;

    /**
       * Parse the packet data and populate the bonus game object.
       * Delegates to helper methods for each logical block.
       * @param config The ASF configuration
       * @param packetData The raw packet data
       */
    public parse(
      config: AnvilConfiguration,
      id: string,
      packetData: any,
      slotResult: AnvilSlotResult
    ): void {
      this.parseIdAndWinAmount(id, packetData);
      this.parseItemsAndPicks(packetData);
      this.parseBonusState(packetData);
      this.applyProgressiveWinIfEligible(config, slotResult);
      this.data = Utilities.clone(packetData);
    }

    /**
     * Parse the bonus game ID and win amount.
     */
    private parseIdAndWinAmount(id: string, packetData: any): void {
      this.id = packetData.attributes.name ?? id;
      this.winAmount = parseInt(packetData.attributes.win, 10);
    }

    /**
     * Parse the available items and user picks for the bonus game.
     */
    private parseItemsAndPicks(packetData: any): void {
      // Positions may be directly under Bonus, or nested inside a typed response element
      // e.g. Bonus.Positions.Position (legacy) or Bonus.JackpotPickBonusResponseData.Positions.Position
      const bonusNode = packetData.Bonus;
      let positionNode = bonusNode?.Positions?.Position;
      if (!Utilities.exists(positionNode)) {
        // Walk all child keys of Bonus to find any that contain Positions.Position
        for (const key of Object.keys(bonusNode ?? {})) {
          if (key === "Positions" || key === "Session") continue;
          const candidate = bonusNode[key]?.Positions?.Position;
          if (Utilities.exists(candidate)) {
            positionNode = candidate;
            break;
          }
        }
      }

      if (Utilities.exists(positionNode)) {
        // Ensure it's always an array (single element is parsed as an object by the XML parser)
        const positions = Array.isArray(positionNode) ? positionNode : [positionNode];
        this.items = [];
        this.picks = [];
        for (const item of positions) {
          this.items.push(item.attributes.id);
          // The attributes.value field of items is populated with the name of the picked item once it's picked.
          if (
            Utilities.exists(item.attributes.value) &&
            item.attributes.value !== ""
          ) {
            this.picks.push({
              id: item.attributes.id,
              results: [
                {
                  id: item.attributes.value,
                  // Anvil doesn't provide value data on a per-item basis.
                  rawValue: 0,
                  value: 0,
                  credits: 0,
                },
              ],
            });
          }
        }
      }
    }

    /**
     * Parse and set the bonus game state.
     * Uses both the state and pending flag to determine the overall state.
     */
    private parseBonusState(packetData: any): void {
      const state = parseInt(packetData.Session.attributes.state, 10);
      const bonusPending = parseInt(packetData.attributes.pending, 10);
      switch (state) {
        case AnvilBonusState.IN_PROGRESS:
          if (bonusPending) {
            this.state = Zen.Slots.BonusState.STARTING;
          } else {
            this.state = Zen.Slots.BonusState.ACTIVE;
          }
          break;
        case AnvilBonusState.BONUS_COMPLETE:
          this.state = Zen.Slots.BonusState.COMPLETE;
          break;
        default:
          zenDiagnostics.warn(
            "AnvilBonusGame : Unknown state = " + String(state)
          );
          break;
      }
    }

    /**
     * If the bonus game is complete and eligible for progressive wins, add progressive winnings.
     */
    private applyProgressiveWinIfEligible(
      config: AnvilConfiguration,
      slotResult: AnvilSlotResult
    ): void {
      if (
        this.id === slotResult.currentStage &&
        this.state === Zen.Slots.BonusState.COMPLETE &&
        Zen.ArrayUtilities.contains(
          config.featureInfo.bonusesEligibleForProgressiveWins,
          this.id
        )
      ) {
        const slotData = ASFClient.getContainer<AnvilSlotResult>(
          ASFCollection.SLOT_RESULTS
        );
        this.winAmount += slotData.progressiveWin ?? 0;
      }
    }
  }
}