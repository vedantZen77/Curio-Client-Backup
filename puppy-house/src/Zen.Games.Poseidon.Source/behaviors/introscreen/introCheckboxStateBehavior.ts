module Game {

    /**
     * Configuration for IntroCheckboxStateBehavior.
     */
    export class IntroCheckboxStateBehaviorConfig extends Zen.BaseBehaviorConfig {
        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);
        }
    }

    /**
     * Behavior that manages checkbox state (empty/ticked) when clicked.
     */
    export class IntroCheckboxStateBehavior extends Zen.BaseBehavior {

        private _isChecked: boolean = false;

        public constructor(config: IntroCheckboxStateBehaviorConfig) {
            super(config);
            this.subscribe("INTRO_SKIP_CHECKBOX_CLICK", this.onCheckboxClick.bind(this));
            this.subscribe("Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onIntroScreenShow.bind(this));
        }

        public initialize(owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any): void {
            super.initialize(owner, components, behaviors, other);
            // console.log("[IntroCheckboxState] Behavior initialized");
            
            // Initialize checkbox state from localStorage
            this.loadCheckboxStateFromLocalStorage();
            
            // Initialize checkbox state with delay to ensure children are ready
            setTimeout(() => {
                this.updateCheckboxState();
            }, 200);
        }

        public destroy(): void {
            super.destroy();
        }

        private loadCheckboxStateFromLocalStorage(): void {
            try {
                const introSkippedValue = Zen.LocalStorageManager.getItem("introSkipped");
                const introSkipped = introSkippedValue === "true";
                this._isChecked = introSkipped;
                // console.log("[IntroCheckboxState] Loaded from localStorage - introSkipped:", introSkippedValue, "isChecked:", this._isChecked);
            } catch (e) {
                // console.error("[IntroCheckboxState] Error loading from localStorage:", e);
                this._isChecked = false;
            }
        }

        private onIntroScreenShow(): boolean {
            // Load state from localStorage when intro screen shows
            this.loadCheckboxStateFromLocalStorage();
            // Delay to ensure children are initialized
            setTimeout(() => {
                this.updateCheckboxState();
            }, 100);
            return false;
        }

        private onCheckboxClick(message?: Zen.IMessage): boolean {
            // console.log("[IntroCheckboxState] Checkbox clicked message received, current state:", this._isChecked, "message:", message ? message.code : "none");
            // Toggle the state
            this._isChecked = !this._isChecked;
            // console.log("[IntroCheckboxState] New state:", this._isChecked);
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
                // console.warn("[IntroCheckboxState] GameObject not found");
                return;
            }

            try {
                // console.log("[IntroCheckboxState] Searching for checkbox children in:", gameObject.name, "children count:", gameObject.children ? gameObject.children.length : 0);
                if (gameObject.children) {
                    for (let i = 0; i < gameObject.children.length; i++) {
                        // console.log("[IntroCheckboxState] Child", i, ":", gameObject.children[i].name);
                    }
                }

                // Try using getObject method first (searches recursively)
                let emptyChild: Zen.IGameObject | undefined;
                let tickedChild: Zen.IGameObject | undefined;
                
                if ((gameObject as any).getObject && typeof (gameObject as any).getObject === "function") {
                    try {
                        emptyChild = (gameObject as any).getObject("checkboxEmpty");
                        tickedChild = (gameObject as any).getObject("checkboxTicked");
                        // console.log("[IntroCheckboxState] Using getObject - emptyChild:", !!emptyChild, "tickedChild:", !!tickedChild);
                    } catch (e) {
                        // console.warn("[IntroCheckboxState] getObject failed, using manual search:", e);
                    }
                }
                
                // Fallback to manual search if getObject didn't work
                if (!emptyChild || !tickedChild) {
                    emptyChild = this.findChildByName(gameObject, "checkboxEmpty");
                    tickedChild = this.findChildByName(gameObject, "checkboxTicked");
                }

                // console.log("[IntroCheckboxState] Empty child found:", !!emptyChild, "Ticked child found:", !!tickedChild, "isChecked:", this._isChecked);

                if (emptyChild) {
                    emptyChild.isVisible = !this._isChecked;
                    emptyChild.alpha = this._isChecked ? 0 : 1;

                    // Force update display object
                    const displayObject = (emptyChild as any)._displayObject;
                    if (displayObject) {
                        displayObject.alpha = this._isChecked ? 0 : 1;
                        displayObject.isVisible = !this._isChecked;
                    }

                    // Update components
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
                    tickedChild.isVisible = this._isChecked;
                    tickedChild.alpha = this._isChecked ? 1 : 0;

                    // Force update display object
                    const displayObject = (tickedChild as any)._displayObject;
                    if (displayObject) {
                        displayObject.alpha = this._isChecked ? 1 : 0;
                        displayObject.isVisible = this._isChecked;
                    }

                    // Update components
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

                // console.log("[IntroCheckboxState] Updated - Empty visible:", !this._isChecked, "alpha:", emptyChild ? emptyChild.alpha : "N/A", "Ticked visible:", this._isChecked, "alpha:", tickedChild ? tickedChild.alpha : "N/A");
            } catch (e) {
                // console.error("[IntroCheckboxState] Error updating checkbox state:", e);
            }
        }

        private findChildByName(node: Zen.IGameObject, name: string): Zen.IGameObject | undefined {
            if (!node) {
                return undefined;
            }
            
            // Try using getObject method if available
            if ((node as any).getObject && typeof (node as any).getObject === "function") {
                try {
                    const found = (node as any).getObject(name);
                    if (found) {
                        return found;
                    }
                } catch (e) {
                    // getObject might throw, fall back to manual search
                }
            }
            
            // Check direct children first
            if (node.children) {
                for (let i = 0; i < node.children.length; ++i) {
                    if (node.children[i].name === name) {
                        return node.children[i];
                    }
                }
            }
            
            // If not found, search recursively
            if (node.children) {
                for (let i = 0; i < node.children.length; ++i) {
                    const found = this.findChildByName(node.children[i], name);
                    if (found) {
                        return found;
                    }
                }
            }
            
            return undefined;
        }

        public clone(): Zen.IBehavior {
            return new IntroCheckboxStateBehavior(this._config as IntroCheckboxStateBehaviorConfig);
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            IntroCheckboxStateBehaviorConfig,
            IntroCheckboxStateBehavior,
            "introCheckboxState"
        )
    );
}

