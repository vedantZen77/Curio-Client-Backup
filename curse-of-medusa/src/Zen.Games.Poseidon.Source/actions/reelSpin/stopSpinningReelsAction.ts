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
            this._actions.add( new Zen.Slots.InsertSymbolsAction(
                GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
                GameUtilities.getBonusMatrixSymbols( "initialState" ),
                `${Zen.Slots.DefaultSymbolMatrixPhases.INSERT}:${GameDataContainer.BONUS_SYMBOL_MATRIX_NAME}`
            ) );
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