module Game {

    /**
     * Sets up the reel animators and initiates the reel spin
     */
    export class StartSpinningReelsAction extends Zen.BaseAction {

        private _actions: Zen.ActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );

            // Reset symbol matrix entity states
            mainMatrix.operate( Zen.Slots.SymbolMatrixOperations.RESET_STATES );
            bonusMatrix.operate( Zen.Slots.SymbolMatrixOperations.RESET_STATES );

            // Start animators across the main matrix.
            for ( let reelIndex = 0; reelIndex < mainMatrix.size.x; reelIndex++ ) {

                // Get animator config
                const spinConfig = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixSpinAnimatorConfig>( Zen.Slots.SymbolsData.ANIMATOR_CONFIG, "default" );

                // Create animator
                const spinAnimator = Zen.Factory.create<Zen.Slots.SymbolMatrixSpinAnimator>( spinConfig.animatorType, {
                    name: "Animator_" + reelIndex,
                    matrix: mainMatrix,
                    config: spinConfig,
                    timingsIndex: reelIndex,
                } );

                // Get symbol group
                const mainSymbolGroup = Zen.DataManager.getValue<Zen.Slots.SymbolGroup>( Zen.Slots.SymbolsData.SYMBOL_GROUP, "symbolGroup_" + reelIndex );

                // Attach cells to animator
                spinAnimator.attachSymbolGroup( mainSymbolGroup );

                // Attach animator to matrix
                mainMatrix.addAnimator( spinAnimator );

                // Start animator
                spinAnimator.start(
                    new Zen.Slots.SymbolMatrixSpinAnimatorTimings(
                        Zen.DataManager.getValue<Zen.Dictionary<Zen.Dictionary<number[]>>>( Zen.Slots.SymbolsData.CLOCK_TIMINGS )
                    )
                );
            }

            // Start the release animator on the bonus matrix.
            this._actions = new Zen.ActionQueue( "ReleaseBonusReelSymbolsQueue" );
            this._actions.add( new Zen.Slots.ReleaseSymbolsAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, Zen.Slots.DefaultSymbolMatrixPhases.RELEASE ) );
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actions.execute();
        }
    }
}