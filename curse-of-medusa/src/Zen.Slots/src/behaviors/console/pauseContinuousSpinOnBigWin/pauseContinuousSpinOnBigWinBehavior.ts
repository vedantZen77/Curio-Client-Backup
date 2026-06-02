/// <reference path="pauseContinuousSpinOnBigWinBehaviorConfig.ts" />

module Zen.Console {

    /**
     * Pauses continuous spinning during forced turbo mode when big win thresholds are hit,
     * allowing the banner and win value to display for a configurable duration before resuming.
     */
    export class PauseContinuousSpinOnBigWinBehavior extends Zen.BaseBehavior {

        private _delaySeconds: number;
        private _gracePeriodSeconds: number;
        private _listenMessages: string[];
        private _resumeTimerName?: string;
        private _isPaused: boolean = false;
        private _skipFlagWasSet: boolean = false;
        private _visibilityCheckTimerName?: string;
        private _bigWinShown: boolean = false;
        private _resumeCooldownTimerName?: string;
        private _isInResumeCooldown: boolean = false;

        public constructor( config: PauseContinuousSpinOnBigWinBehaviorConfig ) {
            super( config );
            this._delaySeconds = config.delaySeconds;
            this._gracePeriodSeconds = config.gracePeriodSeconds;
            this._listenMessages = config.listenMessages;
        }

        public clone(): Zen.IBehavior {
            return new PauseContinuousSpinOnBigWinBehavior( this._config as PauseContinuousSpinOnBigWinBehaviorConfig );
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Subscribe to all configured big win threshold messages
            for ( const messageCode of this._listenMessages ) {
                this.subscribe( messageCode, this.onBigWinThresholdHit.bind( this ) );
            }

            // Subscribe to GAME_START_ROUND to prevent win value from hiding during pause
            this.subscribe( "GAME_START_ROUND", this.onGameStartRound.bind( this ) );

            // Subscribe to fade-out messages to prevent win value from hiding during pause
            this.subscribe( "Game.BigWin.Operations.DO_FADE_OUT", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "Config.BigWin.Operations.DO_FADE_OUT_IMMEDIATELY", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "Config.BigWin.Notifications.ON_GENERIC_BASIC_WIN_LINGER_COMPLETE", this.onFadeOutMessage.bind( this ) );
            this.subscribe( Zen.Slots.FinancialMessage.BET_CHANGED, this.onFadeOutMessage.bind( this ) );
            this.subscribe( Zen.Console.KeyboardSpinControllerMessages.HOLD_ENDED, this.onHoldEnded.bind( this ) );
            this.subscribe( "Config.BigWin.Notifications.SCRIM_CLICKED", this.onScrimClicked.bind( this ) );
        }

        public destroy(): void {
            this.clearResumeTimer();
            this.clearVisibilityCheckTimer();
            this.clearResumeCooldown();
            this._isPaused = false;
            this._bigWinShown = false;
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED, false );
            // Restore the skip flag if we temporarily cleared it
            if ( this._skipFlagWasSet ) {
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
                this._skipFlagWasSet = false;
            }
            
            super.destroy();
        }

        /**
         * Handles big win threshold notifications.
         * If forced turbo is active, pauses continuous spinning and schedules a resume.
         */
        private onBigWinThresholdHit( message: Zen.IMessage ): boolean {
            // Check if forced turbo is active (Space key held for turbo spin)
            const forcedTurboActive: boolean = Zen.DataManager.getValue<boolean>(
                Game.General.Data.FORCED_TURBO_ACTIVE
            ) === true;

            if ( !forcedTurboActive ) {
                // Not in forced turbo mode, no need to pause
                return true;
            }

            // If in resume cooldown, ignore big win messages to prevent blinking
            if ( this._isInResumeCooldown ) {
                return true;
            }

            // If already paused and big win already shown, don't re-trigger
            if ( this._isPaused && this._bigWinShown ) {
                return true;
            }

            // Clear any existing resume timer
            this.clearResumeTimer();

            // Mark as paused and big win shown
            this._isPaused = true;
            this._bigWinShown = true;

            // Temporarily allow big win banner to show by clearing the skip flag
            // This allows the banner to appear even during forced turbo
            this._skipFlagWasSet = true;
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, false );

            // Pause continuous spinning
            Zen.Message.postPriority( Zen.Console.KeyboardSpinControllerMessages.PAUSE_CONTINUOUS_SPIN );

            // Ensure both win value and big win container are visible
            this.ensureWinValueVisible();
            this.ensureBigWinContainerVisible();

            // Start a continuous visibility check timer to keep win value visible
            this.startVisibilityCheckTimer();

