module Game {

    /**
     * Creates a "SpinInformation" object and sends SPIN_START
     */
    export class SendSpinStartAction extends Zen.BaseAction {

        /**
         * Creates a new SendSpinStartAction instance.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );

            let spinInformation = new Zen.Slots.SpinInformation();

            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const quickSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );

            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;
            const isQuickSpin: boolean = quickSpinAllowed && ( quickSpinEnabled || isTurboSpin );

            spinInformation.isQuickSpin = isQuickSpin;
            spinInformation.spinSpeed = (
                isTurboSpin ? Zen.Slots.SpinSpeed.TURBO :
                    ( isQuickSpin ? Zen.Slots.SpinSpeed.QUICK : Zen.Slots.SpinSpeed.NORMAL )
            );

            if ( Zen.ArrayUtilities.contains( GameDataContainer.FREE_SPINS_START_ROUND_STATES, gameState ) ) {
                spinInformation.spinMethod = Zen.Slots.SpinMethod.FREE_SPINS;
                spinInformation.shouldStopAutoplay = true;
            } else if ( Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE ) ) {
                spinInformation.spinMethod = Zen.Slots.SpinMethod.AUTO_PLAY;
            } else {
                spinInformation.spinMethod = Zen.DataManager.getValue<string>( Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD );
                if ( spinInformation.spinMethod === undefined ) {
                    let clientMode = Zen.DataManager.getValue<string>( Zen.DeviceClientInfo.CLIENT_MODE );
                    spinInformation.spinMethod =
                        ( ( clientMode === Zen.DeviceClientType.DESKTOP ) ? Zen.Slots.SpinMethod.CLICK : Zen.Slots.SpinMethod.TAP );
                }
            }

            Zen.DataManager.setValue( Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD, undefined );
            Zen.DataManager.setValue( Zen.Slots.GameData.SPIN_INFO, spinInformation );

            Zen.Message.postPriority( Zen.Slots.ReelMessage.SPIN_START, spinInformation );
            Zen.Message.postPriority( Zen.AnalyticsMessages.ANALYTICS_SEND_SPIN_REQUEST_DATA, spinInformation );

            // Set spin start timestamp
            Zen.DataManager.setValue( Zen.Slots.SymbolsData.SPIN_START_TIMESTAMP, Zen.TimeUtilities.currentTime );

            this.complete();
        }
    }
}