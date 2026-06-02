/// <reference path="winHistoryConfiguration.ts" />
/// <reference path="enums/winHistoryMessages.ts" />
/// <reference path="interfaces/IRecentWinData.ts" />
/// <reference path="interfaces/IWinSummaryData.ts" />
/// <reference path="requests/recentWinRequest.ts" />
/// <reference path="requests/winSummaryRequest.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Data provider for win history information
     */
    export class WinHistoryProvider extends BaseSubscribable implements IDataProvider {

        private _config: WinHistoryConfiguration;

        private _gameApi: any;
        private _winHistoryApi: any;

        private _requestList: BaseRequest[] = [];
        private _pendingRequestList: BaseRequest[] = [];
        private _recentWinData: NumericDictionary<IRecentWinData> = {};
        private _winSummaryData: Dictionary<IWinSummaryData> = {};
        private _progressiveState: Zen.Slots.IProgressiveState;
        private _requestCount: number = 0;
        private _hotnessState: Dictionary<boolean> = {};
        private _isGameReady: boolean = false;
        private _areRecentWinsPopulated: boolean = false;
        private _isWinSummaryPopulated: boolean = false;
        private _currentCurrency: string;

        /**
         * The provider's name
         */
        public readonly name: string = "WinHistoryProvider";

        /**
         * TRUE if provider caching should be disabled
         */
        public readonly avoidProviderCaching?: boolean = false;

        public constructor() {
            super();

            this.subscribe( Zen.ServerMessage.SERVICE_READY, this.onServiceReadyMessage.bind( this ) );
            this.subscribe( Zen.ClientServiceMessage.GAME_READY, this.onClientGameReady.bind( this ) );

            this.subscribe( WinHistoryMessage.INTERNAL_RECENT_WIN_RESPONSE, this.onRecentWinResponse.bind( this ) );
            this.subscribe( WinHistoryMessage.INTERNAL_WIN_SUMMARY_RESPONSE, this.onWinSummaryResponse.bind( this ) );

            this.subscribe( WinHistoryMessage.DO_HOTNESS_UPDATE, this.doHotnessUpdate.bind( this ) );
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
                case WinHistoryData.ENABLED:
                    value = ( ( this._config !== undefined ) ? this._config.enabled : false );
                    break;
                case WinHistoryData.IS_HOT:
                    value = this.checkProgressiveHotness( param );
                    break;
                case WinHistoryData.HIGHEST_WIN:
                    value = this.getHighestWin( param );
                    break;
                case WinHistoryData.TOTAL_WIN:
                    value = this.getTotalWin( param );
                    break;
                case WinHistoryData.PREVIOUS_WIN:
                    value = this.getPreviousWin( param );
                    break;
                case WinHistoryData.DAYS_SINCE_WIN:
                    value = this.getDaysSinceWin( param );
                    break;
                case WinHistoryData.AVERAGE_DAYS_SINCE_WIN:
                    value = this.getAverageDaysSinceWin( param );
                    break;
                case WinHistoryData.MINUTES_SINCE_WIN:
                    value = this.getMinutesSinceWin( param );
                    break;
                case WinHistoryData.AVERAGE_MINUTES_SINCE_WIN:
                    value = this.getAverageMinutesSinceWin( param );
                    break;
                case WinHistoryData.AVERAGE_WIN:
                    value = this.getAverageWinAmount( param );
                    break;
                case WinHistoryData.WINS_IN_DATE_RANGE:
                    value = this.getWinsInDateRange( param );
                    break;
            }

            return ( value as T );
        }

        /**
         * Add a new request to the request quqeue
         * @param request 
         */
        public registerRequest( request: BaseRequest ): void {
            this._requestList.push( request );
        }

        private get currentCurrency(): string {
            if ( this._currentCurrency === undefined ) {
                this._currentCurrency = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.CURRENCY_ISO_CODE );
            }
            if ( this._currentCurrency === undefined ) {
                // Default currency is U.S. Dollars, but don't make it permanent
                return "USD";
            }
            return this._currentCurrency;
        }

        private checkProgressiveHotness( gamePayId: string ): boolean {
            if ( !this._config || !this._config.hotnessThresholds ) {
                return false;
            }
            if ( this._config.hotnessThresholds[gamePayId] === undefined ) {
                return false;
            }

            if ( this._config.hotnessCurrencies !== undefined ) {
                if ( this._config.hotnessCurrencies.indexOf( this.currentCurrency ) < 0 ) {
                    return false;
                }
            }

            if ( this._progressiveState && this._progressiveState.jackpots ) {
                for ( let jackpot of this._progressiveState.jackpots ) {
                    if ( jackpot.uniqueId === gamePayId ) {
                        return ( jackpot.amount >= this._config.hotnessThresholds[gamePayId] );
                    }
                }
            }
            return false;
        }

        private initializeAllRequests(): void {
            const moduleId: string = this._config.requestModuleId ?? Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.MODULE_ID );
            if ( ( moduleId !== undefined ) && ( moduleId !== "" ) ) {
                let recentWinRequest: RecentWinRequest;
                let winSummaryRequest: WinSummaryRequest;

                // Recent wins, last one only
                recentWinRequest = new RecentWinRequest();
                this.registerRequest( recentWinRequest );

                // Win summary requests, for all known periods
                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_1W;
                this.registerRequest( winSummaryRequest );

                /*
                // For now, don't request two weeks
                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.moduleId = moduleId;
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_2W;
                this.registerRequest( winSummaryRequest );
                */

                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_1M;
                this.registerRequest( winSummaryRequest );

                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_3M;
                this.registerRequest( winSummaryRequest );

                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_6M;
                this.registerRequest( winSummaryRequest );

                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_1Y;
                this.registerRequest( winSummaryRequest );

                winSummaryRequest = new WinSummaryRequest();
                winSummaryRequest.period = WinSummaryPeriod.PERIOD_2Y;
                this.registerRequest( winSummaryRequest );
            }
        }

        private onClientGameReady( msg: IMessage ): boolean {
            this._isGameReady = true;
            return true;
        }

        private onServiceReadyMessage( msg: IMessage ): boolean {

            this._gameApi = Zen.DataManager.getValue<any>( Zen.Slots.CasinoAdapterData.API_REFERENCE );
            this._winHistoryApi = this._gameApi?.winHistory;

            this._config = new WinHistoryConfiguration();

            if ( !this._winHistoryApi ) {
                this._config.enabled = false;
            } else {
                let url = this._winHistoryApi.getUrl();
                this._config.enabled = !StringUtilities.isNullOrEmpty( url );
            }

            // Read configuration from service config.
            if ( this._config.enabled ) {
                const configJson: any = AssetManager.getAssetData( CoreAsset.SERVICE_CONFIG );
                if ( configJson ) {
                    if ( Utilities.exists( configJson.features ) && !Boolean( configJson.features.hasProgressive ) ) {
                        this._config.enabled = false;
                    }

                    if (
                        this._config.enabled &&
                        Utilities.exists( configJson.progressives ) &&
                        Utilities.exists( configJson.progressives.winHistory )
                    ) {
                        const winHistoryJson: any = configJson.progressives.winHistory;
                        if ( !Boolean( winHistoryJson.enabled ) ) {
                            this._config.enabled = false;
                        } else {
                            if ( Utilities.exists( winHistoryJson.requestModuleId ) ) {
                                this._config.requestModuleId = String( winHistoryJson.requestModuleId );
                            }

                            if ( Utilities.exists( winHistoryJson.recentWinInterval ) ) {
                                this._config.recentWinInterval = winHistoryJson.recentWinInterval;
                            }

                            if ( Utilities.exists( winHistoryJson.winSummaryInterval ) ) {
                                this._config.winSummaryInterval = winHistoryJson.winSummaryInterval;
                            }

                            if ( Utilities.exists( winHistoryJson.hotnessThresholds ) ) {
                                this._config.hotnessThresholds = winHistoryJson.hotnessThresholds;
                            }

                            if ( Utilities.exists( winHistoryJson.hotnessCurrencies ) ) {
                                this._config.hotnessCurrencies = winHistoryJson.hotnessCurrencies;
                            }
                        }
                    } else {
                        this._config.enabled = false;
                    }
                }
            }

            if ( this._config.enabled ) {
                if ( this._config.hotnessThresholds !== undefined ) {
                    this.subscribe( Zen.Slots.ProgressiveMessage.UPDATE, this.onProgressiveUpdate.bind( this ) );
                }

                this.initializeAllRequests();
                this.queueRecentWinRequests( true );
                this.queueWinSummaryRequests( true );

                this.processNextPendingRequest();
            }

            return true;
        }

        private queueRecentWinRequests( forced?: boolean ): void {
            if ( this._config.recentWinInterval > 0 ) {
                TimerManager.startTimer(
                    this.name + String( ++this._requestCount ),
                    this._config.recentWinInterval,
                    this.queueRecentWinRequests.bind( this )
                );
            }

            if ( ( forced !== true ) && !this._isGameReady && ( this._pendingRequestList.length > 0 ) ) {
                return;
            }

            for ( let request of this._requestList ) {
                if ( request instanceof RecentWinRequest ) {
                    this._pendingRequestList.push( request.cloneRequest() );
                }
            }
        }

        private queueWinSummaryRequests( forced?: boolean ): void {
            if ( this._config.winSummaryInterval > 0 ) {
                TimerManager.startTimer(
                    this.name + String( ++this._requestCount ),
                    this._config.winSummaryInterval,
                    this.queueWinSummaryRequests.bind( this )
                );
            }

            if ( ( forced !== true ) && !this._isGameReady && ( this._pendingRequestList.length > 0 ) ) {
                return;
            }

            for ( let request of this._requestList ) {
                if ( request instanceof WinSummaryRequest ) {
                    this._pendingRequestList.push( request.cloneRequest() );
                }
            }
        }

        private setNextRequestTimer(): void {
            let minInterval: number;

            if ( this._config.recentWinInterval > 0 ) {
                minInterval = this._config.recentWinInterval;
            }

            if ( this._config.winSummaryInterval > 0 ) {
                if ( minInterval === undefined ) {
                    minInterval = this._config.recentWinInterval;
                } else {
                    minInterval = Math.min( this._config.recentWinInterval, this._config.recentWinInterval );
                }
            }

            if ( minInterval !== undefined ) {
                TimerManager.startTimer(
                    this.name + String( ++this._requestCount ),
                    minInterval,
                    this.processNextPendingRequest.bind( this )
                );
            }
        }

        private processNextPendingRequest() {
            if ( this._config.waitForGameReady && !this._isGameReady ) {
                // If game isn't "ready", wait half a second so that it doesn't impact initial load
                TimerManager.startTimer(
                    this.name + String( ++this._requestCount ),
                    0.5,
                    this.processNextPendingRequest.bind( this )
                );
            } else if ( this._pendingRequestList.length > 0 ) {
                let request = this._pendingRequestList.shift();
                this.sendRequest( request );
            } else {
                this.setNextRequestTimer();
            }
        }

        private sendRequest( request: BaseRequest ): void {
            request.makeRequest( this._winHistoryApi, this.onRequestComplete.bind( this, request ) );
        }

        private onRequestComplete( request: BaseRequest, response: BaseResponse ): void {
            Message.postPriority( response.messageOnReceipt, response );
            this.processNextPendingRequest();
        }

        private onRecentWinResponse( msg: IMessage ): boolean {
            const newResponse = ( msg.parcel as RecentWinCollectionResponse );
            if (
                ( newResponse !== undefined ) &&
                ( newResponse.responses !== undefined ) &&
                ( newResponse.responses.length > 0 )
            ) {
                for ( let response of newResponse.responses ) {
                    this._recentWinData[response.gamePayId] = response;
                    Message.postPriority( WinHistoryMessage.RECENT_WINS_UPDATED + ":" + String( response.gamePayId ), response );
                }
                Message.postPriority( WinHistoryMessage.RECENT_WINS_UPDATED, this._recentWinData );

                // If this update means both info types are now populated for the first time, message about it.
                if ( !this._areRecentWinsPopulated ) {
                    this._areRecentWinsPopulated = true;
                    if ( this._isWinSummaryPopulated ) {
                        Message.postPriority( WinHistoryMessage.ON_WIN_INFO_POPULATED );
                    }
                }
            }

            return true;
        }

        private onWinSummaryResponse( msg: IMessage ): boolean {
            const newResponse = ( msg.parcel as WinSummaryCollectionResponse );
            if (
                ( newResponse !== undefined ) &&
                ( newResponse.responses !== undefined ) &&
                ( newResponse.responses.length > 0 )
            ) {
                for ( let response of newResponse.responses ) {
                    let key: string = String( response.gamePayId ) + ":" + String( newResponse.request.period );
                    this._winSummaryData[key] = response;
                    Message.postPriority( WinHistoryMessage.WIN_SUMMARY_UPDATED + ":" + key, response );
                }
                Message.postPriority( WinHistoryMessage.WIN_SUMMARY_UPDATED, this._winSummaryData );

                // If this update means both info types are now populated for the first time, message about it.
                if ( !this._isWinSummaryPopulated ) {
                    this._isWinSummaryPopulated = true;
                    if ( this._areRecentWinsPopulated ) {
                        Message.postPriority( WinHistoryMessage.ON_WIN_INFO_POPULATED );
                    }
                }
            }

            return true;
        }

        private onProgressiveUpdate( msg: IMessage ): boolean {
            if ( msg.parcel != null ) {
                this._progressiveState = ( msg.parcel as Zen.Slots.IProgressiveState );

                if ( this._config.hotnessThresholds != null ) {
                    let didChange: boolean = false;

                    for ( let gamePayId of Object.keys( this._config.hotnessThresholds ) ) {
                        let state = this.checkProgressiveHotness( gamePayId );
                        if ( state !== this._hotnessState[gamePayId] ) {
                            this._hotnessState[gamePayId] = state;
                            Message.postPriority( WinHistoryMessage.ON_HOTNESS_CHANGED + ":" + gamePayId );

                            let stateMessage: string = state ? WinHistoryMessage.ON_HOTNESS_ACTIVATED : WinHistoryMessage.ON_HOTNESS_DEACTIVATED;
                            Message.postPriority( stateMessage + ":" + gamePayId );

                            didChange = true;
                        }
                    }

                    if ( didChange ) {
                        Message.postPriority( WinHistoryMessage.ON_HOTNESS_CHANGED );
                    }
                }
            }
            return true;
        }

        /**
         * On WinHistoryMessage.DO_HOTNESS_UPDATE, send messages to update all current hotness states.
         * @param message The message which triggered this.
         */
        private doHotnessUpdate( message: IMessage ): boolean {

            // Update all hotness tiers with their current activity.
            for ( const gamePayId in this._hotnessState ) {
                if ( this._hotnessState.hasOwnProperty( gamePayId ) ) {
                    const state = this._hotnessState[gamePayId];

                    let stateMessage: string = state ? WinHistoryMessage.ON_HOTNESS_ACTIVATED : WinHistoryMessage.ON_HOTNESS_DEACTIVATED;
                    Message.postPriority( stateMessage + ":" + gamePayId );
                }
            }

            return true;
        }

        private getHighestWin( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];
                return summaryData.maxWinAmount;
            }
            return undefined;
        }

        private getTotalWin( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];

                // If there have been no wins, return undefined so we don't display this.
                // We don't want to advertise that nobody has won in this period.
                if ( summaryData.totalWinAmount <= 0 ) {
                    return undefined;
                }

                return summaryData.totalWinAmount;
            }
            return undefined;
        }

        private getPreviousWin( gamePayId: number ): number {
            if ( ( this._recentWinData !== undefined ) && ( this._recentWinData[gamePayId] !== undefined ) ) {
                const recentWin: IRecentWinData = this._recentWinData[gamePayId];
                return recentWin.winAmount;
            }
            return undefined;
        }

        private getDaysSinceWin( gamePayId: number ): number {
            if ( ( this._recentWinData !== undefined ) && ( this._recentWinData[gamePayId] !== undefined ) ) {
                const recentWin: IRecentWinData = this._recentWinData[gamePayId];

                let deltaTime: number = ( ( new Date().getTime() ) - recentWin.winTime.getTime() );
                deltaTime = Math.floor( deltaTime / ( 1000 * 3600 * 24 ) );

                return ( deltaTime >= 0 ) ? deltaTime : undefined;
            }
            return undefined;
        }

        private getAverageDaysSinceWin( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];

                // Return time in days, rounded down
                return Math.floor( summaryData.avgWinTime / ( 3600 * 24 ) );
            }
            return undefined;
        }

        private getMinutesSinceWin( gamePayId: number ): number {
            if ( ( this._recentWinData !== undefined ) && ( this._recentWinData[gamePayId] !== undefined ) ) {
                const recentWin: IRecentWinData = this._recentWinData[gamePayId];

                let deltaTime: number = ( ( new Date().getTime() ) - recentWin.winTime.getTime() );
                deltaTime = Math.floor( deltaTime / ( 1000 * 60 ) );
                return ( deltaTime >= 0 ) ? deltaTime : undefined;
            }
            return undefined;
        }

        private getAverageMinutesSinceWin( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];

                // Return time in minutes, rounded down
                return Math.floor( summaryData.avgWinTime / ( 60 ) );
            }
            return undefined;
        }

        private getAverageWinAmount( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];
                return summaryData.avgWinAmount;
            }
            return undefined;
        }

        private getWinsInDateRange( request: WinHistoryDateRangeRequest ): number {
            let key: string = String( request.gamePayId ) + ":" + String( request.period );
            if ( ( this._winSummaryData !== undefined ) && ( this._winSummaryData[key] !== undefined ) ) {
                const summaryData: IWinSummaryData = this._winSummaryData[key];
                return summaryData.winCount;
            }
            return undefined;
        }
    }

    Zen.DataManager.registerProvider( new WinHistoryProvider() );
}