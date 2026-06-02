/// <reference path="playSpineAnimationOnMessageBehaviorConfig.ts" />

module Zen {
    export class PlaySpineAnimationOnMessageBehavior extends BaseBehavior {
        private _messages: string[] = [];
        private _conditions: Conditional;
        private _animationName: string;
        private _loop: boolean = false;
        private _animationComponent: IAnimationComponent;

        public constructor(config: PlaySpineAnimationOnMessageBehaviorConfig) {
            super(config);
            this._messages = config.messages || [];
            this._animationName = config.animationName;
            this._loop = config.loop;
            
            if (config.conditions) {
                this._conditions = new Conditional(config.conditions);
            }
        }

        public initialize(owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary): void {
            super.initialize(owner, components, behaviors);

            // If owner is an animation component, use it directly
            if ((owner as any).findAndPlay) {
                this._animationComponent = owner as IAnimationComponent;
            } else {
                // Otherwise, find the animation component in the game object
                const gameObject = this.owningGameObject;
                if (gameObject && gameObject.components) {
                    for (const component of gameObject.components) {
                        if ((component as any).findAndPlay) {
                            this._animationComponent = component as IAnimationComponent;
                            break;
                        }
                    }
                }
            }
            
            for (const message of this._messages) {
                this.subscribe(message, this.onMessage.bind(this));
            }
        }

        public clone(): IBehavior {
            return new PlaySpineAnimationOnMessageBehavior(this._config as PlaySpineAnimationOnMessageBehaviorConfig);
        }

        private onMessage(message: IMessage): boolean {
            if (this._conditions && !this._conditions.evaluate(message.parcel)) {
                return false;
            }

            if (this._animationComponent && this._animationName) {
                this._animationComponent.findAndPlay(this._animationName, this._loop);
            }

            return true;
        }
    }
    BehaviorManager.registerFactory(new BehaviorFactory(PlaySpineAnimationOnMessageBehaviorConfig, PlaySpineAnimationOnMessageBehavior, "playSpineAnimationOnMessage"));
}
