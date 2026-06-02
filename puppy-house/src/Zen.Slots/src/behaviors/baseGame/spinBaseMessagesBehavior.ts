module Zen.Console {
  interface ISpinMessageCyclerConfig {
    labelName: string;
    baseMessageKeys: string[];
    goodLuckMessageKey: string;
    advanceMessages: string[];
    resetMessages: string[];
  }

  export class SpinBaseMessagesBehaviorConfig
    extends Zen.BaseBehaviorConfig
    implements ISpinMessageCyclerConfig
  {
    public labelName: string;
    public baseMessageKeys: string[];
    public goodLuckMessageKey: string;
    public advanceMessages: string[];
    public resetMessages: string[];

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      this.labelName = jsonConfiguration.labelName || "spinBaseMessageLabel";
      this.baseMessageKeys = (jsonConfiguration.baseMessageKeys || []).slice();
      this.goodLuckMessageKey =
        jsonConfiguration.goodLuckMessageKey || "Console_Message_GoodLuck";
      this.advanceMessages = (jsonConfiguration.advanceMessages || []).slice();
      this.resetMessages = (jsonConfiguration.resetMessages || []).slice();
    }
  }

  /**
   * Controls two labels:
   *  - Base message label that cycles through localized strings when requested.
   *  - Good luck label that appears only while the reels are spinning.
   */
  export class SpinBaseMessagesBehavior
    extends Zen.BaseBehavior
    implements Zen.IMessageHandler
  {
    public isListening: boolean = true;

    private readonly _baseMessages: string[];
    private readonly _goodLuckKey: string;
    private readonly _advanceMessages: string[];
    private readonly _resetMessages: string[];

    private _label: Zen.UILabel;
    private _currentIndex: number = 0;
    private _isSpinning: boolean = false;

    public constructor(config: SpinBaseMessagesBehaviorConfig) {
      super(config);
      this._baseMessages = config.baseMessageKeys || [];
      this._goodLuckKey = config.goodLuckMessageKey;
      this._advanceMessages = config.advanceMessages || [];
      this._resetMessages = config.resetMessages || [];

      this.subscribe(
        Zen.Slots.ReelMessage.SPIN_START,
        this.onSpinStart.bind(this)
      );
      this.subscribe(
        Zen.Slots.ReelMessage.SPIN_STOP,
        this.onSpinStop.bind(this)
      );

      for (const messageCode of this._advanceMessages) {
        if (Zen.Utilities.exists(messageCode)) {
          this.subscribe(
            messageCode,
            this.onAdvanceMessage.bind(this, messageCode)
          );
        }
      }

      for (const resetMessage of this._resetMessages) {
        if (Zen.Utilities.exists(resetMessage)) {
          this.subscribe(
            resetMessage,
            this.onResetMessage.bind(this, resetMessage)
          );
        }
      }
    }

    public destroy(): void {
      super.destroy();
      this._label = undefined;
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      const root = this.owningGameObject;
      this._label = this.findLabelRecursive(root, this.config.labelName);

      if (!this._label) {
        console.warn(
          `[SpinBaseMessages] Label '${this.config.labelName}' not found.`
        );
      }

      this._currentIndex = 0;
      this.applyCurrentBaseMessage();
    }

    public onMessage(msg: Zen.IMessage): boolean {
      return false;
    }

    private onAdvanceMessage(messageCode: string): boolean {
      if (this._currentIndex < this._baseMessages.length - 1) {
        this._currentIndex++;
        this.applyCurrentBaseMessage();
      }
      return true;
    }

    private onResetMessage(messageCode: string): boolean {
      this._currentIndex = 0;
      this.applyCurrentBaseMessage();
      return true;
    }

    private onSpinStart(): boolean {
      this._isSpinning = true;
      this.applyGoodLuckMessage();
      return true;
    }

    private onSpinStop(): boolean {
      this._isSpinning = false;
      this.applyCurrentBaseMessage();
      return true;
    }

    private applyCurrentBaseMessage(): void {
      if (this._isSpinning) {
        return;
      }

      if (!this._label || this._baseMessages.length === 0) {
        return;
      }

      const key =
        this._baseMessages[
          Math.min(this._currentIndex, this._baseMessages.length - 1)
        ];
      this._label.text = Zen.LocalizationManager.getString(key, key, true);
    }

    private applyGoodLuckMessage(): void {
      if (!this._label) {
        return;
      }
      this._label.text = Zen.LocalizationManager.getString(
        this._goodLuckKey,
        this._goodLuckKey,
        true
      );
    }

    private findLabelRecursive(node: any, name: string): Zen.UILabel {
      if (!node) {
        return undefined;
      }

      if (node.name === name && node instanceof Zen.UILabel) {
        return node as Zen.UILabel;
      }

      if (node.children && node.children.length) {
        for (let i = 0; i < node.children.length; i++) {
          const found = this.findLabelRecursive(node.children[i], name);
          if (found) {
            return found;
          }
        }
      }

      return undefined;
    }

    public clone(): Zen.IBehavior {
      return new SpinBaseMessagesBehavior(this.config);
    }

    private get config(): SpinBaseMessagesBehaviorConfig {
      return this._config as SpinBaseMessagesBehaviorConfig;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      SpinBaseMessagesBehaviorConfig,
      SpinBaseMessagesBehavior,
      "spinBaseMessages"
    )
  );
}
