module Zen.Slots {

    /**
     * Initializes all factory products for dynamic symbol matrix dependencies, as well as all default dependencies.
     * NOTE: InitializeSymbolMatrixDependenciesAction is contained within to initialize normal dependencies.
     */
    export class InitializeDynamicSymbolMatrixDependenciesActionBuilder extends Zen.BaseActionBuilder {
        /**
         * Stands up a new InitializeDynamicSymbolMatrixDependenciesActionBuilder instance.
         * @param actionQueue Optional. The action queue which this builder is targeting.
         */
        public constructor( actionQueue?: IActionQueue ) {
            super();
        }

        /**
         * Cleans up resources help by this action builder.
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * The build operation to perform when the build conditions pass on execute.
         */
        protected buildOnConditionsPass(): void {
            this.put( new Zen.Slots.InitializeSymbolMatrixDependenciesAction() );
            this.put( new Zen.Slots.InitializeDynamicSymbolMatrixDependenciesAction() );
        }
    }
}