module Game {

    /**
     * Configuration for IntroSkipButtonStateBehavior.
     */
    export class IntroSkipButtonStateBehaviorConfig extends Zen.BaseBehaviorConfig {
        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);
        }
    }

    /**
     * Behavior that manages the intro skip button state transitions (loading -> enabled).
     */
    export class IntroSkipButtonStateBehavior extends Zen.BaseBehavior {

        private _loadingTimer: number = 0;
        private _isLoading: boolean = false;

        public constructor(config: IntroSkipButtonStateBehaviorConfig) {
            super(config);
            this.subscribe("Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onIntroScreenShow.bind(this));
            this.subscribe("Config.IntroScreen.Internal.LOADING_COMPLETE", this.onLoadingComplete.bind(this));
            this.subscribe("Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN", this.onIntroScreenClose.bind(this));
        }

        public destroy(): void {
            if (this._loadingTimer) {
                clearTimeout(this._loadingTimer);
                this._loadingTimer = 0;
            }
            super.destroy();
        }

        private onIntroScreenShow(): boolean {
            // console.log("[IntroSkipButtonState] Intro screen shown, starting loading state");
            const gameObject = this.owningGameObject;
            if (!Zen.Utilities.exists(gameObject)) {
                // console.warn("[IntroSkipButtonState] GameObject not found");
                return false;
            }

            // Initialize SKIP_BUTTON_ENABLED to false when intro screen shows
            // console.log("[IntroSkipButtonState] Initializing SKIP_BUTTON_ENABLED to false");
            Zen.DataManager.setValue(Game.IntroScreen.Data.SKIP_BUTTON_ENABLED, false);
            const initializedValue = Zen.DataManager.getValue<boolean>(Game.IntroScreen.Data.SKIP_BUTTON_ENABLED);
            // console.log("[IntroSkipButtonState] SKIP_BUTTON_ENABLED initialized to:", initializedValue);

            // Reset state
            this._isLoading = true;
            if (this._loadingTimer) {
                clearTimeout(this._loadingTimer);
            }

            // Set initial loading state
            this.setLoadingState(gameObject);

            // Start 2 second timer
            // console.log("[IntroSkipButtonState] Starting 2 second timer");
            this._loadingTimer = setTimeout(() => {
                // console.log("[IntroSkipButtonState] Timer completed, posting LOADING_COMPLETE");
                this._isLoading = false;
                
                // Set SKIP_BUTTON_ENABLED immediately to ensure it's enabled
                const keyPath = Game.IntroScreen.Data.SKIP_BUTTON_ENABLED;
                // console.log("[IntroSkipButtonState] Setting SKIP_BUTTON_ENABLED using key:", keyPath);
                Zen.DataManager.setValue(keyPath, true);
                
                // Verify it was set correctly - check multiple times
                const enabledValue = Zen.DataManager.getValue<boolean>(keyPath);
                const rawValue = Zen.DataManager.getValue(keyPath);
                // console.log("[IntroSkipButtonState] SKIP_BUTTON_ENABLED set to true, verified value:", enabledValue, "raw:", rawValue, "type:", typeof rawValue);
                
                // Double-check after a tiny delay
                setTimeout(() => {
                    const delayedValue = Zen.DataManager.getValue<boolean>(keyPath);
                    // console.log("[IntroSkipButtonState] Delayed check (10ms later), SKIP_BUTTON_ENABLED:", delayedValue);
                }, 10);
                
                // Post with priority to ensure it's processed
                Zen.Message.postPriority("Config.IntroScreen.Internal.LOADING_COMPLETE");
                // Also call directly to ensure it happens
                setTimeout(() => {
                    this.onLoadingComplete();
                }, 10);
            }, 2000) as any;

            return false;
        }

        private onLoadingComplete(message?: Zen.IMessage): boolean {
            // console.log("[IntroSkipButtonState] LOADING_COMPLETE received, message:", message ? message.code : "none");
            const gameObject = this.owningGameObject;
            if (!Zen.Utilities.exists(gameObject)) {
                // console.warn("[IntroSkipButtonState] GameObject not found in onLoadingComplete");
                return false;
            }

            this._isLoading = false;
            if (this._loadingTimer) {
                clearTimeout(this._loadingTimer);
                this._loadingTimer = 0;
            }

            // Use setTimeout to ensure state is set after any pending updates
            setTimeout(() => {
                this.setEnabledState(gameObject);
            }, 0);

            return false;
        }

        private onIntroScreenClose(): boolean {
            if (this._loadingTimer) {
                clearTimeout(this._loadingTimer);
                this._loadingTimer = 0;
            }
            this._isLoading = false;
            return false;
        }

        private setLoadingState(gameObject: Zen.IGameObject): void {
            try {
                const confirmBG = this.findChildByName(gameObject, "confirmBG");
                const loadingIcon = this.findChildByName(gameObject, "loadingIcon");
                const triangleIcon = this.findChildByName(gameObject, "triangleIcon");
                const clickArea = this.findChildByName(gameObject, "introSkipClickArea");

                if (confirmBG) {
                    confirmBG.alpha = 0.5;
                    confirmBG.isVisible = true;
                }

                if (loadingIcon) {
                    loadingIcon.alpha = 1;
                    loadingIcon.isVisible = true;
                }

                if (triangleIcon) {
                    triangleIcon.alpha = 0;
                    triangleIcon.isVisible = false;
                }

                if (clickArea) {
                    (clickArea as any).interactive = false;
                }

                (gameObject as any).interactive = false;
            } catch (e) {
                // console.error("[IntroSkipButtonState] Error setting loading state:", e);
            }
        }

        private setEnabledState(gameObject: Zen.IGameObject): void {
            // console.log("[IntroSkipButtonState] Setting enabled state");
            try {
                // Try using getObject method first
                let confirmBG: Zen.IGameObject | undefined;
                let loadingIcon: Zen.IGameObject | undefined;
                let triangleIcon: Zen.IGameObject | undefined;
                let clickArea: Zen.IGameObject | undefined;

                if ((gameObject as any).getObject && typeof (gameObject as any).getObject === "function") {
                    try {
                        confirmBG = (gameObject as any).getObject("confirmBG");
                        loadingIcon = (gameObject as any).getObject("loadingIcon");
                        triangleIcon = (gameObject as any).getObject("triangleIcon");
                        clickArea = (gameObject as any).getObject("introSkipClickArea");
                        // console.log("[IntroSkipButtonState] Using getObject - confirmBG:", !!confirmBG, "loadingIcon:", !!loadingIcon, "triangleIcon:", !!triangleIcon);
                    } catch (e) {
                        // console.warn("[IntroSkipButtonState] getObject failed, using manual search:", e);
                    }
                }

                // Fallback to manual search
                if (!confirmBG) confirmBG = this.findChildByName(gameObject, "confirmBG");
                if (!loadingIcon) loadingIcon = this.findChildByName(gameObject, "loadingIcon");
                if (!triangleIcon) triangleIcon = this.findChildByName(gameObject, "triangleIcon");
                if (!clickArea) clickArea = this.findChildByName(gameObject, "introSkipClickArea");

                // console.log("[IntroSkipButtonState] Found children - confirmBG:", !!confirmBG, "loadingIcon:", !!loadingIcon, "triangleIcon:", !!triangleIcon, "clickArea:", !!clickArea);

                if (confirmBG) {
                    // console.log("[IntroSkipButtonState] Setting confirmBG alpha to 1, current:", confirmBG.alpha);
                    confirmBG.alpha = 1;
                    confirmBG.isVisible = true;
                    // Force update display object
                    const displayObject = (confirmBG as any)._displayObject;
                    if (displayObject) {
                        displayObject.alpha = 1;
                        displayObject.isVisible = true;
                        // console.log("[IntroSkipButtonState] confirmBG displayObject updated, alpha:", displayObject.alpha);
                    }
                    // Also update components
                    if (confirmBG.components && confirmBG.components.length > 0) {
                        for (let i = 0; i < confirmBG.components.length; i++) {
                            const component = confirmBG.components[i];
                            if (component && (component as any).alpha !== undefined) {
                                (component as any).alpha = 1;
                                component.isVisible = true;
                            }
                        }
                    }
                } else {
                    // console.error("[IntroSkipButtonState] confirmBG not found!");
                }

                if (loadingIcon) {
                    // console.log("[IntroSkipButtonState] Hiding loadingIcon and stopping rotation");
                    loadingIcon.alpha = 0;
                    loadingIcon.isVisible = false;
                    // Reset rotation
                    if (loadingIcon.transform) {
                        loadingIcon.transform.rotation.z = 0;
                    }
                    // Stop any rotation tweens
                    Zen.TweenManager.removeTweensForObject(loadingIcon);
                    // Force update display object
                    const displayObject = (loadingIcon as any)._displayObject;
                    if (displayObject) {
                        displayObject.alpha = 0;
                        displayObject.isVisible = false;
                        displayObject.rotation = 0;
                    }
                    // Also update components
                    if (loadingIcon.components && loadingIcon.components.length > 0) {
                        for (let i = 0; i < loadingIcon.components.length; i++) {
                            const component = loadingIcon.components[i];
                            if (component) {
                                component.isVisible = false;
                                if ((component as any).alpha !== undefined) {
                                    (component as any).alpha = 0;
                                }
                            }
                        }
                    }
                } else {
                    // console.error("[IntroSkipButtonState] loadingIcon not found!");
                }

                if (triangleIcon) {
                    // console.log("[IntroSkipButtonState] Showing triangleIcon, current alpha:", triangleIcon.alpha);
                    triangleIcon.alpha = 1;
                    triangleIcon.isVisible = true;
                    // Force update display object
                    const displayObject = (triangleIcon as any)._displayObject;
                    if (displayObject) {
                        displayObject.alpha = 1;
                        displayObject.isVisible = true;
                        // console.log("[IntroSkipButtonState] triangleIcon displayObject updated, alpha:", displayObject.alpha);
                    }
                    // Also update components
                    if (triangleIcon.components && triangleIcon.components.length > 0) {
                        for (let i = 0; i < triangleIcon.components.length; i++) {
                            const component = triangleIcon.components[i];
                            if (component) {
                                component.isVisible = true;
                                if ((component as any).alpha !== undefined) {
                                    (component as any).alpha = 1;
                                }
                            }
                        }
                    }
                } else {
                    // console.error("[IntroSkipButtonState] triangleIcon not found!");
                }

                if (clickArea) {
                    (clickArea as any).interactive = true;
                }

                (gameObject as any).interactive = true;

                // Enable skip button
                Zen.DataManager.setValue(Game.IntroScreen.Data.SKIP_BUTTON_ENABLED, true);
                // console.log("[IntroSkipButtonState] Enabled state set successfully");
            } catch (e) {
                // console.error("[IntroSkipButtonState] Error setting enabled state:", e, (e as any).stack);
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
            return new IntroSkipButtonStateBehavior(this._config as IntroSkipButtonStateBehaviorConfig);
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            IntroSkipButtonStateBehaviorConfig,
            IntroSkipButtonStateBehavior,
            "introSkipButtonState"
        )
    );
}

