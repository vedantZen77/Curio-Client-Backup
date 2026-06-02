module Game {

    /**
     * Finds which symbols in each column of the main matrix would be floating and offsets them using a configured tween animator.
     */
    export class TweenFloatingSymbolsAction extends Zen.BaseAction {

        private _cascadeResult: Zen.Slots.ICascadeResult;

        /**
         * Constructs a new instance of this action.
         */
        public constructor( cascadeResult: Zen.Slots.ICascadeResult ) {
            super();
            this._cascadeResult = cascadeResult;
        }

        /**
         * Unloads resources held by this action.
         */
        public destroy(): void {
            this._cascadeResult = undefined;
            super.destroy();
        }

        /**
         * Executes the behavior of this action.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const projector = matrix.defaultProjector;

            const indicesOfCellsWithFloatingSymbols: number[] = [];

            // Find all symbols which will be left floating during the hold time of this cascade.
            for ( let x = 0; x < matrix.size.x; x++ ) {
                let hasFoundExplodedSymbolInColumn = false;
                for ( let y = ( matrix.size.y - 1 ); y >= 0; y-- ) {
                    const visIndex = ( x * matrix.size.y ) + y;
                    const positionIsExploded = Zen.ArrayUtilities.contains( this._cascadeResult.explodePositions, visIndex );

                    // If a previous (lower) symbol had an exploded symbol, and this position
                    // was not an exploded symbol, then this position contains a floating symbol.
                    if ( hasFoundExplodedSymbolInColumn ) {
                        if ( !positionIsExploded ) {
                            indicesOfCellsWithFloatingSymbols.push( projector.project( visIndex ) );
                        }

                        // If we haven't found an exploding symbol yet, but this one did, flag it
                        // so we know remaining unexploded symbols in this column are floating.
                    } else if ( positionIsExploded ) {
                        hasFoundExplodedSymbolInColumn = true;
                    }
                }
            }

            // Create a tween animator which will shift the floating symbols in response to the explosion.
            // Skip doing so entirely if there were no floating symbols.
            if ( indicesOfCellsWithFloatingSymbols.length > 0 ) {

                const tweenAnimatorConfig = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixTweenAnimatorConfig>(
                    Zen.Slots.SymbolsData.ANIMATOR_CONFIG, "floatingSymbolTweenAnimator"
                );
                const animator = Zen.Factory.create<Zen.Slots.SymbolMatrixTweenAnimator>( tweenAnimatorConfig.animatorType,
                    {
                        name: `TweenAnimator_${indicesOfCellsWithFloatingSymbols.join( "," )}`,
                        matrix,
                        config: tweenAnimatorConfig,
                        isFullInsert: false
                    } );

                // Attach the discovered floating symbols to this animator and run the animator.
                animator.attachSymbolGroup( Zen.Slots.SymbolGroup.createSymbolGroup( indicesOfCellsWithFloatingSymbols ) );
                matrix.addAnimator( animator );
                animator.start( {} );
            }

            this.complete();
        }
    }
}