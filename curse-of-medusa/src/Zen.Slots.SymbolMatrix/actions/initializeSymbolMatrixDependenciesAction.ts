module Zen.Slots {

    /**
     * Initializes all factory products for symbol matrix dependencies.
     */
    export class InitializeSymbolMatrixDependenciesAction extends Zen.BaseAction {

        /**
         * Creates a InitializeSymbolMatrixDependenciesAction instance.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {

            this.registerDependencies();
            this.complete();
        }

        /**
         * Registers dependencies.
         */
        protected registerDependencies() {

            // Data Providers
            Zen.Factory.register( DefaultSymbolMatrixModelDataProvider, SymbolMatrixModelDataProviderTypes.DEFAULT );

            // Models
            Zen.Factory.register( SymbolMatrixSymbolGridModel, SymbolMatrixModelTypes.GRID );
            Zen.Factory.register( SymbolMatrixSpinModesModel, SymbolMatrixModelTypes.MODES );
            Zen.Factory.register( SymbolMatrixCascadingModel, SymbolMatrixModelTypes.CASCADING );
            Zen.Factory.register( SymbolMatrixReelSetModel, SymbolMatrixModelTypes.REELSET );
            Zen.Factory.register( SymbolMatrixReelOffsetsModel, SymbolMatrixModelTypes.OFFSETS );

            // Animators
            Zen.Factory.register( SymbolMatrixCascadeAnimator, "symbolMatrixCascadeAnimator" );
            Zen.Factory.register( SymbolMatrixInsertAnimator, "symbolMatrixInsertAnimator" );
            Zen.Factory.register( SymbolMatrixPhysicsInsertAnimator, "symbolMatrixPhysicsInsertAnimator" );
            Zen.Factory.register( SymbolMatrixPhysicsTransitAnimator, "symbolMatrixPhysicsTransitAnimator" );
            Zen.Factory.register( SymbolMatrixReleaseAnimator, "symbolMatrixReleaseAnimator" );
            Zen.Factory.register( SymbolMatrixRemoveAnimator, "symbolMatrixRemoveAnimator" );
            Zen.Factory.register( SymbolMatrixSpinAnimator, "symbolMatrixSpinAnimator" );
            Zen.Factory.register( SymbolMatrixTweenAnimator, "symbolMatrixTweenAnimator" );
            Zen.Factory.register( SymbolMatrixNudgeAnimator, "symbolMatrixNudgeAnimator" );

            // Modifiers
            Zen.Factory.register( SymbolMatrixDepthSortModifier, SymbolMatrixModifierTypes.DEPTH_SORT );
            Zen.Factory.register( SymbolMatrixGridLayoutModifier, SymbolMatrixModifierTypes.GRID_LAYOUT );
            Zen.Factory.register( SymbolMatrixJumboModifier, SymbolMatrixModifierTypes.JUMBO );
            Zen.Factory.register( SymbolMatrixMappedSymbolReplacementModifier, SymbolMatrixModifierTypes.MAPPED_SYMBOL_REPLACEMENT );
            Zen.Factory.register( SymbolMatrixRandomResultSymbolReplacementModifier, SymbolMatrixModifierTypes.RANDOM_RESULT_SYMBOL_REPLACEMENT );
            Zen.Factory.register( SymbolMatrixShiftModifier, SymbolMatrixModifierTypes.SHIFT );
            Zen.Factory.register( SymbolMatrixSpinSpeedAnimationStateModifier, SymbolMatrixModifierTypes.SPIN_SPEED_ANIMATION_STATE );
            Zen.Factory.register( SymbolMatrixSymbolTrailModifier, SymbolMatrixModifierTypes.SYMBOL_TRAIL );
            Zen.Factory.register( SymbolMatrixUpdateSymbolModifier, SymbolMatrixModifierTypes.UPDATE_SYMBOL );
            Zen.Factory.register( SymbolMatrixGroupedStackModifier, SymbolMatrixModifierTypes.GROUPED_STACK );

            // Projectors
            Zen.Factory.register( SymbolMatrixGridProjector, SymbolMatrixProjectorTypes.GRID );

            // Calculators
            Zen.Factory.register( SymbolMatrixAnimatorGridCascadingDelayCalculator, SymbolMatrixCascadingDelayCalculatorTypes.GRID );
        }
    }
}
