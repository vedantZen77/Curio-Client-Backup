module Game {
  /**
   * A pick bonus handler which plays animations on the target object.
   */
  export class PoseidonPickHandler
    extends Zen.BaseSubscribable
    implements Zen.PickBonus.IPickBonusPickHandler
  {
    private _pipComponentNamesById: Zen.Dictionary<string[]> = {};
    private _pipComponentsById: Zen.Dictionary<Zen.SpineAnimationComponent> =
      {};
    private _pipBones: string[];
    private _pipFillAnimations: string[];
    private _pipsCollectedById: Zen.Dictionary<number> = {};

    private _cometTrailComponentName: string;
    private _cometTrailTweenConfig: Zen.TweenConfig;
    private _activeTweens: Zen.Tween[] = [];

    private _cometTrailColorByResultId: Zen.Dictionary<Zen.Color> = {};
    private _filterResultIds: string[] = [];
    private _initialSkinByComponent: Zen.Dictionary<string>;
    private _messagesOnWinByResultId: Zen.Dictionary<Zen.MessagePackage[]> = {};
    private _messagesOnCompleteByResultId: Zen.Dictionary<
      Zen.MessagePackage[]
    > = {};
    private _postPickSkinByIdThenByComponent: Zen.Dictionary<
      Zen.Dictionary<string>
    > = {};

    public type: string = "poseidonPickHandler";
    public onPickHandlingComplete: Zen.BaseSignal;

    public constructor() {
      super();
      this.onPickHandlingComplete = new Zen.BaseSignal();
    }

    public applyParams(params: any): void {
      this._initialSkinByComponent = params.initialSkinByComponent;

      for (let id of Object.keys(params.resultIdMap)) {
        this._filterResultIds.push(id);

        const resultParams = params.resultIdMap[id];
        this._postPickSkinByIdThenByComponent[id] =
          resultParams.postPickSkinByComponent;
        this._pipComponentNamesById[id] = resultParams.pipComponentNames;
        this._messagesOnWinByResultId[id] = Zen.MessagePackage.fromJsonArray(
          resultParams.messagesOnWin,
          Zen.MessagePostType.POST_PRIORITY
        );
        this._messagesOnCompleteByResultId[id] =
          Zen.MessagePackage.fromJsonArray(
            resultParams.messagesOnComplete,
            Zen.MessagePostType.POST_PRIORITY
          );

        if (resultParams.cometTrailColor) {
          this._cometTrailColorByResultId[id] = Zen.Color.fromString(
            resultParams.cometTrailColor
          );
        }
      }

      this._pipBones = params.pipBones;
      this._pipFillAnimations = params.pipFillAnimations;
      this._cometTrailComponentName = params.cometTrailComponentName;
      this._cometTrailTweenConfig = new Zen.TweenConfig(params.cometTrailTween);

      this.subscribe(
        Zen.BrowserManager.MESSAGE_ORIENTATION_CHANGED,
        this.onOrientationChanged.bind(this)
      );
    }

    public onReset(item: Zen.PickBonus.PickBonusItem): void {
      this._pipsCollectedById = {};
      this.applySkins(item, this._initialSkinByComponent);
    }

    public onPrePick(item: Zen.PickBonus.PickBonusItem): void {
      Zen.Message.postPriority(Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE);
    }

    public onPick(
      item: Zen.PickBonus.PickBonusItem,
      pick: Zen.Slots.IBonusPick,
      immediate?: boolean
    ): void {
      const resultId = this.getResultId(pick);
      this.getPipComponentReference(resultId);

      this.applySkins(item, this._postPickSkinByIdThenByComponent[resultId]);

      this._pipsCollectedById[resultId] =
        (this._pipsCollectedById[resultId] || 0) + 1;

      if (immediate) {
        this.playImmediatePick(resultId);
      } else {
        this.playPickComet(item, pick);
      }

      this.onPickHandlingComplete.emit();
    }

    private playImmediatePick(resultId: string): void {
      const pipComponent = this._pipComponentsById[resultId];
      const pipsCollected = this._pipsCollectedById[resultId];
      pipComponent.findAndPlay(this._pipFillAnimations[pipsCollected - 1]);
    }

    public onComplete(items: Zen.PickBonus.PickBonusItem[]): void {
      const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue(
        Zen.Slots.BonusGameData.CURRENT_GAME
      );
      const picksByResultId: Zen.Dictionary<number> = {};

      for (const pickedItem of bonusGame.picks) {
        const resultId = pickedItem.results[0].id;
        picksByResultId[resultId] = (picksByResultId[resultId] || 0) + 1;
      }

      let resultIdWithMostPicks: string;
      for (const resultId of Object.keys(picksByResultId)) {
        if (
          !resultIdWithMostPicks ||
          picksByResultId[resultId] > picksByResultId[resultIdWithMostPicks]
        ) {
          resultIdWithMostPicks = resultId;
        }
      }

      Zen.Message.postPackages(
        this._messagesOnCompleteByResultId[resultIdWithMostPicks]
      );

      const winMultiplier: number =
        bonusGame.winAmount /
        Zen.DataManager.getValue<number>(Zen.Slots.BetData.BET_SIZE);
      if (winMultiplier > 1) {
        Zen.Message.postPackages(
          this._messagesOnWinByResultId[resultIdWithMostPicks]
        );
      }
    }

    protected applySkins(
      item: Zen.PickBonus.PickBonusItem,
      skinMap: Zen.Dictionary<string>
    ): void {
      if (!Zen.Utilities.exists(skinMap)) return;

      for (const componentName of Object.keys(skinMap)) {
        const component =
          item.getComponentByName<Zen.SpineAnimationComponent>(componentName);
        if (!component) continue;
        component.skin = skinMap[componentName];
      }
    }

    protected playPickComet(
      item: Zen.PickBonus.PickBonusItem,
      pick: Zen.Slots.IBonusPick
    ): void {
      const resultId = this.getResultId(pick);
      this.getPipComponentReference(resultId);
      const pipComponent = this._pipComponentsById[resultId];
      const pipsCollected = this._pipsCollectedById[resultId];

      const cometTrailEmitter: Zen.ParticleEmitterComponent =
        item.getComponentByName(this._cometTrailComponentName);
      if (
        !Zen.Utilities.exists(cometTrailEmitter) ||
        !cometTrailEmitter.isLoaded
      ) {
        pipComponent.findAndPlay(this._pipFillAnimations[pipsCollected - 1]);
        return;
      }

      cometTrailEmitter.updateSpawnPosition(0, 0);
      const targetPosition = Zen.Vector2.zero;

      const selectedPickLocation: Zen.Transform = item.getWorldTransform();
      const pipComponentWorldTransform = pipComponent.getWorldTransform();
      const pipTransform = pipComponent.getAttachmentTransform(
        this._pipBones[pipsCollected - 1]
      );

      const boneOffset = pipComponentWorldTransform.position.add(
        Zen.Vector3.multiply(
          pipTransform.position,
          pipComponentWorldTransform.scale
        )
      );
      boneOffset
        .subtract(selectedPickLocation.position)
        .divide(cometTrailEmitter.getWorldTransform().scale);

      const parent = item.getParent();
      parent.setChildIndex(item, parent.children.length - 1);

      const tweenConfig = Zen.ObjectUtilities.clone(
        this._cometTrailTweenConfig
      );
      tweenConfig.to = { x: boneOffset.x, y: boneOffset.y };

      const cometColor = this._cometTrailColorByResultId[resultId];
      if (cometColor) {
        const emitterColor =
          cometTrailEmitter.emitter?.internalData?.startColor?.value;
        if (emitterColor) {
          emitterColor.r = cometColor.r;
          emitterColor.g = cometColor.g;
          emitterColor.b = cometColor.b;
        }
      }

      this._activeTweens.push(
        Zen.Tween.fromJson(targetPosition, tweenConfig)
          .onStart(() => {
            cometTrailEmitter.isEmitting = cometTrailEmitter.isVisible = true;
          })
          .onUpdate(() => {
            cometTrailEmitter.updateSpawnPosition(
              targetPosition.x,
              targetPosition.y
            );
          })
          .onComplete(() => {
            cometTrailEmitter.updateSpawnPosition(0, 0);
            cometTrailEmitter.isEmitting = cometTrailEmitter.isVisible = false;
            pipComponent.findAndPlay(
              this._pipFillAnimations[pipsCollected - 1]
            );
          })
      );
    }

    private getPipComponentReference(
      resultId: string
    ): Zen.SpineAnimationComponent {
      if (this._pipComponentsById[resultId]) {
        return this._pipComponentsById[resultId];
      }

      for (const level of Zen.LevelManager.getActiveLevels()) {
        for (const componentName of this._pipComponentNamesById[resultId]) {
          const component =
            level.getComponentByName<Zen.SpineAnimationComponent>(
              componentName
            );
          if (Zen.Utilities.exists(component)) {
            this._pipComponentsById[resultId] = component;
            return component;
          }
        }
      }

      throw new Error(
        `PoseidonPickHandler failed to get pip component reference for result ${resultId}.`
      );
    }

    private getResultId(pick: Zen.Slots.IBonusPick): string {
      for (let result of pick.results) {
        if (this._filterResultIds.indexOf(result.id) >= 0) {
          return result.id;
        }
      }

      throw new Error(
        "PoseidonPickHandler: Latest pick does not contain any valid results."
      );
    }

    private onOrientationChanged(): void {
      for (const tween of this._activeTweens) {
        tween.destroy();
      }

      this._activeTweens = [];
    }
  }

  Zen.Factory.register(PoseidonPickHandler, "poseidonPickHandler");
}
