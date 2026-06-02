module Zen.Slots {

    /**
     * Serves as the base abstract class which other SymbolMatrixAnimators can derive from.
     */
    export abstract class BaseSymbolMatrixAnimator<T extends BaseSymbolMatrixAnimatorConfig = BaseSymbolMatrixAnimatorConfig>
        extends BaseSubscribable implements ISymbolMatrixAnimator {

        /**
         * Configuration for this animator.
         */
        protected _config: T;

        /**
         * The symbol matrix this animator is attached to and animating.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * An optional, general-purpose numeric index that may assigned to this animator.
         */
        protected _index?: number;

        /**
         * The list of cells that are attached to this animator.
         */
        protected _attachedCells: ISymbolMatrixCell[];

        /**
         * The symbol group attached to this animator.
         */
        protected _attachedSymbolGroup: SymbolGroup;

        /**
         * The name of this animator.
         */
        public name: string;

        /**
         * The direction this animator operates in. Default: down (0,1,0)
         */
        public direction: Zen.Vector3 = new Zen.Vector3( 0, 1, 0 );

        /**
         * The resulting symbol names that should be shown when this animator completes.
         */
        public resultSymbols: string[];

        /**
         * The resulting animation states to apply to the result symbols when this animator completes.
         */
        public resultAnimationStates: string[];

        /**
         * The resulting stop positions that should be shown when this animator completes.
         */
        public resultPosition: number;

        /**
         * The resulting meta data that should be attached to symbols coming into to land.
         * Should be one to one with resultSymbols
         */
        public resultSymbolMetaData: any[];

        /**
         * Signal: Dispatched when an animator has started. Animators with a start delay will
         * not dispatch this until the animator has actually started, not when it is created.
         */
        public onStart: Zen.ISignal;

        /**
         * Signal: Dispatched when an animator's animation is complete. Note that this does
         * not denote that an animator is fully completed (and ready for destruction and
         * removal), since cases exist where we may want to still act/query an animator
         * after its animation is completed and before it should be destroyed.
         */
        public onAnimationComplete: Zen.ISignal;

        /**
         * Signal: Dispatched when the animator has fully completed is ready to be removed
         * and destroyed.
         */
        public onComplete: Zen.ISignal;

        /**
         * Animator type.
         */
        public type: string;

        /**
         * Base constructor for a BaseSymbolMatrixAnimator instance.
         */
        public constructor() {
            super();
        }

        /**
         * Gets the symbol matrix this animator is attached to.
         */
        public get symbolMatrix(): Zen.Slots.ISymbolMatrix {
            return this._matrix;
        }

        /**
         * Returns the general-purpose numeric index of this animator.
         */
        public get index(): number {
            return this._index;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            this.name = params.name;
            this._matrix = params.matrix;
            this._config = params.config;
            if ( params.direction ) {
                this.direction.copyFrom( params.direction );
            } else if ( params.config?.direction ) {
                this.direction.copyFrom( params.config.direction );
            }
            this._index = params.index;

            this.onStart = new BaseSignal();
            this.onAnimationComplete = new BaseSignal();
            this.onComplete = new BaseSignal();

            if ( Utilities.exists( this._config.onCompleteAnimator ) ) {
                const animatorConfig = Zen.DataManager.getValue<Zen.Slots.BaseSymbolMatrixAnimatorConfig>(
                    Zen.Slots.SymbolsData.ANIMATOR_CONFIG, this._config.onCompleteAnimator
                );

                assertExists( animatorConfig, this._config.onCompleteAnimator );
                this.onAnimationComplete.registerListener( this, this.startChainedAnimator.bind( this, animatorConfig ) );
            }
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this.onAnimationComplete.unregisterAllListeners();
            this.onComplete.unregisterAllListeners();
            this.direction.destroy();

            this.onAnimationComplete = undefined;
            this.onComplete = undefined;
            this._config = undefined;
            this._matrix = undefined;
            this._attachedSymbolGroup = undefined;
            this._attachedCells = undefined;
            this.resultSymbols = undefined;
            this.direction = undefined;

            super.destroy();
        }

        /**
         * Retrieves the symbol group attached to this animator.
         */
        public get attachedSymbolGroup(): SymbolGroup {
            return this._attachedSymbolGroup;
        }

        /**
         * Retrieves the cells that are attached to this animator.
         */
        public get attachedCells(): ISymbolMatrixCell[] {
            return this._attachedCells;
        }

        /**
         * Gets the names of all the symbols from the cells attached to this animator.
         * @returns The array of string names of the symbols.
         */
        public getSymbolNamesFromCells(): string[] {
            let symbolNames: string[] = [];

            for ( const cell of this.attachedCells ) {
                symbolNames.push( cell.getSymbol().symbolName );
            }

            return symbolNames;
        }

        /**
         * Swaps the config on this animator, allowing for the configuration of an animator
         * to change during its lifecycle at runtime.
         */
        public swapConfig( config: ISymbolMatrixAnimatorConfig ): void {
            this._config = ( config as any );
        }

        /**
         * Attaches cells to this animator. Attached cells will be controlled by this animator
         * throughout the duration of its lifetime.
         * @param symbolGroup   The indices to the cells to attach and control.
         */
        public attachSymbolGroup( symbolGroup: SymbolGroup ): void {
            this._attachedSymbolGroup = symbolGroup;
            this._attachedCells = [];

            for ( let index of symbolGroup.symbolIndices ) {
                let cell = this._matrix.getCellAt( index, true );

                if ( cell === undefined ) {
                    throw new Error( "[BaseSymbolMatrixAnimator] Cell not found at index: " + index );
                }

                this._attachedCells.push( cell );
            }
        }

        /**
         * The update routine for this animator. Is called every frame-tick by the owning symbol matrix.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {

        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public abstract start( timings: ISymbolMatrixAnimatorTimings ): void;

        /**
         * Creates and starts an animator using the passed config which will target the same matrix and symbol group as this animator.
         * This runs automatically in response to this animator's onAnimationComplete signal if an onCompleteAnimator was configured.
         * @param animatorConfig The config of the animator to create and run.
         */
        public startChainedAnimator( animatorConfig: BaseSymbolMatrixAnimatorConfig ): void {
            const animatorName = `${this.name}_OnComplete:${animatorConfig.animatorType}`;
            
            const existingAnimator = this._matrix.getAnimator( animatorName );
            if ( existingAnimator ) {
                this._matrix.removeAnimator( animatorName );
            }
            
            const nextAnimator = Zen.Factory.create<Zen.Slots.BaseSymbolMatrixAnimator>( animatorConfig.animatorType, {
                name: animatorName,
                matrix: this._matrix,
                config: animatorConfig,
                direction: this.direction.clone()
            } );
            nextAnimator.attachSymbolGroup( this._attachedSymbolGroup );

            this._matrix.addAnimator( nextAnimator );
            nextAnimator.start( {} );
        }
    }
}
