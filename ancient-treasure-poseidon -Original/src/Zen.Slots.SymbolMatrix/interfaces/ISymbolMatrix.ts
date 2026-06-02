module Zen.Slots {

    /**
     * The public interface for a SymbolMatrix.
     */
    export interface ISymbolMatrix extends IGameObject, IDestroyable {

        /**
         * The amount of padding (extra cells) that are added to the symbol matrix. This is
         * typically for peaking symbols and allowing an extra row/column of symbols to be
         * visible when breathing/bouncing.
         */
        readonly padding: Zen.Vector3;

        /**
         * The size of this SymbolMatrix in 3d space (excludes padding).
         */
        readonly size: Zen.Vector3;

        /**
         * The padded size of this SymbolMatrix in 3d space (includes padding).
         */
        readonly paddedSize: Zen.Vector3;

        /**
         * The default projector attached to this symbol matrix, with a reference exposed
         * via this property for convenience.
         */
        readonly defaultProjector: ISymbolMatrixProjector;

        /**
         * The default configuration for a cell.
         */
        readonly defaultCellConfig: SymbolMatrixCellConfig;

        /**
         * Attaches a model data provider this SymbolMatrix, which provides data for the data models
         * in this matrix to use.
         * @param provider ISymbolMatrixModelDataProvider instance.
         */
        addModelDataProvider( provider: ISymbolMatrixModelDataProvider ): void;

        /**
         * Retrieves a SymbolMatrix model data provider by name.
         * @param name The name of the model data provider.
         */
        getModelDataProvider<T extends ISymbolMatrixModelDataProvider>( name: string ): T;

        /**
         * Attaches a model to this SymbolMatrix, making it available for use which can be used 
         * for data storage and data operations.
         * @param model
         */
        addModel( model: ISymbolMatrixModel ): void;

        /**
         * Retrieves a SymbolMatrix model by name.
         * @param name 
         */
        getModel<T extends ISymbolMatrixModel>( name: string ): T;

        /**
         * Gets all models attached to this matrix.
         */
        getAllModels(): ISymbolMatrixModel[];

        /**
         * Attaches an animator to this SymbolMatrix, making it available for use which can be used
         * to modify the symbol views within this matrix (Zen.Slots.IDisplaySymbol)
         * @param animator 
         */
        addAnimator( animator: ISymbolMatrixAnimator ): void;

        /**
         * Retrieves an animator attached to this SymbolMatrix by name.
         * @param name 
         */
        getAnimator<T extends ISymbolMatrixAnimator>( name: string ): T;

        /**
         * Gets all animators attached to this matrix.
         */
        getAllAnimators(): ISymbolMatrixAnimator[];

        /**
         * Removes an animator currently attached to this SymbolMatrix.
         * @param name 
         */
        removeAnimator( name: string ): boolean;

        /**
         * Removes all animators currently attached to this SymbolMatrix.
         */
        removeAllAnimators(): void;

        /**
         * Attaches a modifier to this SymbolMatrix, making it available to perform operations
         * during supported hooks into the matrix (ready, shift, etc).
         * @param modifier
         */
        addModifier( modifier: ISymbolMatrixModifier ): void;

        /**
         * Removes a modifier from this SymbolMatrix by name.
         * @param name
         */
        removeModifier( name: string ): boolean;

        /**
         * Retrieves a reference to a modifier by name.
         * @param name
         */
        getModifier<T extends ISymbolMatrixModifier>( name: string ): T;

        /**
         * Gets all modifiers attached to this matrix.
         */
        getAllModifiers(): ISymbolMatrixModifier[];

        /**
         * Attaches a projector to this SymbolMatrix, which provides a means of selecting a cell
         * that can optionally perform projections (e.g. 1d->3d)
         * @param projector
         */
        addProjector( projector: ISymbolMatrixProjector ): void;

        /**
         * Retrieves a SymbolMatrix projector by name.
         * @param name
         */
        getProjector<T extends ISymbolMatrixProjector>( name: string ): T;

        /**
         * Gets all projectors attached to this matrix.
         */
        getAllProjectors(): ISymbolMatrixProjector[];

        /**
         * Removes a projector from this SymbolMatrix.
         * @param name 
         */
        removeProjector( name: string ): void;

        /**
         * Attaches a calculator of the given category to this SymbolMatrix
         * @param category
         * @param calculator
         */
        addCalculator( category: string, calculator: ISymbolMatrixCalculator ): void;

        /**
         * Retrieves a SymbolMatrix calculator by name of the given category.
         * @param category
         * @param name
         */
        getCalculator<T extends ISymbolMatrixCalculator>( category: string, name: string ): T;

        /**
         * Gets all calculators attached to this matrix.
         */
        getAllCalculators(): ISymbolMatrixCalculator[];

        /**
         * Removes a calculator of the given category from this SymbolMatrix.
         * @param category
         * @param name 
         */
        removeCalculator( category: string, name: string ): boolean;

        /**
         * Retrieves the default SymbolMatrix calculator of the given category.
         * @param category
         */
        getDefaultCalculator<T extends ISymbolMatrixCalculator>( category: string ): T;

        /**
         * Adds an operation listener to this SymbolMatrix.
         * @param operation Operation type.
         * @param listener  Listener reference.
         */
        addOperationListener( operation: string, listener: ( params: any ) => void ): void;

        /**
         * Removes an operation listener from this SymbolMatrix.
         * @param operation Operation type.
         * @param listener  Listener reference.
         */
        removeOperationListener( operation: string, listener: ( params: any ) => void ): void;

        /**
         * Performs an operation on any model or modifier which supports it.
         * @param operation 
         * @param params 
         */
        operate<T extends any>( operation: string, params?: T ): void;

        /**
         * Generates reel stops based on the current spin result, using the passed symbol list as an override if provided.
         * @param symbolList (Optional) Override symbol list to be used instead of the one from the current spin result.
         */
        generateReelStops( symbolList?: string[] ): number[];

        /**
         * Adds the passed symbol to the symbol pool.
         * @param symbol
         */
        poolSymbol( symbol: IDisplaySymbol ): void;

        /**
         * Retrieves a symbol, either getting it from the symbol pool, or creating it.
         * @param symbolName (Optional) If specified, the symbol will be swapped to the symbol with this name
         * @returns The symbol
         */
        getSymbol( symbolName?: string ): IDisplaySymbol;

        /**
         * Retrieves all cells on this SymbolMatrix.
         * @returns The array of all cells
         */
        getCells(): ISymbolMatrixCell[];

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 1d dimensional cooridnates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector.
         * @param index         The index of the cell to retrieve.
         * @param absolute      If set to true, will not account for padding. (Optional)
         * @param projectorName  The name of the projector to use. (Optional)
         */
        getCellAt( index: number, absolute?: boolean, projectorName?: string ): ISymbolMatrixCell;

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 2d dimensional coordinates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector.
         * @param x             The horizontal index of the cell to retrieve (column).
         * @param y             The vertical index of the cell to retrieve (row).
         * @param absolute      If set to true, will not account for padding. (Optional)
         * @param projectorName  The name of the projector to use. (Optional)
         */
        getCellAt2d( x: number, y: number, absolute?: boolean, projectorName?: string ): ISymbolMatrixCell;

        /**
         * Retrieves a cell on this SymbolMatrix, using inputted 3d dimensional coordinates.
         * This is a utility method that provides direct access to the SimpleSymbolMatrixProjector.
         * @param x             The horizontal index of the cell to retrieve (column).
         * @param y             The vertical index of the cell to retrieve (row).
         * @param z             The depth index of the cell to retreive (depth).
         * @param absolute      If set to true, will not account for padding. (Optional)
         * @param projectorName  The name of the projector to use. (Optional)
         */
        getCellAt3d( x: number, y: number, z: number, absolute?: boolean, projectorName?: string ): ISymbolMatrixCell;

        /**
         * Moves the symbol to the symbol container that was registered with the provided name.
         * @param symbol The symbol to move
         * @param containerName The name of the symbol container to move the symbol to
         */
        moveSymbolToSymbolContainer( symbol: IDisplaySymbol, containerName: string ): void;
    }
}
