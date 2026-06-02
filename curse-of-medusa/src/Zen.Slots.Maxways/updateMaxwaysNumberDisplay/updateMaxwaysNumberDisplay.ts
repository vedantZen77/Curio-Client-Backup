/// <reference path="../interfaces/IMaxwaysInfo.ts" />

module Zen.Slots.Maxways {
  /**
   * // TODO Insert functionality
   */
  export class UpdateMaxwaysNumberDisplayBehavior extends TriggerOnMessageBehavior {
    /**
     * The owning entity of for this behavior, casted as a text component.
     * This behavior must be attached
     */
    private _castedOwner: ITextComponent;

    /**
     * Casted config instance for local references.
     */
    protected _config: UpdateMaxwaysNumberDisplayBehaviorConfig;

    /**
     * Creates a new instance of this behavior using the provided configuration.
     * @param config The configuration to be used for this component.
     */
    public constructor(config: UpdateMaxwaysNumberDisplayBehaviorConfig) {
      super(config);
      this._config = config;
    }

    /**
     * Performs initialization and linking routines on this behavior.
     * @param owner The entity this behavior is attached to.
     * @param components The collection of components to link from.
     * @param behaviors The collection of behaviors to link from.
     * @param other The collection of other entities to link from.
     */
    public initialize(
      owner: IGameEntity,
      components: ComponentDictionary,
      behaviors: BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      // Ensure we're attached to a text component.
      assert(
        this.owner instanceof BaseTextComponent,
        "UpdateMaxwaysNumberDisplayBehavior:: Must be attached to a text component."
      );
      this._castedOwner = this.owner as BaseTextComponent;

      // Subscribe to reset messages.
      this.subscribeToResetMessages();

      // If a final reel index was not manually configured, instead use the highest reel index from the maxways info.
      this.setFinalReelIndexIfNeeded();
    }

    /**
     * Subscribes to the reset messages defined in the configuration.
     */
    private subscribeToResetMessages(): void {
      for (let message of this._config.resetMessages) {
        this.subscribe(message, this.onResetMessage.bind(this));
      }
    }

    /**
     * Sets the final reel index based on the maxways info if it was not manually configured.
     */
    private setFinalReelIndexIfNeeded(): void {
      if (this._config.finalReelIndex === undefined) {
        const maxwaysInfo: GameServiceAdapter.IMaxwaysInfo =
          DataManager.getValue<GameServiceAdapter.IMaxwaysInfo>(
            GameServiceData.FEATURE_INFO,
            "maxwaysInfo"
          );
        this._config.finalReelIndex = maxwaysInfo.mainVisSize.x - 1;
      }
    }

    /**
     * Triggers the behavior of this component.
     * @param userData The user data which can be passed along with the trigger event.
     */
    public trigger(userData: any): void {
      super.trigger(userData);

      // Determine the reel index we should update to.
      let index: number = this.determineReelIndex(userData);

      // If we determine not to update in quick spin, exit.
      if (!this.shouldUpdateForQuickSpin(index)) return;

      // If we determine not to update in quick stop, exit.
      if (!this.shouldUpdateForQuickStop(index)) return;

      // If we determine not to update in turbo spin, exit.
      if (!this.shouldUpdateForTurboSpin(index)) return;

      // Set the attached component text to the new maxways count.
      this.updateDisplay(index);
    }

    /**
     * Determines the reel index based on the user data.
     * @param userData The user data which can be passed along with the trigger event.
     * @returns The reel index to update to.
     */
    private determineReelIndex(userData: any): number {
      // If the parcel is blank, it's a generic update message, so update to the final result.
      if (userData === undefined || ObjectUtilities.isObjectEmpty(userData)) {
        return this._config.finalReelIndex;
      }

      // If the message parcel is a number, use that. Otherwise this should be a matrix animator completion message, so pull the animator index.
      if (typeof userData === "number") {
        return Number(userData);
      } else {
        const animator = userData as Zen.Slots.ISymbolMatrixAnimator;
        const index = animator?.attachedSymbolGroup?.groupIndex;
        return index === undefined || isNaN(index)
          ? this._config.finalReelIndex
          : index;
      }
    }

    /**
     * Determines if the display should be updated for quick spin.
     * @param index The reel index to check.
     * @returns True if the display should be updated, false otherwise.
     */
    private shouldUpdateForQuickSpin(index: number): boolean {
      if (this._config.collapseInQuickSpin) {
        // If we're in quick spin and this is not the final reel, return false.
        const inQuickSpin: boolean = DataManager.getValue<boolean>(
          GameData.DO_QUICK_SPIN
        );
        if (inQuickSpin && index !== this._config.finalReelIndex) {
          return false;
        }
      }
      return true;
    }

    /**
     * Determines if the display should be updated for quick stop.
     * @param index The reel index to check.
     * @returns True if the display should be updated, false otherwise.
     */
    private shouldUpdateForQuickStop(index: number): boolean {
      if (this._config.collapseInQuickStop) {
        // If we're in quick stop and this is not the final reel, return false.
        const inQuickStop: boolean = DataManager.getValue<boolean>(
          GameData.DO_QUICK_STOP
        );
        if (inQuickStop && index !== this._config.finalReelIndex) {
          return false;
        }
      }
      return true;
    }

    /**
     * Determines if the display should be updated for turbo spin.
     * During turbo spin, only update to the final reel index to avoid incorrect intermediate values.
     * @param index The reel index to check.
     * @returns True if the display should be updated, false otherwise.
     */
    private shouldUpdateForTurboSpin(index: number): boolean {
      // Check if turbo spin is active
      const quickSpinAllowed: boolean = DataManager.getValue<boolean>(
        Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
      );
      const turboSpinEnabled: boolean = DataManager.getValue<boolean>(
        Zen.Slots.SystemSettingData.TURBO_SPIN
      );
      const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

      // If we're in turbo spin and this is not the final reel, return false.
      if (isTurboSpin && index !== this._config.finalReelIndex) {
        return false;
      }
      return true;
    }

    /**
     * Updates the display of the maxways count.
     * @param index The reel index to update the display for.
     */
    private updateDisplay(index: number): void {
      const count: number = DataManager.getValue<number[]>(
        MaxwaysData.MAXWAYS_COUNTS
      )[index];
      this._castedOwner.text = String(count);
      this._castedOwner.displayObject.alpha = 1.0;
    }

    /**
     * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
     */
    public clone(): IBehavior {
      return new UpdateMaxwaysNumberDisplayBehavior(this._config);
    }

    /**
     * Listens for messages to trigger the reset of the display.
     * @param message The received message.
     */
    private onResetMessage(message: IMessage): boolean {
      // If we're not fading out, reset the value now.
      if (this._config.resetFadeDuration <= 0) {
        this.resetDisplayValue();
        return true;
      }

      // Start the tween to fade out the text, and callback for the value reset.
      Tween.to(
        this._castedOwner.displayObject,
        this._config.resetFadeDuration,
        { alpha: 0 },
        { onComplete: this.resetDisplayValue.bind(this) }
      );

      return true;
    }

    /**
     * Resets the displayed value of the text element.
     */
    private resetDisplayValue() {
      const resetString: string = this._config.resetToZero ? "0" : "";
      this._castedOwner.text = String(resetString);
    }
  }
}
