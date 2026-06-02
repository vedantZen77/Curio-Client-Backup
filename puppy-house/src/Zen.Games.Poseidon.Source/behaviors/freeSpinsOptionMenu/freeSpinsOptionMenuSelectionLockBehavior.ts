/// <reference path="../../../Zen/src/behaviors/baseBehavior.ts" />
/// <reference path="../../data/gameDataContainer.ts" />

module Game {
  /**
   * Configuration for FreeSpinsOptionMenuSelectionLockBehavior.
   * (Must be a concrete class for BehaviorFactory registration.)
   */
  export class FreeSpinsOptionMenuSelectionLockBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Locks the FreeSpins choice menu after the first selection:
   * - Plays the selected button's "Over" animation immediately.
   * - Disables the shared hit area and all option buttons to prevent repeated clicks (and overlapping SFX).
   * - Re-enables input when the menu is shown again.
   */
  export class FreeSpinsOptionMenuSelectionLockBehavior extends Zen.BaseBehavior {
    private _locked: boolean = false;

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      this.subscribe(
        "Game.FreeSpinsOptionMenu.Operations.SHOW",
        this.onMenuShow.bind(this)
      );
      this.subscribe(
        "Game.FreeSpinsOptionMenu.Operations.HIDE",
        this.onMenuHide.bind(this)
      );
      this.subscribe(
        "Game.FreeSpinsOptionMenu.Notifications.ON_OPTION_SELECTED",
        this.onOptionSelected.bind(this)
      );
    }

    public clone(): Zen.IBehavior {
      return new FreeSpinsOptionMenuSelectionLockBehavior(this._config);
    }

    private onMenuShow(msg?: Zen.IMessage): boolean {
      this._locked = false;
      this.setOptionInputEnabled(true);
      return false;
    }

    private onMenuHide(msg?: Zen.IMessage): boolean {
      this._locked = false;
      // Leave disabled on hide to avoid stray clicks during transitions.
      this.setOptionInputEnabled(false);
      return false;
    }

    private onOptionSelected(msg: Zen.IMessage): boolean {
      if (this._locked) {
        // Consume duplicates so they don't keep cascading.
        return true;
      }

      const pickIndex = this.extractPickIndex(msg);
      if (pickIndex === undefined || pickIndex < 0 || pickIndex > 7) {
        return false;
      }

      this._locked = true;

      // Play the selected "Over" immediately on click.
      this.playOverAnimation(pickIndex);

      // Mark inactive so keyboard behavior stops responding too.
      Zen.DataManager.setValue<boolean>(Game.FreeSpinsOptionMenu.Data.ACTIVE, false);

      // Disable input so further pointer clicks don't post ON_OPTION_SELECTED again.
      this.setOptionInputEnabled(false);

      return false;
    }

    private extractPickIndex(msg: Zen.IMessage): number {
      if (msg?.parcel !== undefined) {
        if (typeof msg.parcel === "number") {
          return msg.parcel;
        }
        if (
          typeof msg.parcel === "object" &&
          msg.parcel !== null &&
          "pickIndex" in msg.parcel
        ) {
          const parsed = parseInt((msg.parcel as any).pickIndex, 10);
          if (!isNaN(parsed)) {
            return parsed;
          }
        }
      }

      if (msg?.from?.name) {
        const match = msg.from.name.match(/freeSpinsOptionMenu_Btn_(\d+)/);
        if (match?.[1]) {
          const parsed = parseInt(match[1], 10);
          if (!isNaN(parsed)) {
            return parsed;
          }
        }
      }

      return undefined;
    }

    private playOverAnimation(index: number): void {
      const componentName = `freeSpinsOptionMenu_Selection_${index}`;
      let component: Zen.SpineAnimationComponent;

      for (const level of Zen.LevelManager.getActiveLevels()) {
        component = level.getComponentByName<Zen.SpineAnimationComponent>(
          componentName
        );
        if (component !== undefined) {
          break;
        }
      }

      if (component === undefined) {
        return;
      }

      if (!component.hasAnimation("Over")) {
        return;
      }

      // Non-looping, immediate.
      component.findAndPlay("Over", false, undefined, 0);
    }

    private setOptionInputEnabled(enabled: boolean): void {
      // Disable the shared hit area first (all buttons reference it).
      this.setHitAreaEnabled(enabled);

      // Also disable the buttons themselves (belt-and-suspenders).
      for (let i = 0; i < 8; i++) {
        this.setButtonEnabled(i, enabled);
      }
    }

    private setHitAreaEnabled(enabled: boolean): void {
      // The hit area is a display component used by all 8 buttons.
      // Depending on engine implementation, it might be a component or a game object;
      // we attempt to toggle common flags safely.
      const hitAreaName = "freeSpinsOptionMenu_HitArea";

      // Try as component first.
      let component: any;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        component = level.getComponentByName<any>(hitAreaName);
        if (component !== undefined) {
          break;
        }
      }
      if (component !== undefined) {
        if ("interactive" in component) {
          component.interactive = enabled;
        }
        if ("isEnabled" in component) {
          component.isEnabled = enabled;
        }
        if ("isActive" in component) {
          component.isActive = enabled;
        }
      }

      // Try as object as well.
      let obj: any;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        obj = level.getObject(hitAreaName) as any;
        if (obj !== undefined) {
          break;
        }
      }
      if (obj !== undefined) {
        if ("interactive" in obj) {
          obj.interactive = enabled;
        }
        if ("isEnabled" in obj) {
          obj.isEnabled = enabled;
        }
        if ("isActive" in obj) {
          obj.isActive = enabled;
        }
      }
    }

    private setButtonEnabled(index: number, enabled: boolean): void {
      const buttonName = `freeSpinsOptionMenu_Btn_${index}`;
      let button: any;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        button = level.getObject(buttonName) as any;
        if (button !== undefined) {
          break;
        }
      }
      if (button === undefined) {
        return;
      }

      if ("isEnabled" in button) {
        button.isEnabled = enabled;
      }
      if ("isActive" in button) {
        button.isActive = enabled;
      }
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      FreeSpinsOptionMenuSelectionLockBehaviorConfig,
      FreeSpinsOptionMenuSelectionLockBehavior,
      "freeSpinsOptionMenuSelectionLockBehavior"
    )
  );
}

