module Game {

    /**
     * Configuration for IntroCheckboxToggleBehavior.
     */
    export class IntroCheckboxToggleBehaviorConfig extends Zen.BaseBehaviorConfig {
        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);
        }
    }

    /**
     * Behavior that toggles between empty and ticked checkbox states when clicked.
     */
    export class IntroCheckboxToggleBehavior extends Zen.BaseBehavior {

        private _isChecked: boolean = false;
        private _emptyChildName: string = "checkboxEmpty";
        private _tickedChildName: string = "checkboxTicked";

        public constructor(config: IntroCheckboxToggleBehaviorConfig) {
            super(config);
        }

        public initialize(owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any): void {
            super.initialize(owner, components, behaviors, other);
            this.subscribe("INTRO_SKIP_CHECKBOX_CLICK", this.onCheckboxClick.bind(this));
            this.subscribe("Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onIntroScreenShow.bind(this));
            // Initialize checkbox state
            this._isChecked = false;
            setTimeout(() => {
                this.updateCheckboxState();
            }, 0);
        }

        public destroy(): void {
            super.destroy();
        }

        private onIntroScreenShow(): boolean {
            // Reset to unchecked state when intro screen shows
            this._isChecked = false;
            this.updateCheckboxState();
            return false;
        }

        private onCheckboxClick(): boolean {
            // console.log("[IntroCheckboxToggle] Checkbox clicked, current state:", this._isChecked);
            // Toggle the state
            this._isChecked = !this._isChecked;
            // console.log("[IntroCheckboxToggle] New state:", this._isChecked);
            this.updateCheckboxState();
            
            // Notify the preference behavior
            if (this._isChecked) {
                Zen.Message.post("INTRO_SKIP_TOGGLE_ON");
            } else {
                Zen.Message.post("INTRO_SKIP_TOGGLE_OFF");
            }
            
            return true;
        }

        private updateCheckboxState(): void {
            const gameObject = this.owningGameObject;
            if (!Zen.Utilities.exists(gameObject)) {
                // console.warn("[IntroCheckboxToggle] GameObject not found");
                return;
            }

            try {
                const emptyChild = this.findChildByName(gameObject, this._emptyChildName);
                const tickedChild = this.findChildByName(gameObject, this._tickedChildName);

                if (!emptyChild) {
                    // console.warn("[IntroCheckboxToggle] Empty checkbox child not found");
                }
                if (!tickedChild) {
                    // console.warn("[IntroCheckboxToggle] Ticked checkbox child not found");
                }

                if (emptyChild) {
                    // Set visibility on the child GameObject itself
                    emptyChild.isVisible = !this._isChecked;
                    emptyChild.alpha = this._isChecked ? 0 : 1;

                    // Also set visibility on child components
                    if (emptyChild.components && emptyChild.components.length > 0) {
                        for (let i = 0; i < emptyChild.components.length; i++) {
                            const component = emptyChild.components[i];
                            if (component) {
                                component.isVisible = !this._isChecked;
                                if ((component as any).alpha !== undefined) {
                                    (component as any).alpha = this._isChecked ? 0 : 1;
                                }
                            }
                        }
                    }
                }

                if (tickedChild) {
                    // Set visibility on the child GameObject itself
                    tickedChild.isVisible = this._isChecked;
                    tickedChild.alpha = this._isChecked ? 1 : 0;

                    // Also set visibility on child components
                    if (tickedChild.components && tickedChild.components.length > 0) {
                        for (let i = 0; i < tickedChild.components.length; i++) {
                            const component = tickedChild.components[i];
                            if (component) {
                                component.isVisible = this._isChecked;
                                if ((component as any).alpha !== undefined) {
                                    (component as any).alpha = this._isChecked ? 1 : 0;
                                }
                            }
                        }
                    }
                }
            } catch (e) {
                // console.error("[IntroCheckboxToggle] Error updating checkbox state:", e);
            }
        }

        private findChildByName(node: Zen.IGameObject, name: string): Zen.IGameObject | undefined {
            if (!node || !node.children) {
                return undefined;
            }
            for (let i = 0; i < node.children.length; ++i) {
                if (node.children[i].name === name) {
                    return node.children[i];
                }
            }
            return undefined;
        }

        public clone(): Zen.IBehavior {
            return new IntroCheckboxToggleBehavior(this._config as IntroCheckboxToggleBehaviorConfig);
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            IntroCheckboxToggleBehaviorConfig,
            IntroCheckboxToggleBehavior,
            "introCheckboxToggle"
        )
    );
}

