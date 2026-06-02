/// <reference path="../gameObjects/symbolMatrix.ts" />

module Zen.Slots {

    /**
     * The configuration parser for SymbolMatrix objects.
     */
    export class SymbolMatrixConfig extends Zen.GameObjectConfig {

        /**
         * The raw json of the symbol matrix configuration.
         */
        public rawJson: any;

        /**
         * The default configuration for a cell. When a cell doesn't explicitly define its own configuration,
         * this will instead be used in its place.
         */
        public defaultCell: SymbolMatrixCellConfig;

        /**
         * The collection of cell configs.
         */
        public cells: Zen.Dictionary<SymbolMatrixCellConfig> = {};

        /**
         * The size of the symbol matrix in 3d space (number of columns, rows, depths).
         */
        public size: Zen.Vector3;

        /**
         * The amount of padding, in cells, to be applied on each axis. Note that this will apply equally in both directions, eg.
         * a padding of 1 will add a row above and below.
         */
        public padding: Zen.Vector3;

        /**
         * Projectors to be injected. At least one must be defined, and the first defined will be used as the default.
         */
        public projectors: SymbolMatrixProjectorConfig[] = [];

        /**
         * Calculators to be injected.
         */
        public calculators: Dictionary<SymbolMatrixCalculatorConfig[]> = {};

        /**
         * Models to be injected.
         */
        public models: SymbolMatrixModelConfig[] = [];

        /**
         * Models data providers to be injected.
         */
        public modelDataProviders: SymbolMatrixModelDataProviderConfig[] = [];

        /**
         * Modifiers to be injected.
         */
        public modifiers: SymbolMatrixModifierConfig[] = [];

        /**
         * The names of other game objects in the level that are available symbol containers
         * that symbols can be parented to.
         */
        public symbolContainers: string[] = [];

        /**
         * The name of the symbol container that the symbols should be moved to initially
         */
        public initialSymbolContainer: string;

        /**
         * (Optional) If set to true, the matrix will attempt to dynamically generate reel stops
         * based on the spin result when reel stops aren't provided.
         */
        public generateReelStopsWhenNotProvided: boolean;

        /**
         * Populates the properties of this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.rawJson = jsonConfiguration;

            // Size
            if ( Zen.Utilities.exists( jsonConfiguration.size ) ) {
                this.size = Zen.Vector3.fromJson( jsonConfiguration.size );

                // Enforce a minimum size of 1 in all directions
                if ( this.size.x <= 0 || this.size.y <= 0 || this.size.z <= 0 ) {
                    throw new Error( "SymbolMatrix with name of `" + this.name + "` must have a size of at least 1 in all directions (x,y,z)" );
                }

            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixConfig", "size" );
            }

            // Padding
            if ( Zen.Utilities.exists( jsonConfiguration.padding ) ) {
                this.padding = Zen.Vector3.fromJson( jsonConfiguration.padding );
            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixConfig", "padding" );
            }

            // DefaultCell
            if ( Zen.Utilities.exists( jsonConfiguration.defaultCell ) ) {
                this.defaultCell = new SymbolMatrixCellConfig().populateFromJson( jsonConfiguration.defaultCell );
            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixConfig", "defaultCell" );
            }

            // Cells
            if ( Zen.Utilities.exists( jsonConfiguration.cells ) ) {
                for ( let cellKey of Object.keys( jsonConfiguration.cells ) ) {
                    this.cells[cellKey] = new SymbolMatrixCellConfig().populateFromJson( jsonConfiguration.cells[cellKey] );
                }
            }

            // Projectors
            if ( Zen.Utilities.exists( jsonConfiguration.projectors ) ) {
                for ( let projectorJson of jsonConfiguration.projectors ) {
                    let projectorConfig = new SymbolMatrixProjectorConfig();
                    projectorConfig.populateFromJson( projectorJson );
                    this.projectors.push( projectorConfig );
                }
            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixConfig", "projectors" );
            }

            // Ensure at least one projector defined
            if ( this.projectors.length <= 0 ) {
                throw new Error( "At least one projector must be defined in SymbolMatrixConfig." );
            }

            // Calculators
            if ( Zen.Utilities.exists( jsonConfiguration.calculators ) ) {
                for ( let calculatorCategory of Object.keys( jsonConfiguration.calculators ) ) {
                    this.calculators[calculatorCategory] = [];
                    for ( let calculatorJson of jsonConfiguration.calculators[calculatorCategory] ) {
                        let config = new SymbolMatrixCalculatorConfig();
                        config.populateFromJson( calculatorJson );
                        this.calculators[calculatorCategory].push( config );
                    }
                }
            }

            // Models
            if ( Zen.Utilities.exists( jsonConfiguration.models ) ) {
                for ( let modelJson of jsonConfiguration.models ) {
                    let modelConfig = new SymbolMatrixModelConfig();
                    modelConfig.populateFromJson( modelJson );
                    this.models.push( modelConfig );
                }
            }

            // Modifiers
            if ( Zen.Utilities.exists( jsonConfiguration.modifiers ) ) {
                for ( let modifierJson of jsonConfiguration.modifiers ) {
                    let modifierConfig = new SymbolMatrixModifierConfig();
                    modifierConfig.populateFromJson( modifierJson );
                    this.modifiers.push( modifierConfig );
                }
            }

            // Symbol containers
            this.symbolContainers = jsonConfiguration.symbolContainers || [];

            // Initial symbol container
            this.initialSymbolContainer = jsonConfiguration.initialSymbolContainer;

            // Reel stop generation
            this.generateReelStopsWhenNotProvided = jsonConfiguration.generateReelStopsWhenNotProvided ?? false;
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( SymbolMatrixConfig, SymbolMatrix, "symbolMatrix" ) );
}