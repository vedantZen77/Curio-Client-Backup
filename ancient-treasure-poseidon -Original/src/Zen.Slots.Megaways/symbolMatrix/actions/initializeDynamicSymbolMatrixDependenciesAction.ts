module Zen.Slots {

    /**
     * Initializes all factory products for dynamic symbol matrix dependencies.
     * NOTE: InitializeSymbolMatrixDependenciesAction must be used to initialize normal dependencies. 
     * Use InitializeDynamicSymbolMatrixDependenciesActionBuilder to initialize both.
     */
    export class InitializeDynamicSymbolMatrixDependenciesAction extends Zen.BaseAction {

        /**
         * Creates a InitializeDynamicSymbolMatrixDependenciesAction instance.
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

            // Dynamic symbol size animators
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeSpinAnimator, "symbolMatrixDynamicSymbolSizeSpinAnimator" );
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeCascadeAnimator, "symbolMatrixDynamicSymbolSizeCascadeAnimator" );
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeInsertAnimator, "symbolMatrixDynamicSymbolSizeInsertAnimator" );
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizePhysicsInsertAnimator, "symbolMatrixDynamicSymbolSizePhysicsInsertAnimator" );

            // Modifiers
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeGridLayoutModifier, SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_GRID_LAYOUT );
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeShiftModifier, SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_SHIFT );
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeUpdateSymbolModifier, SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_UPDATE_SYMBOL );

            // Calculators
            Zen.Factory.register( SymbolMatrixDynamicSymbolSizeGridCalculator, SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID );
        }
    }
}
