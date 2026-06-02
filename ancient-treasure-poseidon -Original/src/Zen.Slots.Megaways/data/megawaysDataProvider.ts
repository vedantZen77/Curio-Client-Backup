/// <reference path="../interfaces/IMegawaysInfo.ts" />

module Zen.Slots.Megaways {

    /**
     * Data provider for Megaways information.
     */
    export class MegawaysDataProvider extends BaseSubscribable implements IDataProvider {

        /**
         * Game service feature information about the megaways feature in this game.
         */
        private _megawaysFeatureInfo: Zen.GameServiceAdapter.IMegawaysInfo;

        /**
         * The service response types supported by this data provider for updating the held data.
         */
        private _supportedResponseTypes: string[] = [
            Zen.Slots.Messages.REQUEST_REFRESH,
            Zen.Slots.Messages.REQUEST_SPIN,
            Zen.Slots.Messages.REQUEST_FREE_SPIN,
            Zen.Slots.Messages.REQUEST_RESPIN
        ];

        /**
         * The height, in number of symbols, per each reel. Ordered in the same way the spin packet orders them.
         */
        private _reelHeights: number[];

        /**
         * The height, in number of symbols, per each reel including the extension caused by the bonus reel(s). 
         * Ordered in the same way the spin packet orders them.
         */
        private _extendedReelHeights: number[];

        /**
         * The running ways count of each reel, based on the extended reel heights.
         */
        private _megawaysCounts: number[];

        /**
         * The provider's name.
         */
        public readonly name: string = "MegawaysDataProvider";

        /**
         * Construct an instance of this container.
         */
        public constructor() {
            super();

            // Listen for the service to be active. Required to initialize Megaways service info.
            this.subscribe( Zen.ServerMessage.ACTIVATED, this.onServiceActivated.bind( this ) );

            // Listen for the server response.
            this.subscribe( Zen.ServerMessage.RECEIVED_RESPONSE, this.onServerReceivedResponse.bind( this ) );
        }

        /**
         * Destroy the container
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * Get a property value from the data container
         * @param propertyName Property name
         * @param param Additional parameters
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.Megaways.MegawaysData.REEL_HEIGHTS:
                    value = this._reelHeights;
                    break;
                case Zen.Slots.Megaways.MegawaysData.EXTENDED_REEL_HEIGHTS:
                    value = this._extendedReelHeights;
                    break;
                case Zen.Slots.Megaways.MegawaysData.MEGAWAYS_COUNTS:
                    value = this._megawaysCounts;
                    break;
            }

            return ( value as T );
        }

        /**
         * Handles Zen.ServerMessage.SERVICE_READY.
         * @param message The message to be handled.
         */
        private onServiceActivated( message: IMessage ): boolean {

            // Get the megaways feature info for this game. Required for deriving the data this manager provides.
            this._megawaysFeatureInfo = Zen.DataManager.getValue( Zen.Slots.GameServiceData.FEATURE_INFO, "megawaysInfo" );
            assertExists( this._megawaysFeatureInfo, "featureInfo.megawaysInfo" );

            if ( Zen.Utilities.exists( this._megawaysFeatureInfo.overrideSupportedResponseTypes ) ) {
                this._supportedResponseTypes = this._megawaysFeatureInfo.overrideSupportedResponseTypes.slice();
            }
            return true;
        }

        /**
         * Handles Zen.Slots.SlotGameData.RESPONSE_RECEIVED.
         * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
         */
        private onServerReceivedResponse( message: IMessage ): boolean {

            let request = message.parcel as Zen.PacketRequestParcel;

            // If the request type is not supported, boot out. We only want requests which affect the reels/ways.
            if ( this._supportedResponseTypes.indexOf( request.requestType ) < 0 ) {
                return true;
            }

            this.getReelHeights();
            this.getMegawaysCounts();

            return true;
        }

        /**
         * Saves the presented height of each group based on the current spin result.
         */
        private getReelHeights(): void {

            // Get the latest spin result.
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            assertExists( spinResult, "spinResult" );

            // Iterate through the resultant symbols to count the reel heights.
            const heights: number[] = [];
            const extendedHeights: number[] = [];
            let currentSequentialCount: number = 0;
            for ( const symbol of spinResult.reelState.symbolList ) {

                // If this index has a symbol, add it to the running count.
                if ( Zen.Utilities.exists( symbol ) ) {
                    ++currentSequentialCount;

                    // If this reaches the max allowed height, save it and move to the next reel.
                    if ( currentSequentialCount >= this._megawaysFeatureInfo.mainVisSize.y ) {
                        heights.push( currentSequentialCount );
                        extendedHeights.push( currentSequentialCount );
                        currentSequentialCount = 0;
                    }

                    // If this index isn't defined but we had counted previous symbols, this it the end of that sequential reel.
                } else if ( currentSequentialCount > 0 ) {
                    heights.push( currentSequentialCount );
                    extendedHeights.push( currentSequentialCount );
                    currentSequentialCount = 0;
                }
            }

            this._reelHeights = heights;

            // Add the bonus reel extensions.
            for ( let index = 0; index < extendedHeights.length; index++ ) {
                const height = extendedHeights[index];
                let heightExtension: number = ( this._megawaysFeatureInfo.mainVisSize.bonusReelHeightExtentions[index] );
                if ( heightExtension === undefined ) {
                    continue;
                }
                extendedHeights[index] = height + heightExtension;
            }

            this._extendedReelHeights = extendedHeights;
        }

        /**
         * Saves the running ways count of each group based on the current reel sizes.
         */
        private getMegawaysCounts(): void {

            // Calculate the ways count per each extended reel.
            const counts: number[] = [];
            let runningWays: number = 1;
            for ( const height of this._extendedReelHeights ) {
                runningWays = runningWays * height;
                counts.push( runningWays );
            }

            this._megawaysCounts = counts;
        }
    }

    Zen.DataManager.registerProvider( new MegawaysDataProvider() );
}