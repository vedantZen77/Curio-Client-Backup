module Game {
  interface ITweenItemsEntry {
    itemIds?: string[];
    tween: Zen.TweenConfig;
  }

  interface ITweenItemsEntryDictionary {
    onStart: ITweenItemsEntry[];
    onResume: ITweenItemsEntry[];
    onActivate: ITweenItemsEntry[];
    onPrePick: ITweenItemsEntry[];
    onPick: ITweenItemsEntry[];
    onReset: ITweenItemsEntry[];
  }

  export class TweenItemsPickHandler
    extends Zen.BaseSubscribable
    implements Zen.PickBonus.IPickBonusPickHandler
  {
    private _tweenItemEntries: ITweenItemsEntryDictionary = {
      onStart: [],
      onResume: [],
      onActivate: [],
      onPrePick: [],
      onPick: [],
      onReset: [],
    };

    public onPickHandlingComplete: Zen.BaseSignal = new Zen.BaseSignal();

    public type: string = "tweenItemsOnPick";

    public applyParams(params: any): void {
      this.validateAndParseParams(params);
    }

    private validateAndParseParams(params: any): void {
      Zen.assertExists(params.tweenItemEntries, "tweenItemEntries");
      const validKeys = Object.keys(
        this._tweenItemEntries
      ) as (keyof ITweenItemsEntryDictionary)[];
      for (const key of validKeys) {
        const entries = params.tweenItemEntries[key] ?? [];
        this.processTweenEntries(key, entries);
      }
    }

    private processTweenEntries(
      key: keyof ITweenItemsEntryDictionary,
      entries: any[]
    ): void {
      for (const entry of entries) {
        this._tweenItemEntries[key].push({
          itemIds: entry.itemIds,
          tween: new Zen.TweenConfig(entry.tween),
        });
      }
    }

    public onStart(items: Zen.PickBonus.PickBonusItem[]): void {
      if (!Zen.DataManager.getValue<boolean>(Zen.Slots.GameData.IS_REFRESH)) {
        this.applyEntriesToItems(this._tweenItemEntries.onStart, items);
      }
    }

    public onActivate(items: Zen.PickBonus.PickBonusItem[]): void {
      if (Zen.DataManager.getValue<boolean>(Zen.Slots.GameData.IS_REFRESH)) {
        this.applyEntriesToItems(this._tweenItemEntries.onResume, items);
      } else {
        this.applyEntriesToItems(this._tweenItemEntries.onActivate, items);
      }
    }

    public onReset(item: Zen.PickBonus.PickBonusItem): void {
      this.applyEntriesToItems(this._tweenItemEntries.onReset, [item]);
    }

    public onPrePick(item: Zen.PickBonus.PickBonusItem): void {
      this.applyEntriesToItems(this._tweenItemEntries.onPrePick, [item]);
    }

    public onPick(
      item: Zen.PickBonus.PickBonusItem,
      pick: Zen.Slots.IBonusPick,
      immediate?: boolean
    ): void {
      this.applyEntriesToItems(this._tweenItemEntries.onPick, [item]);
      this.onPickHandlingComplete.emit();
    }

    private applyEntriesToItems(
      entries: ITweenItemsEntry[],
      items: Zen.PickBonus.PickBonusItem[]
    ): void {
      for (const item of items) {
        const matchingEntry = Zen.ArrayUtilities.find(
          entries,
          (e) =>
            !Zen.Utilities.exists(e.itemIds) ||
            Zen.ArrayUtilities.contains(e.itemIds, item.itemId)
        );

        if (matchingEntry) {
          Zen.Tween.fromJson(item, matchingEntry.tween);
        }
      }
    }
  }

  Zen.Factory.register(TweenItemsPickHandler, "tweenItemsOnPick");
}
