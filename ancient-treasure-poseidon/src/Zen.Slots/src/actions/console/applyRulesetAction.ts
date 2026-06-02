module Zen.Console {

    /**
     * When executed, applies the ruleset rules by sending out any relevant messages.
     */
    export class ApplyRulesetAction extends BaseAction {

        /**
         * Constructs an instance of ApplyRulesetAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const autoplayAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_AVAILABLE );
            const autoplayCustomAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.HAS_CUSTOM );
            const autoplayCustomAlways: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.HAS_CUSTOM_ALWAYS );
            const autoplayUntilStopAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.HAS_UNTIL_STOP );
            const soundControlsAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.HAS_SOUND_CONTROLS );
            const quickSpinAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const quickStopAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_STOP_AVAILABLE );
            const spacebarToSpinAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Console.ConsoleOptions.SPACE_TO_SPIN_AVAILABLE );
            const poweredByAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED );
            const reelBetMode: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.FEATURE_INFO, "reelBetMode" );
            const tutorialAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.TUTORIAL_AVAILABLE );

            zenDiagnostics.log( "RuleSet - Autoplay Available: " + autoplayAvailable );
            zenDiagnostics.log( "RuleSet - Autoplay Custom Available: " + autoplayCustomAvailable );
            zenDiagnostics.log( "RuleSet - Autoplay Custom Always: " + autoplayCustomAlways );
            zenDiagnostics.log( "RuleSet - Autoplay Until Stop Available: " + autoplayUntilStopAvailable );
            zenDiagnostics.log( "RuleSet - Sound Controls Available: " + soundControlsAvailable );
            zenDiagnostics.log( "RuleSet - Quick Spin Available: " + quickSpinAvailable );
            zenDiagnostics.log( "RuleSet - Quick Stop Available: " + quickStopAvailable );
            zenDiagnostics.log( "RuleSet - Spacebar To Spin Available: " + spacebarToSpinAvailable );
            zenDiagnostics.log( "RuleSet - Powered By Available: " + poweredByAvailable );
            zenDiagnostics.log( "RuleSet - ReelBet Mode: " + String( reelBetMode ) );

            if ( reelBetMode === undefined ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.REELBET_NOT_AVAILABLE );
            } else {
                Zen.Message.postPriority( "REELBET_MODE:" + reelBetMode );
            }

            if ( autoplayAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_NOT_AVAILABLE );
            }

            if ( autoplayCustomAlways ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_CUSTOM_ALWAYS );
            }

            if ( autoplayCustomAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_CUSTOM_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_CUSTOM_NOT_AVAILABLE );
            }

            if ( autoplayUntilStopAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_HAS_STOP_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.AUTOPLAY_HAS_STOP_NOT_AVAILABLE );
            }

            if ( soundControlsAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.SOUND_CONTROLS_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.SOUND_CONTROLS_NOT_AVAILABLE );
            }

            if ( quickSpinAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.QUICK_SPIN_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.QUICK_SPIN_NOT_AVAILABLE );
            }

            if ( quickStopAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.QUICK_STOP_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.QUICK_STOP_NOT_AVAILABLE );
            }

            if ( spacebarToSpinAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.SPACEBAR_TO_SPIN_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.SPACEBAR_TO_SPIN_NOT_AVAILABLE );
            }

            if ( poweredByAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.POWERED_BY_AVAILABLE );
            } else {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.POWERED_BY_NOT_AVAILABLE );
            }

            if ( !tutorialAvailable ) {
                Zen.Message.postPriority( Zen.Slots.RuleSetMessages.DISABLE_TUTORIAL );
            }

            this.complete();
        }
    }
}