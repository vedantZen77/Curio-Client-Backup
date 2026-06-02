module Zen.CasinoSystemAdapter {
    export abstract class BasePacketTranslator {
        protected _parcelCache: Dictionary<PacketRequestParcel> = {};
        protected _requestCount: number = 0;
        protected _model: TitanDataModel;

        private _additionalAcceptedResponseVerbs: Dictionary<string[]>;

        public constructor( model: TitanDataModel ) {
            this._model = model;
        }

        public destroy(): void {
            this._parcelCache = undefined;
            this._model = undefined;
        }

        public abstract sendRequest( parcel: PacketRequestParcel ): boolean;

        protected prepareRequest( parcel: PacketRequestParcel ): boolean {
            if ( parcel && parcel.requestData ) {

                // If we already have this request pending, don't send another.
                if ( this._parcelCache[parcel.requestType] !== undefined ) {
                    return false;
                }

                parcel.requestData.mid = this.getClientOption<string>( CasinoAdapterOptions.MODULE_ID );
                parcel.requestData.cid = this.getClientOption<string>( CasinoAdapterOptions.CLIENT_ID );
                parcel.requestData.callbackObj = this;

                this._parcelCache[parcel.requestType] = parcel;

                this._requestCount++;

                return true;
            }
            return false;
        }

        public onServiceConfigLoaded( asset: Zen.Asset ): void {
            this._additionalAcceptedResponseVerbs = asset?.assetData?.additionalAcceptedResponseVerbs;
        }

        protected processReceivedResponse( verb: string, packetObj: any ): void {
            let parcel: PacketRequestParcel;

            // If we had this exact verb as a requested verb in the cache, assume it to be the associated request verb.
            if ( this._parcelCache[verb] !== undefined ) {
                parcel = this._parcelCache[verb];
                delete this._parcelCache[verb];

                // If not, the service may have been configured such that another verb will accept this verb as the response.
            }
            else if ( Utilities.exists( this._additionalAcceptedResponseVerbs ) ) {
                for ( const cachedVerb of Object.keys( this._parcelCache ) ) {

                    // If one of the verbs in the cache had additional response verbs configured, check if this verb is one of them.
                    // If so, treat it as the response to that mapped request parcel.
                    if ( ArrayUtilities.contains( this._additionalAcceptedResponseVerbs[cachedVerb], verb ) ) {
                        parcel = this._parcelCache[cachedVerb];
                        delete this._parcelCache[cachedVerb];
                        break;
                    }
                }
            }

            if ( parcel === undefined ) {
                throw new Error( "TitanClient.packetResponseCallbackGeneral: Unrequested packet response received : " + verb );
            }

            parcel.responseData = packetObj;

            ServerManager.processResponse( parcel );

            if ( parcel.callback ) {
                parcel.callback( parcel );
            } else {
                Message.post( ServerMessage.RECEIVED_RESPONSE, parcel );
            }
        }

        /**
         * Get a configuration key from the client
         * @param key The key to retrieve
         */
        protected getClientOption<T>( key: string ): T {
            return this._model.getClientOption( key );
        }
    }
}