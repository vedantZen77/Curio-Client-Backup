module Game {
  export interface ISpinBaseMessageBehaviorConfig
    extends Zen.BaseBehaviorConfig {
    labelComponentName: string;
    idleMessageKeys: string[];
    goodLuckMessageKey: string;
    spinStartMessages?: string[];
    spinStopMessages?: string[];
    baseOnMessages?: string[];
    nonBaseMessages?: string[];
    overlayShowMessages?: string[];
    overlayHideMessages?: string[];
    messageCycleOrder?: string[];
  }

  export class SpinBaseMessageBehavior
    extends Zen.BaseBehavior
    implements Zen.IMessageHandler
  {
    public isListening: boolean = true;
    private _label: Zen.ITextComponent;
    private readonly _idleMessageKeys: string[];
    private readonly _goodLuckKey: string;
    private readonly _spinStartMessages: string[];
    private readonly _spinStopMessages: string[];
    private readonly _baseOnMessages: string[];
    private readonly _nonBaseMessages: string[];
    private readonly _overlayShowMessages: string[];
    private readonly _overlayHideMessages: string[];
    private _currentIdleIndex: number = 0;
    private _isSpinning: boolean = false;
    private _isBaseState: boolean = true;
    private _overlayDepth: number = 0;
    private _currentText: string = "";

    public constructor(config: ISpinBaseMessageBehaviorConfig) {
      super(config);
    
      const configuredIdle = this.ensureArray(config.idleMessageKeys, []);
      const cycleOrder = this.ensureArray(config.messageCycleOrder, []);
    
      // Filter out "Console_Message_HoldSpace" on mobile devices
      const holdSpaceKey = "Console_Message_HoldSpace";
      const isMobile = Zen.DeviceCapabilities.basicDeviceType === Zen.BasicDeviceType.MOBILE;
      
      if (isMobile) {
        // Remove HoldSpace message from idle messages on mobile
        const filteredIdle = configuredIdle.filter(key => key !== holdSpaceKey);
        const filteredCycleOrder = cycleOrder.filter(key => key !== holdSpaceKey);
        
        if (filteredCycleOrder.length > 0) {
          this._idleMessageKeys = filteredCycleOrder;
        } else {
          this._idleMessageKeys = filteredIdle;
        }
      } else {
        // Desktop: use messages as configured
        if (cycleOrder.length > 0) {
          this._idleMessageKeys = cycleOrder;
        } else {
          this._idleMessageKeys = configuredIdle;
        }
      }
      
      this._goodLuckKey =
        config.goodLuckMessageKey ?? "Console_Message_GoodLuck";
      this._spinStartMessages = this.ensureArray(config.spinStartMessages, [
        Zen.Slots.ReelMessage.SPIN_START,
      ]);
      this._spinStopMessages = this.ensureArray(config.spinStopMessages, [
        Zen.Slots.ReelMessage.SPIN_STOP,
      ]);
      this._baseOnMessages = this.ensureArray(config.baseOnMessages, [
        Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE,
      ]);
      this._nonBaseMessages = this.ensureArray(config.nonBaseMessages, [
        Zen.Console.ConsoleStateMessage.CONSOLE_STATE_FREESPINS,
        Zen.Console.ConsoleStateMessage.CONSOLE_STATE_PICKS,
      ]);
      this._overlayShowMessages = this.ensureArray(config.overlayShowMessages, [
        "SHOW_CONSOLE_MENU",
        "SHOW_SETTINGS_PANEL",
        "SHOW_AUTOPLAY_PANEL",
        "SHOW_BET_PANEL",
        "SHOW_REELBET_PANEL",
        "SimplifiedPaytableManager.Open",
        "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU",
      ]);
      this._overlayHideMessages = this.ensureArray(config.overlayHideMessages, [
        "HIDE_CONSOLE_MENU",
        "SimplifiedPaytableManager.Close",
        "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU",
      ]);

      this.registerMessages(
        this._spinStartMessages,
        this.onSpinStart.bind(this)
      );

      this.registerMessages(this._spinStopMessages, this.onSpinStop.bind(this));

      this.registerMessages(
        this._baseOnMessages,
        this.onBaseState.bind(this, true)
      );

      this.registerMessages(
        this._nonBaseMessages,
        this.onBaseState.bind(this, false)
      );

      this.registerMessages(
        this._overlayShowMessages,
        this.onOverlayShow.bind(this)
      );

      this.registerMessages(
        this._overlayHideMessages,
        this.onOverlayHide.bind(this)
      );
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);
      this._label = this.findTextComponent(this.config.labelComponentName);
      this._currentIdleIndex = 0;
      this._isSpinning = false;
      this._currentText = "";
      this.applyCurrentIdleMessage();
      this.updateVisibility();
    }

    public onMessage(msg: Zen.IMessage): boolean {
      return false;
    }

    private registerMessages(
      messages: string[],
      handler: (message?: Zen.IMessage) => boolean
    ): void {
      for (const message of messages) {
        if (Zen.StringUtilities.isNullOrEmpty(message)) {
          continue;
        }
        this.subscribe(message, handler);
      }
    }

    private ensureArray(values: string[], fallback: string[]): string[] {
      if (Array.isArray(values) && values.length > 0) {
        return values.slice();
      }
      return fallback.slice();
    }

    private onSpinStart(message?: Zen.IMessage): boolean {
      this._isSpinning = true;
      this.applyGoodLuckMessage();
      return true;
    }

    private onSpinStop(message?: Zen.IMessage): boolean {
      this._isSpinning = false;
      this.advanceIdleMessage();
      return true;
    }

    private onBaseState(isBase: boolean, message?: Zen.IMessage): boolean {
      this._isBaseState = isBase;
      this.updateVisibility();
      if (this._isBaseState && !this._isSpinning) {
        this.applyCurrentIdleMessage();
      }
      return true;
    }

    private onOverlayShow(message?: Zen.IMessage): boolean {
      this._overlayDepth++;
      this.updateVisibility();
      return true;
    }

    private onOverlayHide(message?: Zen.IMessage): boolean {
      this._overlayDepth = Math.max(0, this._overlayDepth - 1);
      this.updateVisibility();
      if (this._overlayDepth === 0 && !this._isSpinning) {
        this.applyCurrentIdleMessage();
      }
      return true;
    }

    private advanceIdleMessage(): void {
      if (this._idleMessageKeys.length === 0) {
        this._currentText = "";
        this.applyCurrentText();
        return;
      }

      this._currentIdleIndex =
        (this._currentIdleIndex + 1) % this._idleMessageKeys.length;
      this.applyCurrentIdleMessage();
    }

    private applyCurrentIdleMessage(): void {
      if (this._isSpinning) {
        return;
      }

      if (this._idleMessageKeys.length === 0) {
        this._currentText = "";
        this.applyCurrentText();
        return;
      }

      const key =
        this._idleMessageKeys[
          Math.min(this._currentIdleIndex, this._idleMessageKeys.length - 1)
        ];
      this._currentText = this.getLocalizedString(key);
      this.applyCurrentText();
    }

    private applyGoodLuckMessage(): void {
      const key = this._goodLuckKey;
      this._currentText = this.getLocalizedString(key);
      this.applyCurrentText();
    }

    private applyCurrentText(): void {
      if (!this._label) {
        this._label = this.findTextComponent(this.config.labelComponentName);
        if (!this._label) {
          return;
        }
      }

      if (!this.shouldDisplay()) {
        this.setComponentText("");
        this.setOwnerVisibility(false);
        return;
      }

      this.setComponentText(this._currentText ?? "");
      this.setOwnerVisibility(true);
    }

    private updateVisibility(): void {
      if (this.shouldDisplay()) {
        this.applyCurrentText();
      } else {
        this.applyCurrentText();
      }
    }

    private shouldDisplay(): boolean {
      return this._isBaseState && this._overlayDepth === 0;
    }

    private setOwnerVisibility(isVisible: boolean): void {
      const owner = (this._label as any)?.gameObject as Zen.IGameObject;
      if (owner) {
        owner.isVisible = isVisible;
        owner.alpha = isVisible ? 1 : 0;
      }

      if (this.owningGameObject) {
        this.owningGameObject.isVisible = isVisible;
        this.owningGameObject.alpha = isVisible ? 1 : 0;
      }
    }

    private setComponentText(value: string): void {
      if (!this._label) {
        this._label = this.findTextComponent(this.config.labelComponentName);
        if (!this._label) {
          return;
        }
      }

      const textComponent = this._label as Zen.BaseTextComponent;
      const sanitized = value ?? "";

      if (textComponent.text === sanitized) {
        return;
      }

      textComponent.text = sanitized;
    }

    private findTextComponent(componentName: string): Zen.ITextComponent {
      if (Zen.StringUtilities.isNullOrEmpty(componentName)) {
        return undefined;
      }

      let component =
        this.owningGameObject?.getComponentByName<Zen.ITextComponent>(
          componentName,
          true
        );

      if (!component && this.owningGameObject?.level) {
        component =
          this.owningGameObject.level.getComponentByName<Zen.ITextComponent>(
            componentName
          );
      }

      if (!component && this.owningGameObject) {
        component = this.findComponentInChildren<Zen.ITextComponent>(
          this.owningGameObject,
          componentName
        );
      }

      if (!component) {
        zenDiagnostics.warn(
          `SpinBaseMessageBehavior '${this.name}' could not find text component '${componentName}'. Owner: ${this.owningGameObject?.name}`
        );
      }

      return component;
    }

    private findComponentInChildren<T extends Zen.IComponent>(
      gameObject: Zen.IGameObject,
      componentName: string
    ): T {
      const components = (gameObject as any)._components as Zen.IComponent[];
      if (components) {
        for (const comp of components) {
          if (comp.name === componentName) {
            return comp as T;
          }
        }
      }

      const children = (gameObject as any)._children as Zen.IGameObject[];
      if (children) {
        for (const child of children) {
          const found = this.findComponentInChildren<T>(child, componentName);
          if (found) {
            return found;
          }
        }
      }

      return undefined;
    }

    private getLocalizedString(key: string): string {
      if (Zen.StringUtilities.isNullOrEmpty(key)) {
        return "";
      }
      return Zen.LocalizationManager.getString(key, key, true) ?? "";
    }

    public clone(): Zen.IBehavior {
      return new SpinBaseMessageBehavior(this.config);
    }

    private get config(): ISpinBaseMessageBehaviorConfig {
      return this._config as ISpinBaseMessageBehaviorConfig;
    }
  }
}
