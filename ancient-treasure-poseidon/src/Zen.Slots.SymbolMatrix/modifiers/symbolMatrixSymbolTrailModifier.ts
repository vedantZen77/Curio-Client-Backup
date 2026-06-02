module Zen.Slots {

    /**
     * A state representation of an active trailing symbol.
     */
    interface ISymbolMatrixTrailingSymbolState {

        /**
         * The trailing symbol reference.
         */
        symbol: Zen.Slots.IDisplaySymbol;

        /**
         * The velocity to be applied every frame to the trailing symbol.
         */
        velocity: Zen.Vector3;

        /**
         * The animation state to be shown while trailing.
         */
        animationState: string;

        /**
         * The distance remaining before the trailing symbol will be pooled.
         */
        distanceRemaining: number;

        /**
         * Whether the current frame is the pre-shift on which this state was generated.
         */
        isPreShift: boolean;

    }

    /**
     * An individual entry within a symbol trail modifier config.
     */
    interface ISymbolMatrixSymbolTrailModifierConfigEntry {

        /**
         * Name of symbol to be trailed.
         */
        symbol: string;

        /**
         * The amount of distance to travel before the symbol
         * trail is pooled.
         */
        distance: number;

        /**
         * The animation state to be displayed when trailing.
         */
        animationState: string;
    }

    /**
     * Configuration for a symbol trail modifier.
     */
    interface ISymbolMatrixSymbolTrailModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * Configuration entries. One entry per trailing symbol.
         */
        entries: ISymbolMatrixSymbolTrailModifierConfigEntry[];
    }

    /**
     * A modifier which allows a symbol to visually "continue" spinning, which is particularly
     * useful for oversized symbols like those with trails.
     */
    export class SymbolMatrixSymbolTrailModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {
        private _config: ISymbolMatrixSymbolTrailModifierConfig;
        private _activeTrailingSymbolStates: ISymbolMatrixTrailingSymbolState[] = [];

        /**
         * Creates a SymbolMatrixSymbolTrailModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.PRE_SHIFT, this.onPreShift.bind( this ) );

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.SYMBOL_TRAIL;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Cast config
            this._config = this._modifierConfig as ISymbolMatrixSymbolTrailModifierConfig;

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.PRE_SHIFT, this.onPreShift.bind( this ) );
        }

        /**
         * Modifier update routine.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {
            super.update( deltaTime );
            let state: ISymbolMatrixTrailingSymbolState;

            for ( let i = 0; i < this._activeTrailingSymbolStates.length; i++ ) {
                state = this._activeTrailingSymbolStates[i];

                // Skip this symbol state if this is the same frame on which it was created, to prevent an additional update being applied.
                if ( state.isPreShift ) {
                    state.isPreShift = false;
                    state.symbol.setAnimationState( state.animationState );
                    continue;
                }

                state.symbol.transform.position.x += state.velocity.x * deltaTime;
                state.symbol.transform.position.y += state.velocity.y * deltaTime;
                state.symbol.transform.position.z += state.velocity.z * deltaTime;
                state.distanceRemaining -= Math.abs( state.velocity.x * deltaTime );
                state.distanceRemaining -= Math.abs( state.velocity.y * deltaTime );
                state.distanceRemaining -= Math.abs( state.velocity.z * deltaTime );

                if ( state.distanceRemaining <= 0 ) {

                    this._matrix.poolSymbol( state.symbol );
                    this._activeTrailingSymbolStates.splice( i, 1 );
                }

            }
        }

        /**
         * Pre-shift operation handler.
         */
        private onPreShift( params: ISymbolMatrixShiftOperationParams ): void {
            const animator = params.animator as Zen.Slots.SymbolMatrixSpinAnimator;
            let symbol: IDisplaySymbol;
            let clone: IDisplaySymbol;
            let cell: ISymbolMatrixCell;
            let cellIndex = animator.attachedCells.length - 1;

            // If spinning counter-wise (up, left, forward), target the last symbol instead of the first
            if ( animator.direction.x < 0 || animator.direction.y < 0 || animator.direction.z < 0 ) {
                cellIndex = 0;
            }

            // Get the correct blur state for the spin direction.
            let blurState: string = animator.direction.y !== 0 ? SymbolAnimationStates.VBLUR : SymbolAnimationStates.HBLUR;

            // Get cell symbol
            cell = animator.attachedCells[cellIndex];
            symbol = cell.getSymbol();

            // Handle each entry
            for ( let entry of this._config.entries ) {

                const matchingSymbolName = entry.symbol === symbol.symbolName || entry.symbol === "*";
                const matchingAnimationState = entry.animationState === symbol.symbolMetaData?.animationState || entry.animationState === "*";

                // Handle symbols with a config entry and a matching animation
                if ( symbol.isVisible && matchingSymbolName && matchingAnimationState ) {

                    // Create pooled clone of the current symbol
                    clone = this._matrix.getSymbol();
                    symbol.getParent().addChild( clone );
                    clone.swap( symbol.symbolName );

                    // Default to setting to blur, as this mod always handles symbols in motion.
                    // This will be overridden by the symbol animation state below, but allows for blending when that is desired.
                    clone.setAnimationState( blurState );

                    // Inherit position
                    clone.transform.copyFrom( symbol.transform );

                    // Set animation state from metadata
                    if ( symbol.symbolMetaData?.animationState ) {
                        clone.setAnimationState( symbol.symbolMetaData.animationState );
                    }

                    // Save symbol for tracking
                    this._activeTrailingSymbolStates.push( {
                        symbol: clone,
                        velocity: animator.velocity,
                        distanceRemaining: entry.distance,
                        animationState: entry.animationState,
                        isPreShift: true
                    } );
                }
            }
        }
    }
}
