module Game {

    /**
     * Moves symbols from symbol matrix to the attached layer.
     * Performs the opposite on interrupt.
     * NOTE: Ensure this is attached alone on its own container game object, as it needs its own layer to manipulate.
     */
    export class MoveSymbolsToLayerBehavior extends Zen.TriggerOnMessageBehavior {

        private _symbolMatrix: Zen.Slots.ISymbolMatrix;
        private _numSymbolsInVisArea: number;
        private _symbolsStolen: boolean = false;

        /**
         * Casted config
         */
        protected _config: MoveSymbolsToLayerBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MoveSymbolsToLayerBehaviorConfig ) {
            super( config );

            for ( let message of this._config.interruptMessages ) {
                this.subscribe( message, this.onInterrupt.bind( this ) );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._symbolMatrix = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Use a query to get a reference to the configured symbol matrix.
            this._symbolMatrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );

            // Determine the number of symbols to steal based on config or the overall symbol matrix size.
            if ( this._config.targetColumns !== undefined ) {
                this._numSymbolsInVisArea = this._config.targetColumns.length * this._symbolMatrix.size.y;
            } else {
                this._numSymbolsInVisArea = this._symbolMatrix.size.x * this._symbolMatrix.size.y;
            }

            // Create a pool of symbols of the size of the vis
            for ( let i = 0; i < this._numSymbolsInVisArea; i++ ) {

                let displaySymbolConfig: Zen.Slots.DisplaySymbolConfig = new Zen.Slots.DisplaySymbolConfig();
                let json: any = {};
                json.name = `symbol_${i}_replace`;

                displaySymbolConfig.populateFromJson( json );

                let newSymbol: Zen.Slots.IDisplaySymbol = new Zen.Slots.DisplaySymbol( displaySymbolConfig );
                this.owningGameObject.addChild( newSymbol );
                newSymbol.initialize( components, behaviors );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            for ( let i = 0; i < this._numSymbolsInVisArea; i++ ) {

                let cell: Zen.Slots.ISymbolMatrixCell = this._symbolMatrix.getCellAt( i );
                let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

                // If we have a symbol type configured and this isn't it, skip it
                if ( this._config.symbolName !== undefined && symbol.symbolName !== this._config.symbolName ) {
                    continue;
                }

                let replacementSymbol: Zen.Slots.IDisplaySymbol = this.owningGameObject.children[i] as Zen.Slots.IDisplaySymbol;

                replacementSymbol.transform.position.x = this._symbolMatrix.transform.position.x + cell.position.x;
                replacementSymbol.transform.position.y = this._symbolMatrix.transform.position.y + cell.position.y;

                // Instead of swapping a symbol, temporarily steal it from the symbol matrix. This way the state comes with it as-is.
                // Just remember to return it before the symbol matrix wakes up again or it will be displeased with your chicanery.
                let stolenSymbol: Zen.DisplaySymbolContent = symbol.stealSymbolContent();
                replacementSymbol.returnStolenSymbolContent( stolenSymbol );

                // Also need to copy the symbol name over here as well.
                replacementSymbol.symbolName = symbol.symbolName;

                // Switch to the special symbol state, if one was provided
                if ( this._config.startSymbolState !== undefined ) {
                    replacementSymbol.setAnimationState( this._config.startSymbolState );
                }

                this._symbolsStolen = true;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MoveSymbolsToLayerBehavior( this._config as MoveSymbolsToLayerBehaviorConfig );
        }

        /**
         * Interrupts the replacement symbols behavior.
         * This will hide all replacements and show the symbol matrix symbols
         */
        public onInterrupt(): boolean {
            if ( this._symbolsStolen ) {

                // Quick! Put the symbols back before the symbol matrix finds out!
                for ( let i = 0; i < this._numSymbolsInVisArea; i++ ) {

                    let cell: Zen.Slots.ISymbolMatrixCell = this._symbolMatrix.getCellAt( i );
                    let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

                    // If we have a symbol type configured and this isn't it, skip it
                    if ( this._config.symbolName !== undefined && symbol.symbolName !== this._config.symbolName ) {
                        continue;
                    }

                    let replacementSymbol: Zen.Slots.IDisplaySymbol = this.owningGameObject.children[i] as Zen.Slots.IDisplaySymbol;

                    let stolenSymbol: Zen.DisplaySymbolContent = replacementSymbol.stealSymbolContent();
                    if ( stolenSymbol !== undefined ) {
                        symbol.returnStolenSymbolContent( stolenSymbol );
                    }

                    // Also switch back to the appropriate state, if provided
                    if ( this._config.stopSymbolState !== undefined ) {
                        symbol.setAnimationState( this._config.stopSymbolState );
                    }
                }

                this._symbolsStolen = false;
            }

            return true;
        }
    }
}