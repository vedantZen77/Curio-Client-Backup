/// <reference path="ASFWinSequenceConfiguration.ts" />
/// <reference path="ASFGameStateDefinition.ts" />
/// <reference path="../enums/ASFWinDirection.ts" />
/// <reference path="../enums/ASFGameType.ts" />
/// <reference path="../enums/ASFReelBetMode.ts" />
/// <reference path="ASFReelSetConfiguration.ts" />
/// <reference path="ASFFeatureConfiguration.ts" />
/// <reference path="ASFBonusGameConfiguration.ts" />
/// <reference path="ASFDefaultStateConfig.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of configuration options for the ASF adapter
     */
    export class ASFConfiguration {

        /**
         * The packet version of the requests
         */
        public packetVersion: number;

        /**
         * The name of the service, as provided in the configuration file
         */
        public service: string;

        /**
         * The game name. Used for reel encryption
         */
        public gameName: string;

        /**
         * (Optional) The type of game this is; whether it's "lines" (default) or "ways".
         */
        public gameType: ASFGameType = ASFGameType.LINES;

        /**
         * The module ID of the current game. Currently only supports one possible value.
         */
        public moduleId: string;

        /**
         * Array of the actual names of the symbols. Necessary because, internally, ASF only uses
         * indexes and not actual names
         */
        public symbols: string[];

        /**
         * Array to map ASF's "vis" positions to game indexes. Needed here because this is actually
         * defined per game based on the vis offsets and reel bias; it may not always be top left
         * (actually, it hardly ever is).
         */
        public visPositionMap: number[];

        /**
         * Array to map "vis" positions to game indexes, assuming that the top left position is "0".
         * This is used by mechanisms that do not rely on the vis position but rather use row/column
         * math to determine the final vis position.
         */
        public topLeftPositionMap: number[];

        /**
         * Dictionary of all the win sequences as defined in the game definition
         */
        public winSequences: Dictionary<ASFWinSequenceConfiguration>;

        /**
         * (Optional) This is the total number of paylines in the game. In a "ways" game, this is undefined
         */
        public paylines?: number;

        /**
         * This is the total cost of all the paylines in the game.
         * This, multiplied by the coin size and number of coins, is your bet size
         * This is REQUIRED, even in a "ways" game, as it's the only way to calculate the bet
         */
        public paylineCost: number;

        /**
         * (Optional) This is the total number of "ways" that can pay. In a "lines" game, this is undefined
         */
        public numberOfWays?: number;

        /**
         * (Optional) Collection of default states of reels, for cases when it isn't provided
         * by the packet (such as when entering free spins)
         */
        public defaultState?: Dictionary<ASFDefaultStateConfig>;

        /**
         * Collection of feature properties. Referenced both by ASFClient internally as well as game client
         */
        public featureInfo: ASFFeatureConfiguration;

        /**
         * (Optional) This is the number of bet options to display in the user interface. 
         * If not defined, assumes all.
         */
        public numberOfBetOptions?: number;

        /**
         * (Optional) TRUE if the client should send and parse the "CondensedWins" section.
         * Pretty sure this is only relevant in "ways" games, but can't be sure.
         */
        public useCondensedWins: boolean = false;

        /**
         * Array of game state definitions. This is REQUIRED for a "spinning reels" game
         */
        public gameStates: ASFGameStateDefinition[];

        /**
         * Collection of reel set configurations
         */
        public reelSets?: ASFReelSetConfiguration[];

        /**
         * Collection of bonus game configuration information
         */
        public bonusGames: Dictionary<ASFBonusGameConfiguration>;

        /**
         * Should purchase bet updates bet posted internally?
         * For Boosts, this is likely needed to be true.
         * For Buy Features it is likely for this option to be false so that the purchase price is not reflected in console.
         */
        public postPurchaseBetUpdates: boolean = true;

        /**
         * Accessor for feature information to check whether game has cascading reels
         */
        public get isCascadingReels(): boolean {
            return Boolean( this.featureInfo.cascadingReels );
        }

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {

            if ( Utilities.exists( json.packetVersion ) ) {
                this.packetVersion = Number( json.packetVersion );
            } else {
                throw new Error( "ASFConfiguration : 'packetVersion' not provided" );
            }

            if ( Utilities.exists( json.service ) ) {
                this.service = String( json.service );
            }

            if ( Utilities.exists( json.gameName ) ) {
                this.gameName = String( json.gameName );
            }

            if ( Utilities.exists( json.gameType ) ) {
                this.gameType = json.gameType;
            }

            // Requires either VClient v4.30+, DebugClient v4.21+, or TitanClient... otherwise,
            // won't return anything.
            this.moduleId = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.MODULE_ID );
            if ( !Utilities.exists( this.moduleId ) && Utilities.exists( json.moduleId ) ) {
                this.moduleId = String( json.moduleId );
            }
            if ( !Utilities.exists( this.moduleId ) ) {
                throw new Error( "ASFConfiguration : 'moduleId' not provided" );
            }

            this.featureInfo = new ASFFeatureConfiguration( json.featureInfo );
            if ( Utilities.exists( this.featureInfo.reelBetMode ) ) {
                switch ( this.featureInfo.reelBetMode ) {
                    case ASFReelBetMode.RESPIN:
                        // This is always fine
                        break;
                    case ASFReelBetMode.LOCKING:
                        // This is NOT fine in ASF, but may be elsewhere (such as Recode)
                        if ( this.service === "ASF" ) {
                            throw new Error( "ASFConfiguration : reelBetMode of 'Locking' is not supported in ASF" );
                        }
                        break;
                    default:
                        throw new Error( "ASFConfiguration : Invalid value '" + String( this.featureInfo.reelBetMode ) + "' provided in reelBetMode" );
                }
            }

            if ( Utilities.exists( json.symbols ) ) {
                this.symbols = json.symbols;
            } else {
                throw new Error( "ASFConfiguration : 'symbols' not provided" );
            }

            if ( Utilities.exists( json.visPositionMap ) ) {
                this.visPositionMap = json.visPositionMap;
            } else {
                throw new Error( "ASFConfiguration : 'visPositionMap' not provided" );
            }

            if ( Utilities.exists( json.topLeftPositionMap ) ) {
                this.topLeftPositionMap = json.topLeftPositionMap;
            } else {
                throw new Error( "ASFConfiguration : 'topLeftPositionMap' not provided" );
            }

            if ( Utilities.exists( json.paylines ) ) {
                if ( this.gameType === ASFGameType.WAYS ) {
                    throw new Error( "ASFConfiguration : Cannot define number of paylines in a WAYS game" );
                } else {
                    this.paylines = Number( json.paylines );
                }
            }

            if ( Utilities.exists( json.numberOfWays ) ) {
                if ( this.gameType === ASFGameType.LINES ) {
                    throw new Error( "ASFConfiguration : Cannot define number of ways in a LINES game" );
                } else {
                    this.numberOfWays = Number( json.numberOfWays );
                }
            }

            if ( Utilities.exists( json.paylineCost ) ) {
                this.paylineCost = Number( json.paylineCost );
            } else {
                throw new Error( "ASFConfiguration : 'paylineCost' is not provided" );
            }

            if ( Utilities.exists( json.numberOfBetOptions ) ) {
                this.numberOfBetOptions = Number( json.numberOfBetOptions );
            }

            if ( Utilities.exists( json.defaultState ) ) {
                this.defaultState = json.defaultState;
            }

            if ( Utilities.exists( json.gameStates ) ) {
                this.gameStates = [];
                for ( let jsonState of json.gameStates ) {
                    let state = new ASFGameStateDefinition();
                    state.configureFromJSON( jsonState );
                    this.gameStates.push( state );
                }
            } else if ( !this.isCascadingReels ) {
                throw new Error( "ASFConfiguration : game state configurations are required for non-cascading games" );
            }

            if ( Utilities.exists( json.useCondensedWins ) ) {
                this.useCondensedWins = Boolean( json.useCondensedWins );
            }

            if ( Utilities.exists( json.winSequences ) ) {
                this.winSequences = {};
                for ( let id of Object.keys( json.winSequences ) ) {
                    let sequence = new ASFWinSequenceConfiguration();
                    sequence.configureFromJSON( id, json.winSequences[id] );
                    this.winSequences[id] = sequence;
                }
            }

            let reelSetConfig: any = json.reelSets;
            // console.log("ASFConfiguration.configureFromJSON reelSetConfig - ", reelSetConfig);
            if ( Utilities.exists( reelSetConfig ) ) {
                if ( reelSetConfig[this.moduleId] !== undefined ) {
                    reelSetConfig = reelSetConfig[this.moduleId];
                }

                this.reelSets = [];
                for ( let reelData of reelSetConfig ) {
                    let reelSet = new ASFReelSetConfiguration();
                    reelSet.configureFromJSON( this, reelData );
                    this.reelSets.push( reelSet );
                }
                // console.log("Reel Sets configured using moduleId - ", this.moduleId);
                // console.log("Reel Sets - ", this.reelSets);
            }

            if ( Utilities.exists( json.bonusGames ) ) {
                this.bonusGames = {};
                for ( let id of Object.keys( json.bonusGames ) ) {
                    const bonusJson = json.bonusGames[id];
                    let bonusGame = new ASFBonusGameConfiguration();
                    bonusGame.configureFromJSON( id, bonusJson );

                    this.bonusGames[bonusGame.id] = bonusGame;
                }
            }

            if ( Utilities.exists( json.postPurchaseBetUpdates ) ) {
                this.postPurchaseBetUpdates = Boolean( json.postPurchaseBetUpdates );
            }
        }

        /**
         * Gets a symbol name based on the numeric index
         * @param id the numeric index of the symbol
         * @returns The symbol name
         */
        public getSymbolName( id: number ): string {
            if ( this.symbols ) {
                const symbolName: string = this.symbols[id];

                if ( symbolName === undefined ) {
                    throw new Error( "ASFConfiguration:: Could not find symbol name at index " + id +
                        ". Ensure your serviceConfig 'symbols' matches your math XML 'SymbolSet'." );
                }

                return symbolName;
            }
            return undefined;
        }

        /**
         * Map ASF's visible position index to whatever is defined in the configuration
         * @param position The visible position, as provided by ASF
         * @returns The mapped visible index, as defined in the config
         */
        public mapVisiblePosition( position: number ): number {
            if ( this.visPositionMap !== undefined ) {
                return this.visPositionMap[position];
            }
            return position;
        }

        /**
         * Map position index relative to top left to whatever is defined in the configuration
         * @param position The visible position, as provided by ASF
         * @returns The mapped visible index, as defined in the config
         */
        public mapTopLeftPosition( position: number ): number {
            if ( this.topLeftPositionMap !== undefined ) {
                return this.topLeftPositionMap[position];
            }
            return position;
        }

        /**
         * Maps the ID of the reel set to the actual name, as provided in configuration.
         * If not found, returns the same ID as a string
         * @param id The reel set ID
         */
        public getReelSetName( id: string ): string {
            let reelName: string;

            if ( id !== undefined ) {
                reelName = String( id );

                if ( this.reelSets !== undefined ) {
                    let reelId = parseInt( id, 10 );

                    if ( ( reelId >= 0 ) && ( reelId < this.reelSets.length ) ) {
                        reelName = this.reelSets[reelId].name;
                    }
                }
            }

            return reelName;
        }

        /**
         * Gets a specific reel set configuration
         * @param id The reel set name
         */
        public getReelSet( id: string ): ASFReelSetConfiguration {
            if ( this.reelSets !== undefined ) {
                for ( let reelSet of this.reelSets ) {
                    if ( reelSet.name === id ) {
                        return reelSet;
                    }
                }
            }
            return undefined;
        }

        /**
         * Returns TRUE if any form of respins are enabled by the casino system
         */
        public get areRespinsEnabled(): boolean {
            // Requires either VClient v4.30+, DebugClient v4.21+, or TitanClient... otherwise,
            // won't return anything.
            return Zen.DataManager.getValue<boolean>( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":respin" );
        }
    }
}