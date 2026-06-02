/// <reference path="autoHideWinAfterPresentationConfig.ts" />

module Zen.Console {

    export class AutoHideWinAfterPresentationBehavior extends Zen.BaseBehavior {

        private _normalHideSeconds: number;
        private _turboHideSeconds: number;
        private _holdTurboHideSeconds: number;
        private _triggerMessages: string[];
        private _immediateHideMessages: string[];

        private _hideTimerName?: string;

        public constructor( config: AutoHideWinAfterPresentationConfig ) {
            super( config );
            this._normalHideSeconds = config.normalHideSeconds;
            this._turboHideSeconds = config.turboHideSeconds;
            this._holdTurboHideSeconds = config.holdTurboHideSeconds;
            this._triggerMessages = config.triggerMessages;
            this._immediateHideMessages = config.immediateHideMessages;
        }

        public clone(): Zen.IBehavior {
            return new AutoHideWinAfterPresentationBehavior( this._config as AutoHideWinAfterPresentationConfig );
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            for ( const code of this._triggerMessages ) {
                this.subscribe( code, this.onPresentationEnd.bind( this ) );
            }

            for ( const code of this._immediateHideMessages ) {
                this.subscribe( code, this.onImmediateHide.bind( this ) );
            }

            // Also hide if player manually interrupts presentation
            this.subscribe( "${Zen.Slots.WinPresentationMessage.WIN_INTERRUPT}", this.onImmediateHide.bind( this ) );
        }

        public destroy(): void {
            this.clearHideTimer();
            super.destroy();
        }

        private onPresentationEnd( message: Zen.IMessage ): boolean {
            // Decide duration based on spin mode
            const isTurbo =
              Zen.DataManager.getValue<boolean>(
                Zen.Slots.GameData.DO_TURBO_SPIN
              ) === true;

              const isHoldTurbo = Zen.DataManager.getValue<boolean>(
                Game.General.Data.FORCED_TURBO_ACTIVE
              ) === true;

            const wait = isTurbo ? this._turboHideSeconds : isHoldTurbo ? this._holdTurboHideSeconds : this._normalHideSeconds;

            // Check if there's actually a win amount (from spin result)
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            const hasWinAmount = spinResult && spinResult.winAmount && spinResult.winAmount > 0;

            // Check if win value container is visible
            const winContainer = this.getWinValueContainer();
            const hasWinValue = winContainer && winContainer.isVisible && winContainer.alpha > 0;

            // For hold turbo mode, if there's a win amount, set the flag to coordinate with keyboard spin controller
            // The win value might appear slightly after the message, so we'll check visibility with a delay too
            if ( isHoldTurbo && hasWinAmount ) {
                // Set the flag immediately if win value is already visible
                if ( hasWinValue ) {
                    Zen.DataManager.setValue( "Console.WinValueDisplay.ACTIVE", true );
                    Zen.DataManager.setValue( "Console.WinValueDisplay.DURATION", wait );
                } else {
                    // Win value might appear after a short delay, check again
                    Zen.TimerManager.startUniqueTimer(
                        this.name + "_CheckWinValueVisibility",
                        0.1,
                        () => {
                            const delayedWinContainer = this.getWinValueContainer();
                            const delayedHasWinValue = delayedWinContainer && delayedWinContainer.isVisible && delayedWinContainer.alpha > 0;
                            
                            if ( delayedHasWinValue ) {
                                // Set the flag now that we know the win value is visible
                                Zen.DataManager.setValue( "Console.WinValueDisplay.ACTIVE", true );
                                Zen.DataManager.setValue( "Console.WinValueDisplay.DURATION", wait );
                            } else {
                                // Even if not visible, if there's a win amount, set the flag
                                // The keyboard spin controller will check visibility itself
                                Zen.DataManager.setValue( "Console.WinValueDisplay.ACTIVE", true );
                                Zen.DataManager.setValue( "Console.WinValueDisplay.DURATION", wait );
                            }
                        }
                    );
                }
            }

            this.clearHideTimer();
            this._hideTimerName = Zen.TimerManager.startUniqueTimer( this.name + "_AutoHide", wait, this.onHideTimerElapsed.bind( this ) );

            return true;
        }

        private onImmediateHide( message: Zen.IMessage ): boolean {
            this.clearHideTimer();
            this.hideWinAndBigWin();
            // Clear win value display active flag when hiding immediately
            Zen.DataManager.setValue( "Console.WinValueDisplay.ACTIVE", false );
            return true;
        }

        private onHideTimerElapsed(): void {
            this._hideTimerName = undefined;
            this.hideWinAndBigWin();
            
            // Clear win value display active flag when hiding completes
            Zen.DataManager.setValue( "Console.WinValueDisplay.ACTIVE", false );
        }

        private clearHideTimer(): void {
            if ( this._hideTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._hideTimerName );
                this._hideTimerName = undefined;
            }
        }

        private hideWinAndBigWin(): void {
            // Hide win summary container
            const winNamed = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamed && winNamed.length > 0 ) {
                const win = winNamed[ 0 ] as Zen.GameObject;
                if ( win ) {
                    win.alpha = 0;
                    win.isVisible = false;
                }
            } else {
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const win = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                    if ( win ) {
                        win.alpha = 0;
                        win.isVisible = false;
                    }
                }
            }

            // Hide big win container and scrim
            const bigNamed = Zen.Entities.names[ "bigWinContainer" ];
            if ( bigNamed && bigNamed.length > 0 ) {
                const big = bigNamed[ 0 ] as Zen.GameObject;
                if ( big && big.children ) {
                    for ( let i = 0; i < big.children.length; i++ ) {
                        const child = big.children[ i ] as Zen.GameObject;
                        if ( child && child.name === "bigWinController" ) {
                            child.alpha = 0;
                            child.isVisible = false;
                        }
                    }
                }
            }

            const scrimNamed = Zen.Entities.names[ "bigWinScrimContainer" ];
            if ( scrimNamed && scrimNamed.length > 0 ) {
                const scrim = scrimNamed[ 0 ] as Zen.GameObject;
                if ( scrim ) {
                    scrim.alpha = 0;
                    scrim.isVisible = false;
                }
            }

            // Mark presentation as closed so repeated clicks don't re-open win value
            try {
                Zen.DataManager.setValue( (Game.General.Data as any).WIN_PRESENTATION_CLOSED, true );
            } catch ( e ) {
                // ignore if DataManager unavailable
            }
        }

        private getWinValueContainer(): Zen.GameObject | undefined {
            const winNamed = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamed && winNamed.length > 0 ) {
                return winNamed[ 0 ] as Zen.GameObject;
            } else {
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    return master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                }
            }
            return undefined;
        }

    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( AutoHideWinAfterPresentationConfig, AutoHideWinAfterPresentationBehavior, "autoHideWinAfterPresentation" )
    );

}
