/// <reference path="../../../Zen/src/behaviors/baseBehavior.ts" />
/// <reference path="../../../Zen/src/managers/behaviorManager.ts" />
/// <reference path="../../../Zen/src/behaviors/behaviorFactory.ts" />
/// <reference path="../../../Zen/src/components/spine/spineAnimationComponent.ts" />

module Game {
  /**
   * Configuration for play spine sequence on message behavior
   */
  export class PlaySpineSequenceOnMessageBehaviorConfig extends Zen.BaseBehaviorConfig {
    public messages: string[] = [];
    public conditions: Zen.IConditionalDefinition;
    public sequenceName: string;
    public skinName?: string;

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      if (jsonConfiguration.messages) {
        this.messages = jsonConfiguration.messages;
      }

      if (jsonConfiguration.conditions) {
        this.conditions = jsonConfiguration.conditions;
      }

      if (jsonConfiguration.sequenceName) {
        this.sequenceName = jsonConfiguration.sequenceName;
      }

      if (jsonConfiguration.skinName !== undefined) {
        this.skinName = jsonConfiguration.skinName;
      }
    }
  }

  /**
   * Behavior that triggers a spine animation sequence when a message is received.
   * Similar to playSpineAnimationOnMessage but triggers sequences instead of single animations.
   */
  export class PlaySpineSequenceOnMessageBehavior extends Zen.BaseBehavior {
    private _messages: string[] = [];
    private _conditions: Zen.Conditional;
    private _sequenceName: string;
    private _skinName?: string;
    private _animationComponent: Zen.IAnimationComponent;

    public constructor(config: PlaySpineSequenceOnMessageBehaviorConfig) {
      super(config);
      this._messages = config.messages || [];
      this._sequenceName = config.sequenceName;
      this._skinName = config.skinName;

      if (config.conditions) {
        this._conditions = new Zen.Conditional(config.conditions);
      }
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary
    ): void {
      super.initialize(owner, components, behaviors);

      // Find the animation component
      if ((owner as any).playAnimationSequence) {
        this._animationComponent = owner as Zen.IAnimationComponent;
      } else {
        const gameObject = this.owningGameObject;
        if (gameObject && gameObject.components) {
          for (const component of gameObject.components) {
            if ((component as any).playAnimationSequence) {
              this._animationComponent = component as Zen.IAnimationComponent;
              break;
            }
          }
        }
      }

      for (const message of this._messages) {
        this.subscribe(message, this.onMessage.bind(this));
      }
    }

    public clone(): Zen.IBehavior {
      return new PlaySpineSequenceOnMessageBehavior(
        this._config as PlaySpineSequenceOnMessageBehaviorConfig
      );
    }

    private onMessage(message: Zen.IMessage): boolean {
      if (this._conditions && !this._conditions.evaluate(message.parcel)) {
        return false;
      }

      if (this._animationComponent && this._sequenceName) {
        if (this._skinName) {
          (this._animationComponent as Zen.SpineAnimationComponent).skin = this._skinName;
        }
        (this._animationComponent as any).playAnimationSequence(this._sequenceName);
      }

      return true;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      PlaySpineSequenceOnMessageBehaviorConfig,
      PlaySpineSequenceOnMessageBehavior,
      "playSpineSequenceOnMessage"
    )
  );
}

