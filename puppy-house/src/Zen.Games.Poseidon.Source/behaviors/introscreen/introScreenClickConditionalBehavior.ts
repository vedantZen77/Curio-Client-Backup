module Game {

    /**
     * Configuration for IntroScreenClickConditionalBehavior.
     */
    export class IntroScreenClickConditionalBehaviorConfig extends Zen.BaseBehaviorConfig {
        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);
        }
    }

    /**
     * Behavior that conditionally posts DO_CLOSE_INTRO_SCREEN only when SKIP_BUTTON_ENABLED is true.
     * This prevents clicks during the 2-second loading period.
     */
    export class IntroScreenClickConditionalBehavior extends Zen.BaseBehavior {

        public constructor(config: IntroScreenClickConditionalBehaviorConfig) {
            super(config);
        }

        /**
         * Triggered by inputEvent behavior when the intro screen is clicked.
         */
        public trigger(userData?: any): void {
            // Check if skip button is enabled
            // Default to false if undefined (during loading period)
            let isEnabled = Zen.DataManager.getValue<boolean>(Game.IntroScreen.Data.SKIP_BUTTON_ENABLED);
            const rawValue = Zen.DataManager.getValue(Game.IntroScreen.Data.SKIP_BUTTON_ENABLED);
            
            // If undefined, treat as false (disabled)
            if (isEnabled === undefined) {
                // console.log("[IntroScreenClickConditional] SKIP_BUTTON_ENABLED is undefined, treating as false");
                isEnabled = false;
            }
            
            // console.log("[IntroScreenClickConditional] Triggered, SKIP_BUTTON_ENABLED:", isEnabled, "raw:", rawValue, "type:", typeof rawValue);
            
            if (isEnabled === true) {
                // console.log("[IntroScreenClickConditional] Button enabled, posting DO_CLOSE_INTRO_SCREEN");
                Zen.Message.postPriority("Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN");
            } else {
                // console.log("[IntroScreenClickConditional] Button disabled, ignoring click. Value:", isEnabled, "raw:", rawValue);
            }
        }

        public clone(): Zen.IBehavior {
            return new IntroScreenClickConditionalBehavior(this._config as IntroScreenClickConditionalBehaviorConfig);
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            IntroScreenClickConditionalBehaviorConfig,
            IntroScreenClickConditionalBehavior,
            "introScreenClickConditional"
        )
    );
}

