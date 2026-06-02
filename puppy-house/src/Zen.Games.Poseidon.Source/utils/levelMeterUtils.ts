module Game {
  /**
   * Status of a slot in the level meter
   */
  export enum SlotStatus {
    ACTIVE = "active",
    DEACTIVE = "deactive"
  }

  /**
   * Data structure for a slot in the level meter
   */
  export interface SlotData {
    slotNumber: number;
    status: SlotStatus;
    msg: string | null; // Legacy field, kept for compatibility
    multiplierText: string | null; // Multiplier text (e.g., "2x", "3x") or empty when past multiplier levels
    spinsText: string | null; // Spins text (e.g., "+3Spins") - always shows when slot is active at level 3, 6, 9
  }

  const DEFAULT_LEVEL_MESSAGES: string[] = [];

  /**
   * Retrieves and formats level messages from the SelectedFreeSpinMultiplierFamily token.
   * Parses comma-separated values (e.g., "20,30,50,100") and formats them with "x" suffix.
   * Stores the result for persistence across refreshes.
   * @returns Array of formatted messages (e.g., ["20x", "30x", "50x", "100x"]) or stored/fallback messages if token is not available
   */
  function getLevelMessagesFromToken(): string[] {
    try {
      // First, try to get from token
      const rawValue = Zen.DataManager.getValue<any>(
        Zen.Slots.GameServiceData.TOKEN,
        "SelectedFreeSpinMultiplierFamily"
      );

      if (Zen.Utilities.exists(rawValue)) {
        const stringValue =
          typeof rawValue === "string"
            ? rawValue
            : rawValue?.value ?? String(rawValue ?? "");

        if (stringValue) {
          // Parse comma-separated values and format with "x" suffix
          const numbers = stringValue
            .split(/[,\s]+/)
            .map((entry) => Number(entry))
            .filter((value) => !isNaN(value) && value > 0);

          if (numbers.length > 0) {
            const formattedMessages = numbers.map((num) => `${num}x`);
            // Store for persistence (fallback on refresh)
            Zen.DataManager.setValue(
              Game.General.Data.LEVEL_METER_MESSAGES,
              formattedMessages
            );
            return formattedMessages;
          }
        }
      }

      // Token not available - try to use stored value
      const storedMessages = Zen.DataManager.getValue<string[]>(
        Game.General.Data.LEVEL_METER_MESSAGES
      );
      if (Zen.Utilities.exists(storedMessages) && Array.isArray(storedMessages) && storedMessages.length > 0) {
        return storedMessages;
      }
      return DEFAULT_LEVEL_MESSAGES;
    } catch (error) {
      Zen.Diagnostics.warn("getLevelMessagesFromToken: Error retrieving token, trying stored value", error);

      // On error, try stored value
      const storedMessages = Zen.DataManager.getValue<string[]>(
        Game.General.Data.LEVEL_METER_MESSAGES
      );
      if (Zen.Utilities.exists(storedMessages) && Array.isArray(storedMessages) && storedMessages.length > 0) {
        return storedMessages;
      }

      return DEFAULT_LEVEL_MESSAGES;
    }
  }

  function resolveLevelMessages(messages?: string[]): string[] {
    if (Array.isArray(messages) && messages.length > 0) {
      return messages;
    }
    // If messages not provided, try to get from token
    return getLevelMessagesFromToken();
  }

  /**
   * Level meter animation manager
   */
  class LevelMeterAnimationManager {
    private _isAnimating: boolean = false;
    private _currentLevel: number = 0;

    /**
     * Gets whether an animation is currently in progress
     */
    public get isAnimating(): boolean {
      return this._isAnimating;
    }

    /**
     * Gets the current level
     */
    public get currentLevel(): number {
      return this._currentLevel;
    }

    /**
     * Sets the current level
     */
    public set currentLevel(value: number) {
      this._currentLevel = value;
    }

    /**
     * Calculates the start level of the window for a given level
     */
    private getWindowStartLevel(level: number): number {
      if (level <= 9) {
        return 1;
      }
      const shifts = Math.ceil((level - 9) / 3);
      return 1 + shifts * 3;
    }

    /**
     * Checks if all slots in the current window are active
     */
    private areAllSlotsActive(level: number): boolean {
      const startLevel = this.getWindowStartLevel(level);
      const endLevel = startLevel + 8;
      return level === endLevel;
    }

    /**
     * Checks if the window will shift when moving from currentLevel to nextLevel
     */
    private willWindowShift(currentLevel: number, nextLevel: number): boolean {
      const currentStart = this.getWindowStartLevel(currentLevel);
      const nextStart = this.getWindowStartLevel(nextLevel);
      return nextStart > currentStart;
    }

    /**
     * Determines if the battery animation should trigger when moving from currentLevel to nextLevel
     */
    public shouldTriggerBatteryAnimation(currentLevel: number, nextLevel: number): boolean {
      const allSlotsActive = this.areAllSlotsActive(currentLevel);
      const windowWillShift = this.willWindowShift(currentLevel, nextLevel);
      return allSlotsActive && windowWillShift;
    }

    /**
     * Plays the battery animation: discharge (9→1), then partial recharge (1→6), then show actual state
     * @param nextLevel The level to show after animation completes
     * @param onComplete Callback when animation completes
     */
    public playBatteryAnimation(nextLevel: number, onComplete: () => void): void {
      if (this._isAnimating) {
        Zen.Diagnostics.warn("LevelMeterAnimationManager: Animation already in progress, skipping");
        return;
      }

      this._isAnimating = true;

      // Phase 1: Disable 9→1 (discharge)
      let step = 0;
      const disableInterval = setInterval(() => {
        if (step < 9) {
          const slotIndex = 9 - step;
          Zen.Message.postPriority("Config.LevelMeter.Operations.DO_DISABLE_COIN", { slotIndex });
          step++;
        } else {
          clearInterval(disableInterval);

          // Phase 2: Enable 1→6 (partial recharge)
          setTimeout(() => {
            let enableStep = 0;
            const enableInterval = setInterval(() => {
              if (enableStep < 6) {
                const slotIndex = enableStep + 1;
                Zen.Message.postPriority("Config.LevelMeter.Operations.DO_ACTIVATE_COIN", { slotIndex });
                enableStep++;
              } else {
                clearInterval(enableInterval);

                setTimeout(() => {
                  this._isAnimating = false;
                  onComplete();
                }, 1000); // 1 second pause after 1-6 animation completes
              }
            }, 150);
          }, 300);
        }
      }, 100);
    }
  }

  // Singleton instance
  const animationManager = new LevelMeterAnimationManager();

  /**
   * Processes a level value and determines which slots should be active/deactive.
   * Implements a sliding window mechanism where levels 1-9 are shown initially,
   * and as levels exceed 9, the window shifts by 3 levels at a time.
   *
   * @param lvl The current level (1-based)
   * @param msg Array of messages for levels that are multiples of 3 (e.g., ["3x", "4x", "5x", "6x"])
   * @returns Array of 9 SlotData objects representing the current window of slots
   */
  export function processLevel(lvl: number, messages?: string[]): SlotData[] {
    const slots: SlotData[] = new Array(9);
    const rewards = resolveLevelMessages(messages);

    // Debug logging
    Zen.Diagnostics.log(`[LevelMeter] processLevel: level=${lvl}, rewards=[${rewards.join(", ")}]`);

    // Initialize all slots with fixed slotNumbers 1-9
    for (let i = 0; i < 9; i++) {
      slots[i] = {
        slotNumber: i + 1,
        status: SlotStatus.DEACTIVE,
        msg: null,
        multiplierText: null,
        spinsText: null
      };
    }

    let startLevel = 1;
    if (lvl > 9) {
      const shifts = Math.ceil((lvl - 9) / 3);
      startLevel = 1 + shifts * 3;
    }

    // Fill slots based on window [startLevel .. startLevel+8]
    for (let i = 0; i < 9; i++) {
      const levelForSlot = startLevel + i;
      slots[i].status = levelForSlot <= lvl ? SlotStatus.ACTIVE : SlotStatus.DEACTIVE;

      // Only multiples of 3 (levels 3,6,9,...) get messages.
      if (levelForSlot % 3 === 0) {
        const msgIndex = Math.floor(levelForSlot / 3) - 1;
        const multiplierValues: string[] = [];

        // Show multipliers starting from the next one (skip first multiplier)
        // (e.g., coin3 shows 2nd..nth, coin6 shows 3rd..nth, coin9 shows 4th..nth).
        for (let idx = msgIndex + 1; idx < rewards.length; idx++) {
          const value = rewards[idx];
          if (value) {
            multiplierValues.push(value);
          }
        }

        const multiplierText = multiplierValues.length > 0 ? multiplierValues.join(", ") : null;

        // Multiplier text: show the current and upcoming multipliers in this window
        slots[i].multiplierText = multiplierText;

        // Spins text: Always show localized "+3Spins" for slots 3, 6, 9, regardless of active state
        // Use string ID for localization
        slots[i].spinsText = "LevelMeter_SpinsText";

        // Legacy: combine both for backward compatibility
        // Note: msg field is legacy and may not be localized
        slots[i].msg = multiplierText ? `${multiplierText} +3Spins` : "+3Spins";
      }
    }

    return slots;
  }


  /**
   * Updates the level meter coins based on the processed level.
   *
   * @param slots Array of SlotData objects from processLevel()
   * @param slotsToTrail Optional array of 1-based slot indices that should play
   *   a trail animation before activation. Slots active in `slots` but NOT in
   *   this list are activated immediately. When omitted or empty, all active
   *   slots are activated immediately (refresh / first-time path).
   * @param onTrailsComplete Optional callback when all trail animations finish
   */
  export function updateLevelMeterCoins(
    slots: SlotData[],
    slotsToTrail?: number[],
    onTrailsComplete?: () => void
  ): void {
    const trailMap: { [slot: number]: boolean } = {};
    if (slotsToTrail) {
      for (let i = 0; i < slotsToTrail.length; i++) {
        trailMap[slotsToTrail[i]] = true;
      }
    }

    for (const slot of slots) {
      if (slot.status === SlotStatus.ACTIVE) {
        if (trailMap[slot.slotNumber]) {
          // This slot will be activated later by the trail animator
        } else {
          Zen.Message.postPriority("Config.LevelMeter.Operations.DO_ACTIVATE_COIN", { slotIndex: slot.slotNumber });
        }
      } else {
        Zen.Message.postPriority("Config.LevelMeter.Operations.DO_DISABLE_COIN", { slotIndex: slot.slotNumber });
      }

      if (slot.slotNumber % 3 === 0) {
        const multiplierText = slot.multiplierText || "";
        const spinsText = slot.spinsText || "";

        Zen.Message.postPriority("Config.LevelMeter.Operations.UPDATE_COIN_TEXT", {
          slotIndex: slot.slotNumber,
          text: multiplierText,
          value: multiplierText
        });

        Zen.Message.postPriority("Config.LevelMeter.Operations.UPDATE_COIN_SPINS_TEXT", {
          slotIndex: slot.slotNumber,
          text: spinsText,
          value: spinsText
        });
      }
    }

    if (slotsToTrail && slotsToTrail.length > 0) {
      const trailAnimator = LevelMeterTrailAnimator.getInstance();
      trailAnimator.playTrails(slotsToTrail, () => {
        if (onTrailsComplete) {
          onTrailsComplete();
        }
      });
    } else if (onTrailsComplete) {
      onTrailsComplete();
    }
  }



  /**
   * Computes which 1-based slot indices transition from DEACTIVE to ACTIVE
   * when moving from oldLevel to newLevel.
   */
  function computeNewlyActivatedSlots(
    oldLevel: number,
    newLevel: number,
    messages?: string[]
  ): number[] {
    const rewards = resolveLevelMessages(messages);
    const oldSlots = processLevel(oldLevel, rewards);
    const newSlots = processLevel(newLevel, rewards);

    const oldActiveMap: { [slot: number]: boolean } = {};
    for (const s of oldSlots) {
      if (s.status === SlotStatus.ACTIVE) {
        oldActiveMap[s.slotNumber] = true;
      }
    }

    const newlyActivated: number[] = [];
    for (const s of newSlots) {
      if (s.status === SlotStatus.ACTIVE && !oldActiveMap[s.slotNumber]) {
        newlyActivated.push(s.slotNumber);
      }
    }

    return newlyActivated;
  }

  /**
   * Updates the level meter with animation support.
   * Automatically triggers battery animation when all slots are complete and window shifts.
   *
   * @param currentLevel The current level
   * @param nextLevel The next level to transition to
   * @param messages Optional array of messages for levels that are multiples of 3
   */
  export function updateLevelMeterWithAnimation(
    currentLevel: number,
    nextLevel: number,
    messages?: string[]
  ): void {
    if (animationManager.isAnimating) {
      return;
    }

    if (animationManager.shouldTriggerBatteryAnimation(currentLevel, nextLevel)) {
      animationManager.currentLevel = nextLevel;

      animationManager.playBatteryAnimation(nextLevel, () => {
        const rewards = resolveLevelMessages(messages);
        const slots = processLevel(nextLevel, rewards);
        updateLevelMeterCoins(slots);
        animationManager.currentLevel = nextLevel;
      });
    } else {
      const newlyActivated = computeNewlyActivatedSlots(currentLevel, nextLevel, messages);
      const rewards = resolveLevelMessages(messages);
      const slots = processLevel(nextLevel, rewards);

      Zen.Diagnostics.log(
        `[LevelMeterTrail] level ${currentLevel}->${nextLevel}, newlyActivated=[${newlyActivated.join(",")}]`
      );

      updateLevelMeterCoins(
        slots,
        newlyActivated.length > 0 ? newlyActivated : undefined
      );
      animationManager.currentLevel = nextLevel;
    }
  }

  /**
   * Checks if all slots in the window are active and if the level is a multiple of 3.
   * This can be used to trigger special animations or effects when a full window is completed.
   *
   * @param slots Array of SlotData objects from processLevel()
   * @param currentLevel The current level value
   * @returns True if all slots are active and level is a multiple of 3
   */
  export function shouldTriggerWindowCompleteAnimation(slots: SlotData[], currentLevel: number): boolean {
    const allActive = slots.every(slot => slot.status === SlotStatus.ACTIVE);
    return allActive && currentLevel % 3 === 0;
  }

  /**
   * Gets whether an animation is currently in progress
   */
  export function isAnimationInProgress(): boolean {
    return animationManager.isAnimating;
  }
}