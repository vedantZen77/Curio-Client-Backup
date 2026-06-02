module Zen.Slots {

    /**
     * Configuration interface for a SymbolMatrixGridLayoutModifier.
     */
    interface ISymbolMatrixSpinSpeedAnimationStateModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * Configuration entries. Each entry represents a minimum and maximum speed
         * where an animation state will be applied.
         */
        entries: ISymbolMatrixSpinSpeedAnimationStateModifierEntryConfig[];
    }

    /**
     * Configuration interface for a SymbolMatrixGridLayoutModifier.
     */
    interface ISymbolMatrixSpinSpeedAnimationStateModifierEntryConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * Axis direction to check speed against.
         */
        axis: string;

        /**
         * Minimum speed which this configured entry will be applied against.
         * If undefined, will always be accepted.
         */
        minSpeed: number | undefined;

        /**
         * Maximum speed which this configured entry will be applied against.
         * If undefined, will always be accepted.
         */
        maxSpeed: number | undefined;

        /**
         * Animation state to apply if within the configured min and max speeds.
         */
        animationState: string | IDynamicConfigValueDefinition<string>;

        /**
         * If true, all symbols will be blurred instead of only newly entered symbols.
         */
        allSymbols: boolean;
    }

    /**
     * A modifier which will adjust a symbol's animation state depending on the controlling
     * animator's speed.
     */
    export class SymbolMatrixSpinSpeedAnimationStateModifier extends BaseSymbolMatrixModifier {
        private _config: ISymbolMatrixSpinSpeedAnimationStateModifierConfig;
        // tslint:disable-next-line
        private _animationStates: Array<DynamicConfigValue<string>>;

        /**
         * Creates a SymbolMatrixSpeedAnimationStateModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onShift.bind( this ) );
            this._modifierConfig = undefined;
            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.SPIN_SPEED_ANIMATION_STATE;
        }

        /**
         * Applies factory product params.
         * @param params 
         */
        public applyParams( params: any ): void {

            // Clone the params because we'll be modifiying it below
            super.applyParams( ObjectUtilities.clone( params ) );
            this._config = this._modifierConfig as ISymbolMatrixSpinSpeedAnimationStateModifierConfig;

            this._animationStates = [];
            for ( let entryIndex = 0; entryIndex < this._config.entries.length; ++entryIndex ) {
                this._animationStates[entryIndex] = new DynamicConfigValue<string>( this._config.entries[entryIndex].animationState );
            }
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onShift.bind( this ) );
        }

        /**
         * Performs this modifiers layout operation.
         * @param params The parameters describing the shift which has occurred.
         */
        private onShift( params: any ): void {
            if ( !params.animator || !( params.animator instanceof SymbolMatrixSpinAnimator ) ) {
                return;
            }

            const animator = params.animator as SymbolMatrixSpinAnimator;

            for ( let entryIndex = 0; entryIndex < this._config.entries.length; ++entryIndex ) {
                const entry = this._config.entries[entryIndex];

                const configuredSpeed = entry.axis === "x" ? animator.velocity.x : animator.velocity.y;
                const absoluteSpeed = Math.abs( configuredSpeed );
                const minInBounds = entry.minSpeed === undefined || absoluteSpeed >= entry.minSpeed;
                const maxInBounds = entry.maxSpeed === undefined || absoluteSpeed <= entry.maxSpeed;

                if ( !minInBounds || !maxInBounds ) {
                    continue;
                }

                let cells: ISymbolMatrixCell[];

                if ( Boolean( entry.allSymbols ) ) {
                    cells = animator.attachedCells;
                } else {
                    const index = configuredSpeed > 0 ? 0 : animator.attachedCells.length - 1;
                    cells = [animator.attachedCells[index]];
                }

                for ( const cell of cells ) {
                    cell.getSymbol().setAnimationState( this._animationStates[entryIndex].getValue( cell ) );
                }
            }
        }
    }
}
