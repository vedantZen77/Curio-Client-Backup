module Zen.Slots {

    /**
     * The configuration structure for a Random Result Symbol Replacement modifier.
     */
    interface ISymbolMatrixRandomResultSymbolReplacementModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * The string name prefix which each animator in this grid will use. The suffix will be the animator number.
         * DEFAULT: "Animator_"
         */
        animatorNamePrefix: string;

        /**
         * Whether this grid's animators are laid out horizontally.
         * DEFAULT: false
         */
        isHorizontal: boolean;
    }

    /**
     * A SymbolMatrix modifier which replaces the result symbols with symbols acquired via the RANDOM_RESULT_SYMBOL_REPLACEMENT_DATA data key.
     */
    export class SymbolMatrixRandomResultSymbolReplacementModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {

        private _config: ISymbolMatrixRandomResultSymbolReplacementModifierConfig;

        /**
         * Creates a SymbolMatrixRandomResultSymbolReplacementModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
            this._config = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.RANDOM_RESULT_SYMBOL_REPLACEMENT;
        }

        /**
         * Initializes this modifier.
         * @param matrix The matrix this modifier will operate on.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Add operation listeners.
            this._matrix.addOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
        }

        /**
         * Applies factory product params.
         * @param params The parameters to apply to this product.
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._config = params;
            this._config.animatorNamePrefix = this._config.animatorNamePrefix ?? "Animator_";
            this._config.isHorizontal = this._config.isHorizontal ?? false;
        }

        /**
         * Updates the result symbols on all the spin animators from the symbols provided by the
         * RANDOM_RESULT_SYMBOL_REPLACEMENT_DATA data key.  If data is undefined, symbols are not replaced.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        private updateReelTargets( params: any ) {
            const data = DataManager.getValue<IRandomResultSymbolReplacementData>( Zen.Slots.SymbolMatrixData.RANDOM_RESULT_SYMBOL_REPLACEMENT_DATA );

            // Currently the animator's resultSymbols does not include extra padding, so can use visAreaWithReplacements.
            // Previously used visAreaIncludingPaddingWithReplacements, but that no longer applies
            const symbolReplacements = data.visAreaWithReplacements;

            if ( Utilities.exists( symbolReplacements ) ) {
                const numReels = this._config.isHorizontal ? this._matrix.size.y : this._matrix.size.x;
                for ( let i = 0; i < numReels; ++i ) {
                    const animator = this._matrix.getAnimator<SymbolMatrixSpinAnimator>( this._config.animatorNamePrefix + i );
                    assert( Utilities.exists( animator ), `No spin animator named "${this._config.animatorNamePrefix + i}"` );

                    Zen.assert( animator.resultSymbols.length === symbolReplacements[i].length,
                        "The length of the symbolReplacements must match the animator's resultSymbols length." );
                    animator.resultSymbols = symbolReplacements[i];
                }
            }
        }
    }
}
