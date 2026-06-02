/// <reference path="turboSpinEarlyWinDisplayBehaviorConfig.ts" />
/// <reference path="../../actionBuilders/cascades/processCascadeActionBuilder.ts" />
 
module Game {
 
    /**
     * Behavior that displays the win value early (before symbol animations start) when turbo spin is enabled.
     * For turbo spin mode, shows the win value when SHOW_WAYS_PAY_INFO is posted, which happens before
     * any symbol animations (remove/cascade) begin, allowing players to see the win value immediately.
     */
    export class TurboSpinEarlyWinDisplayBehavior extends Zen.TriggerOnMessageBehavior {
 
        /**
         * Casted config instance for local references.
         */
        protected _config: TurboSpinEarlyWinDisplayBehaviorConfig;
 
        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor(config: TurboSpinEarlyWinDisplayBehaviorConfig) {
            super(config);
            this._config = config as TurboSpinEarlyWinDisplayBehaviorConfig;
        }
 
        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new TurboSpinEarlyWinDisplayBehavior(this._config);
        }
 
        /**
         * Called when SHOW_WAYS_PAY_INFO message is received (before symbol animations start).
         * Checks if turbo spin is enabled and displays the win value early if so.
         * @param message Optional message parcel data containing cascade information.
         */
        public trigger(message?: Zen.IMessage): boolean {
            super.trigger(message);
 
            // Check if turbo spin is enabled
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
                Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
            );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
                Zen.Slots.SystemSettingData.TURBO_SPIN
            );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;
 
            // Only show win value early if turbo spin is enabled
            if (isTurboSpin) {
                // Get the current running win amount
                let runningWin: number = Zen.DataManager.getValue<number>(
                    Zen.Slots.WinPresentationData.RUNNING_WIN
                ) || 0;
 
                // If we have cascade data in the message, add the current cascade win amount
                // This ensures we show the win value before animations start
                if (message && message.parcel) {
                    const waysWinPayInfo = message.parcel as Game.IWaysWinPayInfo;
                    if (waysWinPayInfo && waysWinPayInfo.cascades && waysWinPayInfo.cascades.winAmount !== undefined) {
                        runningWin += waysWinPayInfo.cascades.winAmount;
                    }
                }
 
                // Post the win text message to update the console win value immediately
                Zen.Message.postPriority(
                    Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT,
                    { text: runningWin }
                );
            }
 
            return false; // Don't block message propagation
        }
    }
 
    // Register this behavior factory.
    Zen.BehaviorManager.registerFactory(new Zen.BehaviorFactory(
        TurboSpinEarlyWinDisplayBehaviorConfig,
        TurboSpinEarlyWinDisplayBehavior,
        "turboSpinEarlyWinDisplay"
    ));
}