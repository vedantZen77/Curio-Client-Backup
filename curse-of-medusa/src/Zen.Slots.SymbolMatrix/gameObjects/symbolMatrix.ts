module Zen.Slots {

    /**
     * A SymbolMatrix is a collection of SymbolMatrixCells and serves as the foundation for
     * building slot reels, respective of mechanics (spinning, cascading, shuffling, etc).
     * Animators can be attached to individual SymbolMatrixCells to perform movements over time.
     * Modifiers can be attached to the SymbolMatrix to perform runtime modifications during
     * certain hooks or event triggers. Models can also be attached to the SymbolMatrix, which
     * can serve as data stores and provide mechanisms for querying data. Projectors
     * can be attached to a SymbolMatrix, which can perform position/location projections, for
     * example turning a 1d index into a 2d cartesian coordinate. Lastly, cascading delay calculators
     * can be attached to a SymbolMatrix, which are responsible for calculating the delays before
     * a symbol animation, based on all the affected cells, and a timing configuration.
     */
    export class SymbolMatrix extends GameObject implements ISymbolMatrix {

        private static readonly INSTANCES: Dictionary<SymbolMatrix> = {};

        private _cells: ISymbolMatrixCell[] = [];
        private _modelDataProviders: Zen.Dictionary<ISymbolMatrixModelDataProvider> = {};
        private _models: Zen.Dictionary<ISymbolMatrixModel> = {};
        private _animators: Zen.Dictionary<ISymbolMatrixAnimator> = {};
        private _modifiers: Zen.Dictionary<ISymbolMatrixModifier> = {};
        private _projectors: Zen.Dictionary<ISymbolMatrixProjector> = {};
        private _calculators: Zen.Dictionary<Zen.Dictionary<ISymbolMatrixCalculator>> = {};
        private _operationListeners: Dictionary<Function[]> = {};
        private _symbolPool: IDisplaySymbol[] = [];
        private _defaultCalculators: Dictionary<ISymbolMatrixCalculator> = {};
        private _symbolContainers: Dictionary<IGameObject> = {};
        private _symbolNameHashes: Dictionary<number>;

        /**
         * Casted config reference.
         */
        protected _config: SymbolMatrixConfig;

        /**
         * The size of this SymbolMatrix in 3d space.
         */
        public readonly size: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The padded size of this SymbolMatrix in 3d space.
         */
        public readonly paddedSize: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The amount of padding (extra cells) that are added to the symbol matrix. This is
         * typically for peaking symbols and allowing an extra row/column of symbols to be
         * visible when breathing/bouncing.
         */
        public readonly padding: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The default projector attached to this symbol matrix, with a reference exposed
         * via this property for convenience.
         */
        public defaultProjector: ISymbolMatrixProjector;

        /**
         * The default configuration for a cell.
         */
        public defaultCellConfig: SymbolMatrixCellConfig;

        /**
         * Creates a new SymbolMatrix instance.
         * @param config 
         */
        public constructor( config: SymbolMatrixConfig ) {
            super( config );
            this.size = config.size;
            this.padding = config.padding;
            this.paddedSize = new Vector3(
                this.size.x + this.padding.x * 2,
                this.size.y + this.padding.y * 2,
                this.size.z + this.padding.z * 2
            );

            this.defaultCellConfig = config.defaultCell;

            // Save instance reference
            if ( !Zen.Utilities.exists( SymbolMatrix.INSTANCES[this.name] ) ) {
                SymbolMatrix.INSTANCES[this.name] = this;
            } else {
                throw new Error( "Symbol matrix with name already exists: " + this.name );
            }

            if ( config.generateReelStopsWhenNotProvided ) {
                this._symbolNameHashes = {};
            }

            // Build symbol matrix
            this.build();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            let keys = Object.keys( this._models );
            for ( let modelType of keys ) {
                this._models[modelType].destroy();
            }

            keys = Object.keys( this._animators );
            for ( let animatorType of keys ) {
                this._animators[animatorType].destroy();
            }

            keys = Object.keys( this._modifiers );
            for ( let modifierType of keys ) {
                this._modifiers[modifierType].destroy();
            }

            keys = Object.keys( this._projectors );
            for ( let projectorType of keys ) {
                this._projectors[projectorType].destroy();
            }

            keys = Object.keys( this._calculators );
            for ( let calculatorCategory of keys ) {
                let categoryCalculators = this._calculators[calculatorCategory];
                for ( let calculatorType of Object.keys( categoryCalculators ) ) {
                    categoryCalculators[calculatorType].destroy();
                }
            }

            for ( let cell of this._cells ) {
                cell.destroy();
            }

            for ( let symbol of this._symbolPool ) {
                symbol.destroy();
            }

            this._cells.length = 0;
            this._symbolPool.length = 0;

            this._cells = undefined;
            this._symbolPool = undefined;
            this._models = undefined;
            this._animators = undefined;
            this._modifiers = undefined;
            this._projectors = undefined;
            this.defaultProjector = undefined;
            this._calculators = undefined;
            this._defaultCalculators = undefined;
            this._operationListeners = undefined;

            super.destroy();
        }

        /**
         * Retrieves a reference to a symbol matrix instance by name.
         * @param name
         */
        public static getInstance( name: string ): ISymbolMatrix {
            if ( Zen.Utilities.exists( SymbolMatrix.INSTANCES[name] ) ) {
                return SymbolMatrix.INSTANCES[name];
            } else {
                throw new Error( "Symbol matrix not found: " + name );
            }
        }

        /** Invoked after the game object is loaded and one frame before the update cycle begins. */
        public preupdate() {
            super.preupdate();

            let config = this._config as SymbolMatrixConfig;

            // Gather and register the symbol containers
            for ( const symbolContainerName of config.symbolContainers ) {
                const symbolContainerObject = this._level.getObject( symbolContainerName );
                if ( Zen.Utilities.exists( symbolContainerObject ) ) {
                    this._symbolContainers[symbolContainerName] = symbolContainerObject;
                } else {
                    throw new Error( `Could not find object with name ${symbolContainerName} in level` );
                }
            }

            // If configured, move all the symbols to the initial symbol container
            if ( Zen.Utilities.exists( config.initialSymbolContainer ) ) {
                for ( let cell of this._cells ) {
                    this.moveSymbolToSymbolContainer( cell.getSymbol(), config.initialSymbolContainer );
                }
            }
        }

        /**
         * Game object update routine.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {
            super.update( deltaTime );

            for ( let animatorType of Object.keys( this._animators ) ) {
                this._animators[animatorType].update( deltaTime );
            }

            for ( let calculatorCategory of Object.keys( this._calculators ) ) {
                let calculators = this._calculators[calculatorCategory];
                for ( let calculatorName of Object.keys( calculators ) ) {
                    calculators[calculatorName].update( deltaTime );
                }
            }

            for ( let modifier of Object.keys( this._modifiers ) ) {
                this._modifiers[modifier].update( deltaTime );
            }
        }

        /**
         * Attaches a model data provider this SymbolMatrix, which provides data for the data models
         * in this matrix to use.
         * @param provider ISymbolMatrixModelDataProvider instance.
         */
        public addModelDataProvider( provider: ISymbolMatrixModelDataProvider ): void {
            if ( Utilities.exists( this._modelDataProviders[provider.name] ) ) {
                throw new Error( "SymbolMatrixModel already added data provider: " + provider.name );
            }

            this._modelDataProviders[provider.name] = provider;
        }

        /**
         * Retrieves a SymbolMatrix model data provider by name.
         * @param name The name of the model data provider.
         */
        public getModelDataProvider<T extends ISymbolMatrixModelDataProvider>( name: string ): T {
            return this._modelDataProviders[name] as T;
        }

        /**
         * Attaches a model to this SymbolMatrix, making it available for use which can be used
         * for data storage and data operations.
         * @param model ISymbolMatrixModel instance.
         */
        public addModel( model: ISymbolMatrixModel ): void {
            if ( Utilities.exists( this._models[model.name] ) ) {
                throw new Error( "SymbolMatrixModel already added: " + model.name );
            }

            this._models[model.name] = model;
        }

        /**
         * Retrieves a SymbolMatrix model by name.
         * @param name The name of the model.
         */
        public getModel<T extends ISymbolMatrixModel>( name: string ): T {
            return this._models[name] as T;
        }

        /**
         * Gets all models attached to this matrix.
         */
        public getAllModels(): ISymbolMatrixModel[] {
            const models: ISymbolMatrixModel[] = [];
            for ( const modelName of Object.keys( this._models ) ) {
                models.push( this._models[modelName] );
            }
            return models;
        }

        /**
         * Attaches an animator to this SymbolMatrix, making it available for use which can be used
         * to modify the symbol views within this matrix (Zen.Slots.IDisplaySymbol)
         * @param animator 
         */
        public addAnimator( animator: ISymbolMatrixAnimator ): void {
            if ( Utilities.exists( this._animators[animator.name] ) ) {
                throw new Error( "SymbolMatrixAnimator already added: " + animator.name );
            }

            this._animators[animator.name] = animator;
            animator.onComplete.registerListener( this, this.onAnimatorComplete.bind( this ) );
        }

        /**
         * Retrieves an animator attached to this SymbolMatrix by name.
         * @param name 
         */
        public getAnimator<T extends ISymbolMatrixAnimator>( name: string ): T {
            return this._animators[name] as T;
        }

        /**
         * Gets all animators attached to this matrix.
         */
        public getAllAnimators(): ISymbolMatrixAnimator[] {
            const animators: ISymbolMatrixAnimator[] = [];
            for ( const animatorName of Object.keys( this._animators ) ) {
                animators.push( this._animators[animatorName] );
            }
            return animators;
        }

        /**
         * Removes an animator currently attached to this SymbolMatrix.
         * @param name 
         */
        public removeAnimator( name: string ): boolean {
            if ( Utilities.exists( this._animators[name] ) ) {
                this._animators[name].destroy();
                delete this._animators[name];
                return true;
            } else {
                return false;
            }
        }

        /**
         * Removes all animators currently attached to this SymbolMatrix.
         */
        public removeAllAnimators(): void {
            for ( let animatorName in this._animators ) {
                if ( this._animators.hasOwnProperty( animatorName ) ) {
                    this.removeAnimator( animatorName );
                }
            }
        }

        /**
         * Attaches a modifier to this SymbolMatrix, making it available to perform operations
         * during supported hooks into the matrix (ready, shift, etc).
         * @param modifier
         */
        public addModifier( modifier: ISymbolMatrixModifier ): void {
            if ( Utilities.exists( this._modifiers[modifier.type] ) ) {
                throw new Error( "SymbolMatrixModifier already added: " + modifier.type );
            }

            this._modifiers[modifier.type] = modifier;
        }

        /**
         * Removes a modifier from this SymbolMatrix by name.
         * @param name
         */
        public removeModifier( name: string ): boolean {
            if ( Utilities.exists( this._modifiers[name] ) ) {
                delete this._modifiers[name];
                return true;
            } else {
                return false;
            }
        }

        /**
         * Retrieves a SymbolMatrix modifier by name.
         * @param name
         */
        public getModifier<T extends ISymbolMatrixModifier>( name: string ): T {
            return this._modifiers[name] as T;
        }

        /**
         * Gets all modifiers attached to this matrix.
         */
        public getAllModifiers(): ISymbolMatrixModifier[] {
            const modifiers: ISymbolMatrixModifier[] = [];
            for ( const modifierName of Object.keys( this._modifiers ) ) {
                modifiers.push( this._modifiers[modifierName] );
            }
            return modifiers;
        }

        /**
         * Attaches a projector to this SymbolMatrix, which provides a means of selecting a cell
         * that can optionally perform projections (e.g. 1d->3d)
         * @param projector
         */
        public addProjector( projector: ISymbolMatrixProjector ): void {
            if ( Utilities.exists( this._projectors[projector.name] ) ) {
                throw new Error( "SymbolMatrixProjector already added: " + projector.name );
            }

            this._projectors[projector.name] = projector;
        }

        /**
         * Retrieves a SymbolMatrix projector by name.
         * @param name
         */
        public getProjector<T extends ISymbolMatrixProjector>( name: string ): T {
            if ( !Utilities.exists( this._projectors[name] ) ) {
                throw new Error( "SymbolMatrixProjector does not exist: " + name );
            }

            return this._projectors[name] as T;
        }

        /**
         * Gets all projectors attached to this matrix.
         */
        public getAllProjectors(): ISymbolMatrixProjector[] {
            const projectors: ISymbolMatrixProjector[] = [];
            for ( const projectorName of Object.keys( this._projectors ) ) {
                projectors.push( this._projectors[projectorName] );
            }
            return projectors;
        }

        /**
         * Removes a projector from this SymbolMatrix.
         * @param name 
         */
        public removeProjector( name: string ): boolean {
            if ( Utilities.exists( this._projectors[name] ) ) {
                delete this._projectors[name];
                return true;
            } else {
                return false;
            }
        }

        /**
         * Attaches a calculator of the given category to this SymbolMatrix
         * @param category
         * @param calculator
         */
        public addCalculator( category: string, calculator: ISymbolMatrixCalculator ): void {
            if ( Utilities.exists( this._calculators[category] ) && Utilities.exists( this._calculators[category][calculator.name] ) ) {
                throw new Error( "ISymbolMatrixCalculator already added: " + calculator.name );
            }

            this._calculators[category] = this._calculators[category] || {};
            this._calculators[category][calculator.name] = calculator;
        }

        /**
         * Retrieves a SymbolMatrix calculator by name of the given category.
         * @param category
         * @param name
         */
        public getCalculator<T extends ISymbolMatrixCalculator>( category: string, name: string ): T {
            if ( !Utilities.exists( this._calculators[category] ) || !Utilities.exists( this._calculators[category][name] ) ) {
                throw new Error( "ISymbolMatrixCalculator does not exist: " + name );
            }

            return this._calculators[category][name] as T;
        }

        /**
         * Gets all calculators attached to this matrix.
         */
        public getAllCalculators(): ISymbolMatrixCalculator[] {
            const calculators: ISymbolMatrixCalculator[] = [];
            for ( const calculatorType of Object.keys( this._calculators ) ) {
                for ( const calculatorName of Object.keys( this._calculators ) ) {
                    calculators.push( this._calculators[calculatorType][calculatorName] );
                }
            }
            return calculators;
        }

        /**
         * Removes a calculator of the given category from this SymbolMatrix.
         * @param category
         * @param name 
         */
        public removeCalculator( category: string, name: string ): boolean {
            if ( Utilities.exists( this._calculators[category] ) && Utilities.exists( this._calculators[category][name] ) ) {
                delete this._calculators[category][name];
                return true;
            } else {
                return false;
            }
        }

        /**
         * Retrieves the default SymbolMatrix calculator of the given category.
         * @param category
         */
        public getDefaultCalculator<T extends ISymbolMatrixCalculator>( category: string ): T {
            if ( !Utilities.exists( this._defaultCalculators[category] ) ) {
                throw new Error( "ISymbolMatrixCalculator does not exist for category: " + category );
            }

            return this._defaultCalculators[category] as T;
        }

        /**
         * Adds an operation listener to this SymbolMatrix.
         * @param operation Operation type.
         * @param listener  Listener reference.
         */
        public addOperationListener( operation: string, listener: ( params: any ) => void ): void {
            if ( !Utilities.exists( this._operationListeners[operation] ) ) {
                this._operationListeners[operation] = [];
            }

            this._operationListeners[operation].push( listener );
        }

        /**
         * Removes an operation listener from this SymbolMatrix.
         * @param operation Operation type.
         * @param listener  Listener reference.
         */
        public removeOperationListener( operation: string, listener: ( params: any ) => void ): void {
            if ( Utilities.exists( this._operationListeners[operation] ) ) {
                const listeners = this._operationListeners[operation];
                listeners.splice( listeners.indexOf( listener ), 1 );
            }
        }

        /**
         * Performs an operation on the symbol matrix.
         * @param operation 
         * @param params 
         */
        public operate<T extends any>( operation: string, params: T ): void {
            if ( Utilities.exists( this._operationListeners[operation] ) ) {
                if ( params !== undefined && ( params.reelStops === undefined || params.reelStops?.length === 0 ) ) {
                    params.reelStops = this.generateReelStops( params.symbolList );
                }

                for ( let listener of this._operationListeners[operation] ) {
                    listener.call( this, params );
                }
            }
        }

        /**
         * Generates reel stops based on the current spin result, using the passed symbol list as an override if provided.
         * @param symbolList (Optional) Override symbol list to be used instead of the one from the current spin result.
         */
        public generateReelStops( symbolList?: string[] ): number[] {

            if ( !this._config.generateReelStopsWhenNotProvided ) {
                return undefined;
            }

            // Determine first that this matrix has a reel set model attached to it.
            // The idea of reel stops only makes sense if reel sets exist, so bail early if not found.
            const reelSetModel = this.getModel<Zen.Slots.SymbolMatrixReelSetModel>( Zen.Slots.SymbolMatrixModelTypes.REELSET );
            if ( reelSetModel === undefined ) {
                return undefined;
            }

            // Gather data and fall back on the symbolList from the spin result if necessary.
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );

            if ( symbolList === undefined ) {
                symbolList = spinResult.reelState.symbolList;
            }

            const reelStops: number[] = [];
            const y = this.size.y;

            // Generate a reel stop from a "hash" based on the symbols in each reel.
            for ( let x = 0; x < this.size.x; x++ ) {

                // Get the section of the spin result relevant to this reel.
                const reelResult = symbolList.slice( ( x * y ), ( x * y ) + y ).filter( ( symbol ) => Utilities.exists( symbol ) );
                const stripLength = reelSetModel.getActiveReelStripLength( x );

                // Generate a hash number based on the name of each symbol and its position in the reel.
                let reelStopHash = 0;
                for ( let symbolIndex = 0; symbolIndex < reelResult.length; ++symbolIndex ) {
                    const symbolName = reelResult[symbolIndex];
                    let symbolHash = 0;

                    // Use the stored hash number for this symbol name if this operation has been done before.
                    // Otherwise generate it now and store it off.
                    if ( this._symbolNameHashes[symbolName] ) {
                        symbolHash = this._symbolNameHashes[symbolName];
                    } else {
                        for ( const char of symbolName ) {
                            symbolHash += char.charCodeAt( 0 );
                        }
                        this._symbolNameHashes[symbolName] = symbolHash;
                    }

                    reelStopHash += ( symbolHash * ( symbolIndex + 1 ) );
                }

                // Use the hash to generate a stop within the bounds of the strip.
                const reelStop = ( reelStopHash % stripLength );
                reelStops.push( reelStop );
            }

            return reelStops;
        }

        /**
         * Adds the passed symbol to the symbol pool.
         * @param symbol 
         */
        public poolSymbol( symbol: IDisplaySymbol ): void {
            this._symbolPool.push( symbol );
            symbol.getParent().removeChild( symbol );
        }

        /**
         * Retrieves a symbol, either getting it from the symbol pool, or creating it.
         * @param symbolName (Optional) If specified, the symbol will be swapped to the symbol with this name
         * @returns The symbol 
         */
        public getSymbol( symbolName?: string ): IDisplaySymbol {
            let symbol: IDisplaySymbol;
            if ( this._symbolPool.length > 0 ) {
                symbol = this._symbolPool.pop();
            } else {
                symbol = new Zen.Slots.DisplaySymbol( new Zen.Slots.DisplaySymbolConfig() );
            }

            if ( this.isLoaded && !symbol.isLoaded ) {
                symbol.initialize( this._componentDictionary, this._behaviorDictionary );
                symbol.load();
                symbol.preupdate();
            }

            if ( symbolName !== undefined ) {
                symbol.swap( symbolName );
            }

            return symbol;
        }

        /**
         * Retrieves all cells on this SymbolMatrix.
         */
        public getCells(): ISymbolMatrixCell[] {
            return this._cells;
        }

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 1d dimensional coordinates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector.
         */
        public getCellAt( index: number, absolute: boolean = false, projectorName?: string ): ISymbolMatrixCell {
            const projector = projectorName ? this.getProjector( projectorName ) : this.defaultProjector;
            return this._cells[projector.project( index, absolute )];
        }

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 2d dimensional coordinates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector. 
         */
        public getCellAt2d( x: number, y: number, absolute: boolean = false, projectorName?: string ): ISymbolMatrixCell {
            const projector = projectorName ? this.getProjector( projectorName ) : this.defaultProjector;
            return this._cells[projector.project2d( x, y, absolute )];
        }

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 3d dimensional coordinates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector.
         */
        public getCellAt3d( x: number, y: number, z: number, absolute: boolean = false, projectorName?: string ): ISymbolMatrixCell {
            const projector = projectorName ? this.getProjector( projectorName ) : this.defaultProjector;
            return this._cells[projector.project3d( x, y, z, absolute )];
        }

        /**
         * Moves the symbol to the symbol container that was registered with the provided name.
         * @param symbol The symbol to move
         * @param containerName The name of the symbol container to move the symbol to
         */
        public moveSymbolToSymbolContainer( symbol: IDisplaySymbol, containerName: string ): void {
            this._symbolContainers[containerName].addChild( symbol );
        }

        /**
         * Removes a child object either directly from the symbol matrix, or from the appropriate
         * symbol container.
         * @param object The object to remove
         * @param unload Whether the object should be unloaded
         * @returns Whether the object was successfully removed
         */
        public removeChild( object: IGameObject, unload?: boolean ): boolean {

            const parentObject = object.getParent();
            if ( parentObject === this ) {
                return super.removeChild( object, unload );
            } else {
                for ( let key of Object.keys( this._symbolContainers ) ) {
                    const symbolContainer = this._symbolContainers[key];
                    if ( symbolContainer === parentObject ) {
                        return symbolContainer.removeChild( object, unload );
                    }
                }
                return false;
            }
        }

        /**
         * Sets the child index of a child object either directly on the symbol matrix, or on the appropriate
         * symbol container.
         * @param object The object to change the index of
         * @param index The index to change the object to
         */
        public setChildIndex( object: IGameObject, index: number ): void {

            const parentObject = object.getParent();
            if ( parentObject === this ) {
                super.setChildIndex( object, index );
            } else {
                for ( let key of Object.keys( this._symbolContainers ) ) {
                    const symbolContainer = this._symbolContainers[key];
                    if ( symbolContainer === parentObject ) {
                        symbolContainer.setChildIndex( object, index );
                        return;
                    }
                }
                zenDiagnostics.warn( "Attempted to set index of a child that did not exist on the parent: " + object.name + " to index " + index );
            }
        }

        /**
         * Builds the symbol matrix by creating its cells and then invoking the SymbolMatrixLayout to layout
         * the cells visually in screen space.
         */
        private build(): void {
            const config = this._config as SymbolMatrixConfig;
            const rawConfig = config.rawJson;
            const cellCount = this.paddedSize.x * this.paddedSize.y * this.paddedSize.z;

            // Inject calculators
            for ( let category of Object.keys( config.calculators ) ) {
                let categoryCalculators = config.calculators[category];
                for ( let i = 0; i < categoryCalculators.length; i++ ) {
                    let calculator = Zen.Factory.create<ISymbolMatrixCalculator>(
                        categoryCalculators[i].type, { matrix: this } );
                    this.addCalculator( category, calculator );

                    // Set default calculator (first defined of each category)
                    if ( i === 0 ) {
                        this._defaultCalculators[category] = calculator;
                    }
                }
            }

            // Inject projectors
            for ( let i = 0; i < config.projectors.length; i++ ) {
                let projector = Zen.Factory.create<ISymbolMatrixProjector>( config.projectors[i].type, { matrix: this } );
                this.addProjector( projector );

                // Set default projector (first defined)
                if ( i === 0 ) {
                    this.defaultProjector = projector;
                }
            }

            // Inject model data providers
            for ( let modelDataProviderConfig of rawConfig.modelDataProviders ) {
                let provider = Zen.Factory.create<ISymbolMatrixModelDataProvider>( modelDataProviderConfig.type, modelDataProviderConfig );
                provider.initialize( this );
                this.addModelDataProvider( provider );
            }

            // Inject models
            for ( let modelConfig of rawConfig.models ) {
                let model = Zen.Factory.create<ISymbolMatrixModel>( modelConfig.type, modelConfig );
                model.initialize( this );
                this.addModel( model );
            }

            // Inject modifiers
            for ( let modifierConfig of rawConfig.modifiers ) {
                let modifier = Zen.Factory.create<ISymbolMatrixModifier>( modifierConfig.type, modifierConfig );
                modifier.initialize( this );
                this.addModifier( modifier );
            }

            // Create cells
            for ( let i = 0; i < cellCount; i++ ) {

                // Check if cell has explicit configuration defined, otherwise will use default cell config
                let cellConfig = Zen.Utilities.exists( config.cells[i] ) ? config.cells[i] : config.defaultCell;

                // Create cell
                let cell = new SymbolMatrixCell( this, i, cellConfig );

                // Store cell
                this._cells[i] = cell;

                // Create cell symbol
                let symbol = this.getSymbol();
                cell.setSymbol( symbol );
                this.addChild( symbol );
            }

            // Layout
            this.operate( SymbolMatrixOperations.LAYOUT, { matrix: this } );
        }

        /**
         * Signal: Animator completed.
         * @param animator 
         */
        private onAnimatorComplete( animator: ISymbolMatrixAnimator ): void {
            this.removeAnimator( animator.name );
        }

    }

}
