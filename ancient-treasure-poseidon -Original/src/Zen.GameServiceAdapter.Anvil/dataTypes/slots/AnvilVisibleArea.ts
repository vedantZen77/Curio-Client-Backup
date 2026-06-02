module Zen.GameServiceAdapter {

    /**
     * Defines a "vis", or visible area, as returned by Anvil
     */
    export class AnvilVisibleArea extends ASFVisibleArea {

        /**
         * (Optional) The ID of the visible area
         */
        public id: string;

        /**
         * The reel set
         */
        public reelSet: string;

        /**
         * In cascading reel, this is the index of the cascade during win sequences
         */
        public cascadeIndex: number;

        /**
         * Subset of reel results
         */
        public reelVisResults: AnvilVisibleArea[];

        /**
         * The collection of win sequences
         */
        public wins: AnvilWinSequenceCollection;

        /**
         * Parse a vis area's packet data
         * @param config The ASF configuration
         * @param packetData The vis data from the packet
         * @param resultIndex The result index to use
         */
        public parse(
            config: AnvilConfiguration,
            packetData: any,
            bet?: ASFBet,
            resultIndex?: number,
            stage?: string
        ): void {

            if ( packetData ) {

                const newUser = !Zen.DataManager.getValue<boolean>( Zen.Slots.GameServiceData.HAS_PLAYED_BEFORE );
                const isRefresh = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH );

                packetData = ArrayUtilities.wrapAsArray( packetData );
                if ( packetData.length > 0 ) {
                    this.reelVisResults = [];
                    let reelStops: number[];

                    for ( let i = 0; i < packetData.length; i++ ) {
                        let reel = packetData[i];

                        let visResult = new AnvilVisibleArea();
                        visResult.id = this.id + ":" + String( i );
                        visResult.cascadeIndex = i;

                        if ( Utilities.exists( reel.attributes.display ) ) {
                            visResult.reelSet = String( reel.attributes.display );
                        }

                        // Sometimes recode uses "virtual" reelSets, which are figured out for the first bonus spin, but entering the
                        // bonus, we need to provide default reelSets that do actually exist.
                        const reels = DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.SlotData.REELS, visResult.reelSet );
                        if ( !Zen.Utilities.exists( reels ) ) {
                            visResult.reelSet = config.defaultReelSetIfSpecifiedDoesNotExist.getValue();
                        }

                        if ( config.gameType === ASFGameType.LINES ) {

                            if ( Utilities.exists( reel.attributes.seed ) ) {

                                // validate that the seed passed in is either a string (which will parse to NaN) or is "-1"
                                const seedTest = Number( reel.attributes.seed );
                                Zen.assert( seedTest === -1 || isNaN( seedTest ), `AnvilVisibleArea: Unexpected seed encountered: "${reel.attributes.seed}"` );

                                // only parse the seed if it did not come through as -1
                                if ( seedTest !== -1 ) {

                                    // reelStops come as a '|' delimited list of stopIndex,visibleStops
                                    // ex) seed: "0,3|0,3|0,3|0,3|0,3"
                                    // we are only interested in the stopIndexes here
                                    const seedString = String( reel.attributes.seed );
                                    visResult.reelPositions = seedString.split( '|' ).map( ( stopInfo ) => parseInt( stopInfo.split( ',' )[0], 10 ) );
                                }
                            }
                        }

                        if ( Utilities.exists( reel.attributes.symbols ) ) {
                            let symbols = StringUtilities.numberArray( reel.attributes.symbols, true );

                            visResult.symbols = [];

                            // Pad the array with undefined
                            for ( let symbolItem of symbols ) {
                                visResult.symbols.push( undefined );
                            }

                            // And now map the symbols
                            for ( let index = 0; index < symbols.length; index++ ) {
                                let mappedPosition = config.mapTopLeftPosition( index );
                                if ( symbols[index] === -1 ) {
                                    visResult.symbols[mappedPosition] = null;
                                } else {
                                    visResult.symbols[mappedPosition] = config.symbols[symbols[index]];
                                }
                            }
                        }

                        if ( Utilities.exists( reel.attributes.width ) && Utilities.exists( reel.attributes.height ) ) {
                            visResult.columnCount = parseInt( reel.attributes.width, 10 );
                            visResult.rowCount = parseInt( reel.attributes.height, 10 );
                        } else if ( ( visResult.reelPositions !== undefined ) && ( visResult.symbols !== undefined ) ) {
                            visResult.columnCount = visResult.reelPositions.length;
                            visResult.rowCount = ( visResult.symbols.length / visResult.columnCount );
                        }
                        visResult.areaSize = ( visResult.columnCount * visResult.rowCount );

                        if ( !Utilities.exists( visResult.reelPositions ) || visResult.reelPositions.length === 0 ) {
                            if ( reelStops === undefined && config.deriveReelStopsIfNotProvided ) {
                                reelStops = this.deriveReelStops( config, visResult );
                            }
                            visResult.reelPositions = reelStops ?? [];
                        }

                        this.reelVisResults.push( visResult );

                        if ( reel.Win ) {
                            visResult.wins = new AnvilWinSequenceCollection();
                            visResult.wins.parse( config, visResult, bet, false, reel.Win, this, stage );
                        }

                        // If newUser overrides exist - just overwrite the properties with the overrides
                        if ( newUser && isRefresh && Utilities.exists( config.newUserOverrides ) ) {
                            visResult.reelSet = config.newUserOverrides.reelSet;
                            visResult.reelPositions = config.newUserOverrides.reelStops;
                            visResult.symbols = config.newUserOverrides.symbols;
                        }
                    }

                    let resultReel: AnvilVisibleArea;

                    if ( ( resultIndex !== undefined ) && ( this.reelVisResults.length > resultIndex ) ) {
                        resultReel = this.reelVisResults[resultIndex];
                    } else {
                        resultReel = this.reelVisResults[0];
                    }

                    if ( resultReel !== undefined ) {
                        this.reelPositions = resultReel.reelPositions;
                        this.symbols = resultReel.symbols;

                        this.columnCount = resultReel.columnCount;
                        this.rowCount = resultReel.rowCount;
                        this.areaSize = resultReel.areaSize;

                        this.reelSet = resultReel.reelSet;

                        this.wins = resultReel.wins;
                    }
                }
            }
        }

        /**
         * Derives the reel stops for the given vis area.
         * @param config The service configuration being used to parse this visible area.
         * @param visArea The vis area whose reel stops need to be derived.
         */
        protected deriveReelStops( config: AnvilConfiguration, visArea: AnvilVisibleArea ): number[] {
            const reelStops: number[] = [];
            const reels = Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.SlotData.REELS );
            const megawaysConfig = config.featureInfo?.megawaysInfo;

            // Determine the dimensions of the reels.
            // By default these are provided in the packet, but respect potential overrides from the service config.
            const columnCount = ( megawaysConfig ? megawaysConfig.mainVisSize.x : visArea.columnCount );
            const rowCount = ( megawaysConfig ? megawaysConfig.mainVisSize.y : visArea.rowCount );

            const doSymbolsMatch = ( sym1: string, sym2: string ) => {
                return sym1 === sym2 ||
                    ( config.symbolSubtypes[sym1] && config.symbolSubtypes[sym1].indexOf( sym2 ) >= 0 ) ||
                    ( config.symbolSubtypes[sym2] && config.symbolSubtypes[sym2].indexOf( sym1 ) >= 0 );
            };

            // Determine the reel stop for each column.
            for ( let i = 0; i < columnCount; ++i ) {

                // Get the symbols that would be in this column from the passed vis area's symbol list.
                // Filter out non-existent symbols (e.g. for megaways games)
                const columnStart = ( i * rowCount );
                const columnSymbols = visArea.symbols.slice( columnStart, columnStart + rowCount ).filter( ( symbol ) => Utilities.exists( symbol ) );

                // If there are no symbols, default to a reel stop of 0.
                if ( columnSymbols.length === 0 ) {
                    reelStops.push( 0 );
                    continue;
                }

                // Get the reel strip based on the active reel set for this vis area.
                const reelStripName = `${visArea.reelSet}_${i + 1}`;
                const reelStrip = reels[reelStripName];

                Zen.assert( Zen.Utilities.exists( reelStrip ), `Unable to find reelStrip: ${reelStripName}` );

                // Find the sub-list of this column's symbols within the reel strip.
                let indicesToSkip = 1;
                let matchFound = false;
                for ( let symbolIndex = 0; symbolIndex < reelStrip.length; symbolIndex += indicesToSkip ) {
                    indicesToSkip = 1;

                    // Iterate through the columns symbols and compare for a match along this section of the strip.
                    for ( let columnIndex = 0; columnIndex < columnSymbols.length; columnIndex++ ) {
                        const reelStripIndex = Zen.NumberUtilities.mod( symbolIndex + columnIndex, reelStrip.length );
                        const reelStripSymbol = reelStrip[reelStripIndex];

                        // As soon as a symbol doesn't match, we know this position isn't the correct reel stop, so we can break.
                        if ( !doSymbolsMatch( reelStripSymbol, columnSymbols[columnIndex] ) ) {
                            break;

                            // If we get to this point and columnIndex matches the column size, we found all matches.
                            // We can determine that the symbol index we started from is the reel stop.
                        } else if ( columnIndex === ( columnSymbols.length - 1 ) ) {
                            reelStops.push( symbolIndex );
                            matchFound = true;
                            break;

                            // Optimization: skip symbolIndex ahead further when we pass over a symbol which doesn't match the
                            // first symbol in the column. Saves from iterating over some of the symbols twice.
                        } else if ( columnIndex > 0 && !doSymbolsMatch( reelStripSymbol, columnSymbols[0] ) ) {
                            ++indicesToSkip;
                        }
                    }

                    // Break when we find a match for this reel
                    if ( matchFound ) {
                        break;
                    }
                }

                // If unable to find matching reelStop - default to 0
                if ( !matchFound ) {
                    reelStops.push( 0 );
                }
            }

            return reelStops;
        }
    }
}