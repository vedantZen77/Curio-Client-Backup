module Game {

    /**
     * Handles the stopping of the reel animators
     */
    export class StopSpinningReelsAction extends Zen.BaseAction {
        private _matrixName: string;
        private _spinResult: Zen.Slots.ISpinResult;
        private _actions: Zen.ActionQueue;
        private _numAnimators: number = 0;
        private _numAnimatorsComplete: number = 0;
        private _waitingForUltimateMaxways: boolean = false;

        /**
         * Creates a new StopSpinningReelsAction.
         * @param matrixName The name of the matrix associated with this action.
         * @param spinResult The spinResult used with this action.
         */
        public constructor( matrixName: string, spinResult: Zen.Slots.ISpinResult ) {
            super();
            this._matrixName = matrixName;
        }

        /**
         * Performs destruction routines on this action.
         */
        public destroy(): void {
            super.destroy();

            this._spinResult = undefined;
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            // Check if Ultimate Maxways animation is currently playing
            // NOTE: We DON'T trigger the animation - that's handled by ultimateMaxwaysDetectionBehavior
            // We ONLY wait if it's already playing
            const isUltimateMaxwaysPlaying = Zen.DataManager.getValue<boolean>(
                Game.UltimateMaxways.Data.ANIMATION_PLAYING
            );

            if ( isUltimateMaxwaysPlaying ) {
                // Wait for Ultimate Maxways animation to complete before stopping reels
                // console.log("[StopSpinningReelsAction] Ultimate Maxways animation is playing, waiting for completion...");
                this._waitingForUltimateMaxways = true;
                
                // Subscribe to the hide message which indicates animation is complete
                this.subscribe(
                    "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION",
                    this.onUltimateMaxwaysComplete.bind( this )
                );
                
                // Keep reels spinning - don't stop them yet
                return;
            }

            // No Ultimate Maxways animation, proceed with normal stop
            this.stopReels();
        }

        /**
         * Called when Ultimate Maxways animation completes and is hidden.
         */
        private onUltimateMaxwaysComplete( message?: Zen.IMessage ): boolean {
            // console.log("[StopSpinningReelsAction] Ultimate Maxways animation complete, now stopping reels...");
            this._waitingForUltimateMaxways = false;
            // Now stop the reels
            this.stopReels();
            
            return false;
        }

        /**
         * Stops the spinning reels.
         */
        private stopReels(): void {
            const mainMatrix: Zen.Slots.ISymbolMatrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );

            // Notify that the reel stop sequence has begun.
            Zen.Message.post( Game.General.Notifications.ON_REEL_BEGIN_STOPPING );

            // Stop animators
            for ( let i = 0; i < mainMatrix.size.x; i++ ) {
                const animator = mainMatrix.getAnimator<Zen.Slots.SymbolMatrixSpinAnimator>( "Animator_" + i );

                if ( animator ) {
                    animator.onAnimationComplete.registerListener( this, this.onAnimatorComplete.bind( this ) );
                    animator.stop();
                    this._numAnimators++;
                }
            }

            // Start the release animator on the bonus matrix.
            this._actions = new Zen.ActionQueue( "InsertBonusReelSymbolsQueue" );
            this._actions.subscribeToCompletion( this, this.checkForCompletion.bind( this ) );
            this._actions.execute();

            // Immediately complete if no active animators found
            if ( this._numAnimators === 0 && !this._actions.isRunning ) {
                this.complete();
            }
        }

        /**
         * Listener for the animator complete signal. Completes this action if all animators are complete.
         */
        private onAnimatorComplete(): void {
            this._numAnimatorsComplete++;
            this.checkForCompletion();
        }

        private checkForCompletion(): void {
            if ( this._numAnimatorsComplete === this._numAnimators && !this._actions.isRunning ) {
                this.complete();
            }
        }
    }
}