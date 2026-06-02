module Game {

    /**
     * Creates a "SpinInformation" object and sends SPIN_START
     */
    export class SendSpinStartAction extends Zen.BaseAction {

        /**
         * Data key to check if Ultimate Maxways animation is playing
         */
        private static readonly ULTIMATE_MAXWAYS_PLAYING_KEY: string = "Game.Maxways.UltimateMaxwaysPlaying";

        /**
         * Flag to track if we're waiting for Ultimate Maxways animation
         */
        private _waitingForUltimateMaxways: boolean = false;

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
          const gameState: string = Zen.DataManager.getValue(
            Zen.Slots.GameServiceData.GAME_STATE
          );

          let spinInformation = new Zen.Slots.SpinInformation();

          const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
            Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
          );
          const quickSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
            Zen.Slots.SystemSettingData.QUICK_SPIN
          );
          const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
            Zen.Slots.SystemSettingData.TURBO_SPIN
          );

          const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;
          const isQuickSpin: boolean =
            quickSpinAllowed && (quickSpinEnabled || isTurboSpin);

          spinInformation.isQuickSpin = isQuickSpin;
          spinInformation.spinSpeed = isTurboSpin
            ? Zen.Slots.SpinSpeed.TURBO
            : isQuickSpin
            ? Zen.Slots.SpinSpeed.QUICK
            : Zen.Slots.SpinSpeed.NORMAL;

          if (
            Zen.ArrayUtilities.contains(
              GameDataContainer.FREE_SPINS_START_ROUND_STATES,
              gameState
            )
          ) {
            spinInformation.spinMethod = Zen.Slots.SpinMethod.FREE_SPINS;
            // Only stop regular autoplay if it's currently active (don't interfere with free spin autoplay)
            const regularAutoPlayActive = Zen.DataManager.getValue<boolean>(
              Zen.Slots.AutoPlayData.IS_ACTIVE
            );
            spinInformation.shouldStopAutoplay = regularAutoPlayActive;
          } else if (
            Zen.DataManager.getValue<boolean>(Zen.Slots.AutoPlayData.IS_ACTIVE)
          ) {
            spinInformation.spinMethod = Zen.Slots.SpinMethod.AUTO_PLAY;
          } else {
            spinInformation.spinMethod = Zen.DataManager.getValue<string>(
              Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD
            );
            if (spinInformation.spinMethod === undefined) {
              let clientMode = Zen.DataManager.getValue<string>(
                Zen.DeviceClientInfo.CLIENT_MODE
              );
              spinInformation.spinMethod =
                clientMode === Zen.DeviceClientType.DESKTOP
                  ? Zen.Slots.SpinMethod.CLICK
                  : Zen.Slots.SpinMethod.TAP;
            }
          }

          Zen.DataManager.setValue(
            Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD,
            undefined
          );
          Zen.DataManager.setValue(
            Zen.Slots.GameData.SPIN_INFO,
            spinInformation
          );

          Zen.Message.postPriority(
            Zen.Slots.ReelMessage.SPIN_START,
            spinInformation
          );
          Zen.Message.postPriority(
            Zen.AnalyticsMessages.ANALYTICS_SEND_SPIN_REQUEST_DATA,
            spinInformation
          );

          // Set spin start timestamp
          Zen.DataManager.setValue(
            Zen.Slots.SymbolsData.SPIN_START_TIMESTAMP,
            Zen.TimeUtilities.currentTime
          );

          // Check if Ultimate Maxways animation is currently playing
          const isUltimateMaxwaysPlaying = Zen.DataManager.getValue<boolean>(
            SendSpinStartAction.ULTIMATE_MAXWAYS_PLAYING_KEY
          );

          if (isUltimateMaxwaysPlaying) {
            // Wait for Ultimate Maxways animation to complete before starting spin
            console.log(
              "[SendSpinStartAction] Ultimate Maxways animation is playing, waiting for completion..."
            );
            this._waitingForUltimateMaxways = true;

            // Subscribe to the hide message which indicates animation is complete
            this.subscribe(
              "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION",
              this.onUltimateMaxwaysComplete.bind(this)
            );

            // Don't start spin yet - wait for animation to complete
            return;
          }

          // No Ultimate Maxways animation, proceed with normal spin start
          this.startSpin();

        }

        /**
         * Called when Ultimate Maxways animation completes and is hidden.
         */
        private onUltimateMaxwaysComplete(message?: Zen.IMessage): boolean {
            console.log("[SendSpinStartAction] Ultimate Maxways animation complete, now starting spin...");
            this._waitingForUltimateMaxways = false;
            
            // Now start the spin
            this.startSpin();
            
            return false;
        }

        /**
         * Starts the spin by creating SpinInformation and posting SPIN_START message.
         */
        private startSpin(): void {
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