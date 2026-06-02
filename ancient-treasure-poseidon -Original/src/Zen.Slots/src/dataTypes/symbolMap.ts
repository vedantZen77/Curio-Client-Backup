module Zen.Slots {

    /**
     * A class which maps symbol names to a numeric identifer, which is used throughout the slot system.
     */
    export class SymbolMap {
        private _map: Zen.Dictionary<number> = {};

        /**
         * Gets the numeric identifier for the symbol with the provided name.
         * @param symbolName The symbol name to retrieve the identifier for.
         */
        public getId( symbolName: string ): number {
            if ( this._map[symbolName] === undefined ) {
                zenDiagnostics.warn( `No value exists for symbolName: ${symbolName}.` );
                return undefined;
            }

            return this._map[symbolName];
        }

        /**
         * Sets a numeric identifier for the provided symbol name.
         * @param symbolName The symbol name to set the identifier for.
         * @param symbolId The identifier to be set.
         */
        public setId( symbolName: string, symbolId: number ): void {
            this._map[symbolName] = symbolId;
        }

        /**
         * Configures this map from the provided JSON object.
         * @param jsonConfiguration The JSON configuration object.
         */
        public configureFromJson( jsonConfiguration: any ): void {

            if ( Object.keys( this._map ).length !== 0 ) {
                throw new Error( "configureFromJson cannot be run a non-empty SymbolMap." );
            }

            // Read in the array of strings in order and that is the index order.
            if ( jsonConfiguration.symbolNames === undefined ) {
                throw new Error( "SymbolMap requires property 'symbolNames' to be defined as a string array." );
            }

            let names: string[] = jsonConfiguration.symbolNames as string[];
            for ( let i = 0; i < names.length; ++i ) {
                this._map[names[i]] = i;
            }
        }
    }
}