            // Schedule resume after grace period (min display time so player can release key)
            const effectiveDelay = Math.max( this._delaySeconds, this._gracePeriodSeconds );
            this._resumeTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_ResumeContinuousSpin",
                effectiveDelay,
                this.onResumeTimerElapsed.bind( this )
            );

            return true;
        }

        /**
         * Called when the resume timer elapses (key still held past grace period).
         * Fades out big win and win value, then resumes continuous spinning.
         */
        private onResumeTimerElapsed(): void {
            this._resumeTimerName = undefined;
            this._isPaused = false;
            this._bigWinShown = false;
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED, false );

            this.clearVisibilityCheckTimer();

            // Restore the skip flag if we temporarily cleared it
            if ( this._skipFlagWasSet ) {
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
                this._skipFlagWasSet = false;
            }

            // Post messages to trigger auto-hide behavior and fade out
            // This ensures both containers fade out properly after the delay
            Zen.Message.postPriority( "Game.BigWin.Operations.DO_FADE_OUT" );
            Zen.Message.postPriority( "Config.BigWin.Notifications.ON_GENERIC_BIG_WIN_COUNTING_COMPLETE" );
            
            // Also explicitly hide both containers to ensure they fade out
            // The auto-hide behavior will handle the fade timing, but we ensure they're hidden
            this.hideBigWinContainer();
            this.hideWinValueContainer();

            // Start a cooldown period to prevent big win from showing again immediately
            this.startResumeCooldown();

            // Check if forced turbo is still active before resuming
            const forcedTurboActive: boolean = Zen.DataManager.getValue<boolean>(
                Game.General.Data.FORCED_TURBO_ACTIVE
            ) === true;

            if ( forcedTurboActive ) {
                Zen.Message.postPriority( Zen.Console.KeyboardSpinControllerMessages.RESUME_CONTINUOUS_SPIN );
            }
        }

        /**
         * When the player releases the key during the grace period: cancel auto-dismiss,
         * set BIG_WIN_GRACE_PERIOD_RELEASED so keyboard keeps FORCED_TURBO_ACTIVE true
         * (win value and scrim stay visible until spin or click).
         */
        private onHoldEnded( message: Zen.IMessage ): boolean {
            if ( !this._isPaused || !this._bigWinShown ) {
                return true;
            }
            this.clearResumeTimer();
            this.clearVisibilityCheckTimer();
            this._isPaused = false;
            this._bigWinShown = false;
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED, true );
            if ( this._skipFlagWasSet ) {
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
                this._skipFlagWasSet = false;
            }
            this.ensureWinValueVisible();
            this.ensureBigWinContainerVisible();
            const self = this;
            setTimeout( function(): void {
                if ( Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED ) === true ) {
                    self.ensureWinValueVisible();
                    self.ensureBigWinContainerVisible();
                }
            }, 0 );
            return true;
        }

        /**
         * When scrim is clicked after the player released during grace period: clear flags and dismiss big win.
         */
        private onScrimClicked( message: Zen.IMessage ): boolean {
            const graceReleased = Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED ) === true;
            if ( !graceReleased ) {
                return true;
            }
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED, false );
            Zen.DataManager.setValue( Game.General.Data.FORCED_TURBO_ACTIVE, false );
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
            Zen.Message.postPriority( "Config.BigWin.Operations.DO_FADE_OUT_IMMEDIATELY" );
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT );
            return true;
        }

        /**
         * During grace-period pause, re-apply visibility if something tries to fade out the big win.
         */
        private onFadeOutMessage( message: Zen.IMessage ): boolean {
            if ( this._isPaused && this._bigWinShown ) {
                // During pause, re-apply visibility to prevent fade-out
                this.ensureWinValueVisible();
                // Only ensure big win container visibility if it's already been shown
                // This prevents double appearance
                this.ensureBigWinContainerVisible();
                // Don't block the message, just ensure visibility
            }
            return false;
        }

        /**
         * On new round: clear grace-period flag and, if player had released during grace, clear FORCED_TURBO_ACTIVE.
         * During pause, re-apply win value visibility.
         */
        private onGameStartRound( message: Zen.IMessage ): boolean {
            const wasGraceReleased = Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED ) === true;
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED, false );
            if ( wasGraceReleased ) {
                Zen.DataManager.setValue( Game.General.Data.FORCED_TURBO_ACTIVE, false );
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
            }
            if ( this._isPaused && this._bigWinShown ) {
                this.ensureWinValueVisible();
            }
            return false;
        }

        /**
         * Ensures the win summary value container stays visible.
         * Aggressively sets visibility on both container and child objects.
         */
        private ensureWinValueVisible(): void {
            let winSummaryContainer: Zen.GameObject | undefined;

            // Try to find winSummaryValueContainer through Entities registry
            const namedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( namedEntities && namedEntities.length > 0 ) {
                winSummaryContainer = namedEntities[ 0 ] as Zen.GameObject;
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    winSummaryContainer = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                }
            }

            if ( winSummaryContainer ) {
                // Set visibility on the container itself
                winSummaryContainer.alpha = 1.0;
                winSummaryContainer.isVisible = true;

                // Also ensure child objects are visible (winSummaryValueGameObject)
                // Hide the scrim during big win presentation
                const children = winSummaryContainer.children;
                if ( children ) {
                    for ( let i = 0; i < children.length; i++ ) {
                        const child = children[ i ] as Zen.GameObject;
                        if ( child ) {
                            if ( child.name === "winSummaryValueGameObject" ) {
                                // Show the win value text
                                child.alpha = 1.0;
                                child.isVisible = true;
                            } else if ( child.name === "winSummaryTotalWinValueScrim" ) {
                                // Hide the scrim during big win presentation
                                child.alpha = 0.0;
                                child.isVisible = false;
                            }
                        }
                    }
                }

                // Use setTimeout to re-apply visibility after other behaviors may have hidden it
                setTimeout( () => {
                    if ( winSummaryContainer ) {
                        winSummaryContainer.alpha = 1.0;
                        winSummaryContainer.isVisible = true;
                    }
                }, 0 );
            }
        }

        /**
         * Ensures the big win container is visible.
         * Only shows it once per pause period to prevent double appearance.
         * Also ensures the big win scrim is shown when container is visible.
         */
        private ensureBigWinContainerVisible(): void {
            // Only show big win container once per pause period
            if ( !this._bigWinShown ) {
                return;
            }

            // Try to find bigWinContainer through Entities registry
            const namedEntities = Zen.Entities.names[ "bigWinContainer" ];
            if ( namedEntities && namedEntities.length > 0 ) {
                const bigWinContainer = namedEntities[ 0 ] as Zen.GameObject;
                if ( bigWinContainer ) {
                    // Find the bigWinController child which has the alpha control
                    const children = bigWinContainer.children;
                    if ( children ) {
                        for ( let i = 0; i < children.length; i++ ) {
                            const child = children[ i ] as Zen.GameObject;
                            if ( child && child.name === "bigWinController" ) {
                                // Only show if not already visible to prevent double appearance
                                if ( child.alpha < 1.0 || !child.isVisible ) {
                                    child.alpha = 1.0;
                                    child.isVisible = true;
                                }
                                break;
                            }
                        }
                    }
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const bigWinContainer = master.getObject( "bigWinContainer" ) as Zen.GameObject;
                    if ( bigWinContainer ) {
                        const children = bigWinContainer.children;
                        if ( children ) {
                            for ( let i = 0; i < children.length; i++ ) {
                                const child = children[ i ] as Zen.GameObject;
                                if ( child && child.name === "bigWinController" ) {
                                    // Only show if not already visible to prevent double appearance
                                    if ( child.alpha < 1.0 || !child.isVisible ) {
                                        child.alpha = 1.0;
                                        child.isVisible = true;
                                    }
                                    break;
                                }
                            }
                        }
                    }
                }
            }

            // Ensure big win scrim is also visible when container is visible
            const scrimNamedEntities = Zen.Entities.names[ "bigWinScrimContainer" ];
            if ( scrimNamedEntities && scrimNamedEntities.length > 0 ) {
                const scrimContainer = scrimNamedEntities[ 0 ] as Zen.GameObject;
                if ( scrimContainer ) {
                    scrimContainer.alpha = 1.0;
                    scrimContainer.isVisible = true;
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const scrimContainer = master.getObject( "bigWinScrimContainer" ) as Zen.GameObject;
                    if ( scrimContainer ) {
                        scrimContainer.alpha = 1.0;
                        scrimContainer.isVisible = true;
                    }
                }
            }
        }

        /**
         * Cancels any active resume timer.
         */
        private clearResumeTimer(): void {
            if ( this._resumeTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._resumeTimerName );
                this._resumeTimerName = undefined;
            }
        }

        /**
         * Starts a timer that continuously checks and ensures win value visibility during pause.
         */
        private startVisibilityCheckTimer(): void {
            this.clearVisibilityCheckTimer();
            // Check every 0.05 seconds to ensure visibility (faster response)
            this._visibilityCheckTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_VisibilityCheck",
                0.05,
                this.onVisibilityCheckTick.bind( this )
            );
        }

        /**
         * Called periodically to ensure win value stays visible during pause.
         * Stops checking once the resume timer has elapsed to allow fade-out.
         */
        private onVisibilityCheckTick(): void {
            this._visibilityCheckTimerName = undefined;
            if ( this._isPaused && this._bigWinShown && this._resumeTimerName !== undefined ) {
                // Only ensure visibility if we're still in the pause period
                // Once resume timer elapses, stop checking to allow fade-out
                this.ensureWinValueVisible();
                // Only ensure big win container visibility if it's already been shown
                this.ensureBigWinContainerVisible();
                // Restart the timer to continue checking
                this.startVisibilityCheckTimer();
            }
        }

        /**
         * Cancels the visibility check timer.
         */
        private clearVisibilityCheckTimer(): void {
            if ( this._visibilityCheckTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._visibilityCheckTimerName );
                this._visibilityCheckTimerName = undefined;
            }
        }

        /**
         * Explicitly hides the win value container to prevent it from staying visible.
         */
        private hideWinValueContainer(): void {
            // Hide winSummaryValueContainer
            const winNamedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamedEntities && winNamedEntities.length > 0 ) {
                const winContainer = winNamedEntities[ 0 ] as Zen.GameObject;
                if ( winContainer ) {
                    winContainer.alpha = 0.0;
                    winContainer.isVisible = false;
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const winContainer = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                    if ( winContainer ) {
                        winContainer.alpha = 0.0;
                        winContainer.isVisible = false;
                    }
                }
            }
        }

        /**
         * Explicitly hides the big win container and scrim to prevent blinking.
         */
        private hideBigWinContainer(): void {
            // Hide bigWinContainer
            const bigWinNamedEntities = Zen.Entities.names[ "bigWinContainer" ];
            if ( bigWinNamedEntities && bigWinNamedEntities.length > 0 ) {
                const bigWinContainer = bigWinNamedEntities[ 0 ] as Zen.GameObject;
                if ( bigWinContainer ) {
                    const children = bigWinContainer.children;
                    if ( children ) {
                        for ( let i = 0; i < children.length; i++ ) {
                            const child = children[ i ] as Zen.GameObject;
                            if ( child && child.name === "bigWinController" ) {
                                child.alpha = 0.0;
                                child.isVisible = false;
                                break;
                            }
                        }
                    }
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const bigWinContainer = master.getObject( "bigWinContainer" ) as Zen.GameObject;
                    if ( bigWinContainer ) {
                        const children = bigWinContainer.children;
                        if ( children ) {
                            for ( let i = 0; i < children.length; i++ ) {
                                const child = children[ i ] as Zen.GameObject;
                                if ( child && child.name === "bigWinController" ) {
                                    child.alpha = 0.0;
                                    child.isVisible = false;
                                    break;
                                }
                            }
                        }
                    }
                }
            }

            // Hide bigWinScrimContainer
            const scrimNamedEntities = Zen.Entities.names[ "bigWinScrimContainer" ];
            if ( scrimNamedEntities && scrimNamedEntities.length > 0 ) {
                const scrimContainer = scrimNamedEntities[ 0 ] as Zen.GameObject;
                if ( scrimContainer ) {
                    scrimContainer.alpha = 0.0;
                    scrimContainer.isVisible = false;
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const scrimContainer = master.getObject( "bigWinScrimContainer" ) as Zen.GameObject;
                    if ( scrimContainer ) {
                        scrimContainer.alpha = 0.0;
                        scrimContainer.isVisible = false;
                    }
                }
            }
        }

        /**
         * Starts a cooldown period after resuming to prevent big win from showing again immediately.
         */
        private startResumeCooldown(): void {
            this.clearResumeCooldown();
            this._isInResumeCooldown = true;
            // Cooldown for 0.5 seconds to prevent blinking when next spin starts
            this._resumeCooldownTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_ResumeCooldown",
                0.5,
                this.onResumeCooldownElapsed.bind( this )
            );
        }

        /**
         * Called when the resume cooldown timer elapses.
         */
        private onResumeCooldownElapsed(): void {
            this._resumeCooldownTimerName = undefined;
            this._isInResumeCooldown = false;
        }

        /**
         * Cancels the resume cooldown timer.
         */
        private clearResumeCooldown(): void {
            if ( this._resumeCooldownTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._resumeCooldownTimerName );
                this._resumeCooldownTimerName = undefined;
            }
            this._isInResumeCooldown = false;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( PauseContinuousSpinOnBigWinBehaviorConfig, PauseContinuousSpinOnBigWinBehavior, "pauseContinuousSpinOnBigWin" )
    );
}