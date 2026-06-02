module Zen.GameServiceAdapter {

    /**
     * Defines a "vis", or visible area, as returned by ASF
     */
    export class ASFVisibleArea {

        /**
         * The number of columns in the vis
         */
        public columnCount: number;

        /**
         * The number of tows in the vis
         */
        public rowCount: number;

        /**
         * The total number of symbols in the visible area
         */
        public areaSize: number;

        /**
         * A collection of all the symbols in the vis
         */
        public symbols: string[] = [];

        /**
         * A collection of all the reel stop positions
         */
        public reelPositions: number[] = [];

        /**
         * Array of symbol positions that are considered "wild"
         */
        public wildSymbols?: number[];

        /**
         * Parse a vis area's packet data
         * @param config The ASF configuration
         * @param packetData The vis data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.columnCount = parseInt( packetData.attributes.numCols, 10 );
            this.rowCount = parseInt( packetData.attributes.numRows, 10 );
            this.areaSize = ( this.rowCount * this.columnCount );

            this.symbols = [];
            this.symbols.length = this.areaSize;

            if ( packetData.Row.length === undefined ) {
                packetData.Row = [packetData.Row];
            }

            this.reelPositions = StringUtilities.numberArray( packetData.Row[0].attributes.reelPos, true );

            for ( let row = 0; row < this.rowCount; row++ ) {
                let symbols = StringUtilities.numberArray( packetData.Row[row].attributes.symbols, true );
                for ( let column = 0; column < this.columnCount; column++ ) {
                    let symbolIndex = config.mapTopLeftPosition( ( row * this.columnCount ) + column );

                    this.symbols[symbolIndex] = config.getSymbolName( symbols[column] );

                    if ( ( symbols[column] >= 0 ) && ( this.symbols[symbolIndex] === undefined ) ) {
                        zenDiagnostics.warn( "ASFVisibleArea: Unknown symbol ID at position " + column + " : " + symbols[column] );
                    }
                }
            }

            if (
                Utilities.exists( packetData.attributes.wildVABoxes ) &&
                ( packetData.attributes.wildVABoxes !== "" )
            ) {
                this.wildSymbols = [];

                let boxList = String( packetData.attributes.wildVABoxes ).split( "," );
                for ( let position of boxList ) {
                    let symbolIndex = config.mapTopLeftPosition( Number( position ) );
                    this.wildSymbols.push( symbolIndex );
                }

                this.wildSymbols.sort( ( a, b ) => a - b );
            }
        }
    }
}