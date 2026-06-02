module Zen.Slots {

    /**
     * Data container for Symbols configuration related information.
     */
    export class SymbolsDataContainer extends Zen.BaseSubscribable implements Zen.IDataContainer {

        /**
         * The name of the configuration file.
         */
        public static readonly SYMBOLS_CONFIG_FILE: string = "symbolsConfig.json";

        // Reference to the configuration file
        private _config: SymbolsDataConfig;

        private _clockTimingsLookup: Zen.Dictionary<Zen.Dictionary<number[]>> = {};

        /**
         * The name of this container.
         */
        public readonly name: string = "SymbolsDataProvider";

        /**
         * Creates an instance of a SymbolsDataContainer.
         */
        public constructor() {
            super();

            // Load json configuration file
            if ( AssetManager.isAssetLoaded( SymbolsDataContainer.SYMBOLS_CONFIG_FILE ) ) {
                this.onConfigFileLoaded( undefined );
            } else {
                this.subscribe( Zen.AssetManager.Messages.AssetLoaded + ":" + SymbolsDataContainer.SYMBOLS_CONFIG_FILE, this.onConfigFileLoaded.bind( this ) );
            }
        }

        /**
         * Gets a data value from the container
         * @param propertyName The property name
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            let value: any;

            switch ( propertyName ) {

                case SymbolsData.SYMBOL_GROUPS:
                    value = this._config.symbolMatrixGroups;
                    break;

                case SymbolsData.SYMBOL_GROUP:
                    value = this.getSymbolGroup( data );
                    break;

                case SymbolsData.TIMINGS:
                    value = this.getTimings( data );
                    break;

                case SymbolsData.CLOCK_TIMINGS:
                    value = this._clockTimingsLookup;
                    break;

                case SymbolsData.ANIMATOR_CONFIG:
                    value = this.getAnimator( data );
                    break;

                case SymbolsData.MATRIX_CONTENTS_2D:
                    value = this.getMatrixContents2D( data );
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a data value in the container
         * @param propertyName The property name
         * @param value The value to set
         */
        public setValue<T>( propertyName: string, value: T ): boolean {
            switch ( propertyName ) {

            }

            return false;
        }

        /**
         * Symbols configuration json file loaded.
         * @param msg The message to be handled.
         */
        private onConfigFileLoaded( msg: Zen.IMessage ): boolean {
            let assetData = Zen.AssetManager.getAssetData( SymbolsDataContainer.SYMBOLS_CONFIG_FILE );
            if ( assetData !== undefined ) {
                this._config = new SymbolsDataConfig();
                this._config.populateFromJson( assetData );

                // Populate the timings lookup table to be used for clock creation later.
                this.populateLookup();

                return true;
            }
            return false;
        }

        /**
         * Gets a single configured symbol group by name. Throws an error if a group with the provided
         * name does not exist. If, for some reason, more than one group exists with the same name,
         * only the first is returned.
         * 
         * @param symbolGroupName The name of the symbol group to retrieve.
         * 
         * @returns {SymbolGroup} The found SymbolGroup.
         */
        private getSymbolGroup( symbolGroupName: string ): SymbolGroup {
            for ( let key of Object.keys( this._config.symbolMatrixGroups ) ) {
                for ( let symbolGroup of this._config.symbolMatrixGroups[key] ) {
                    if ( symbolGroup.name === symbolGroupName ) {
                        return symbolGroup;
                    }
                }
            }

            throw new Error( "SymbolsDataContainer : Symbol group not found: " + symbolGroupName );
        }

        /**
         * Obtains a timing configuration by mode, such as "default", "quick"
         * or "anticipation".
         * 
         * @returns {SymbolMatrixModeTimingConfig} The collection of timing configurations.
         */
        private getTimings( timingsName: string ): SymbolMatrixModeTimingConfig {
            return this._config.symbolMatrixTimingModes[timingsName];
        }

        /**
         * Obtains a symbol matrix animator configuration.
         * 
         * @returns {ISymbolMatrixAnimatorConfig} The collection of animator configurations.
         */
        private getAnimator( animatorName: string ): ISymbolMatrixAnimatorConfig {
            let matches = this._config.symbolMatrixAnimators.filter( ( a ) => a.name === animatorName );

            if ( !matches ) {
                throw new Error( "SymbolsDataContainer : Animator not found: " + animatorName );
            }

            return matches[0];
        }

        /**
         * Populates the clock timing lookups for all configured timing modes.
         */
        private populateLookup(): void {

            // Loop through all configured timing modes and populate the timing lookups for them.
            for ( const modeName in this._config.symbolMatrixTimingModes ) {
                if ( this._config.symbolMatrixTimingModes.hasOwnProperty( modeName ) ) {
                    const mode = this._config.symbolMatrixTimingModes[modeName];

                    if ( Zen.Utilities.exists( mode ) ) {
                        this.populateLookupMode( modeName );
                    }
                }
            }
        }

        private populateLookupMode( mode: string ): void {
            let timing = Zen.DataManager.getValue<SymbolMatrixModeTimingConfig>( SymbolsData.TIMINGS, mode );
            this._clockTimingsLookup[mode] = {};

            let startSpinning = timing.getPhaseTimingConfig( DefaultSymbolMatrixPhases.START ) as BaseSpinningTimingConfig;
            if ( Zen.Utilities.exists( startSpinning ) && Zen.Utilities.exists( startSpinning.groupDelays ) ) {
                this._clockTimingsLookup[mode][DefaultSymbolMatrixPhases.START] = ArrayUtilities.clone( startSpinning.groupDelays );
            }

            let stopSpinning = timing.getPhaseTimingConfig( DefaultSymbolMatrixPhases.STOP ) as BaseSpinningTimingConfig;
            if ( Zen.Utilities.exists( stopSpinning ) && Zen.Utilities.exists( stopSpinning.groupDelays ) ) {
                this._clockTimingsLookup[mode][DefaultSymbolMatrixPhases.STOP] = ArrayUtilities.clone( stopSpinning.groupDelays );
            }
        }

        /**
         * Gets a 2D array of the contents of the provided symbol matrix, with or without padding contents.
         * @param data The incoming data for the request.
         * @returns The 2D array containing the names of the symbols contained in the matrix.
         */
        private getMatrixContents2D( data: IMatrixContentRequest ): string[][] {

            // Take either the passed data or default params.
            const symbolMatrixName: string = data?.symbolMatrixName || "symbolMatrix";
            const includePadding: boolean = data?.includePadding || false;

            // Gather info about the matrix specified.
            const matrix: ISymbolMatrix = SymbolMatrix.getInstance( symbolMatrixName );
            const size: Vector3 = ( includePadding ? matrix.paddedSize : matrix.size );
            const cells: ISymbolMatrixCell[] = matrix.getCells();
            const projector: ISymbolMatrixProjector = matrix.defaultProjector;

            // 2D unproject the matrix cells and build an array of the symbol names contained within.
            let visGrid: string[][] = [[]];
            for ( const cell of cells ) {

                let position: Vector2 = projector.unproject2d( cell.index, includePadding );

                // If we're not including padding, exclude the results out of the vis size.
                if ( !includePadding ) {
                    if ( position.x < 0 || position.x >= size.x ) {
                        continue;
                    }
                    if ( position.y < 0 || position.y >= size.y ) {
                        continue;
                    }
                }

                // If we're in a new x position, start a new y array.
                if ( visGrid[position.x] === undefined ) {
                    visGrid[position.x] = [];
                }

                // Add the symbol name to this position.
                visGrid[position.x][position.y] = cell.getSymbol().symbolName;
            }
            return visGrid;
        }
    }

    Zen.DataManager.registerContainer( new Zen.Slots.SymbolsDataContainer() );
}