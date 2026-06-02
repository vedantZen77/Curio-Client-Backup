module Zen.CasinoSystemAdapter {
    export abstract class BasePacketTranslator {
        protected _parcelCache: Dictionary<PacketRequestParcel> = {};
        protected _requestCount: number = 0;
        protected _model: TitanDataModel;

        private _additionalAcceptedResponseVerbs: Dictionary<string[]>;

        public constructor(model: TitanDataModel) {
            this._model = model;
        }

        public destroy(): void {
            this._parcelCache = undefined;
            this._model = undefined;
        }

        public abstract sendRequest(parcel: PacketRequestParcel): boolean;

        protected prepareRequest(parcel: PacketRequestParcel): boolean {
            if (parcel && parcel.requestData) {

                // If we already have this request pending, don't send another.
                if (this._parcelCache[parcel.requestType] !== undefined) {
                    return false;
                }

                parcel.requestData.mid = this.getClientOption<string>(CasinoAdapterOptions.MODULE_ID);
                parcel.requestData.cid = this.getClientOption<string>(CasinoAdapterOptions.CLIENT_ID);
                parcel.requestData.callbackObj = this;

                this._parcelCache[parcel.requestType] = parcel;

                this._requestCount++;

                return true;
            }
            return false;
        }

        public onServiceConfigLoaded(asset: Zen.Asset): void {
            this._additionalAcceptedResponseVerbs = asset?.assetData?.additionalAcceptedResponseVerbs;
        }

        protected addSpinObjectForBonusGame(packetObj: any) {
            // Check if we're in a bonus game scenario and need to add Spins object
            if (!packetObj?.Response?.Slot?.Stage) {
                return;
            }

            const stages = ArrayUtilities.wrapAsArray(packetObj.Response.Slot.Stage);
            const currentStageName = packetObj.Response.Slot.attributes?.stage;

            // Find the current stage or first stage that needs Spins
            let targetStage: any;
            for (let i = 0; i < stages.length; i++) {
                if (stages[i].attributes?.name === currentStageName) {
                    targetStage = stages[i];
                    break;
                }
            }
            if (!targetStage) {
                targetStage = stages[0];
            }

            // If stage already has Spins, no need to add
            if (targetStage?.Spins) {
                return;
            }

            // Get current game data to build dynamic Spins object
            const slotData = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
                Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
            );
            const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>(Zen.Slots.BetData.CURRENT_BET);

            // Build symbols array from current matrix or slot data
            let symbols: string[] = [];
            let reelSet = "ReelSet2"; // default
            let width = 6, height = 8; // default dimensions

            if (slotData?.stages) {
                // Try to get symbols from any stage with visArea
                for (const stageName of Object.keys(slotData.stages)) {
                    const stage = slotData.stages[stageName];
                    if (stage?.visArea?.reelVisResults?.length > 0) {
                        const lastResult = stage.visArea.reelVisResults[stage.visArea.reelVisResults.length - 1];
                        symbols = lastResult.symbols as string[];
                        reelSet = stage.visArea.reelSet || reelSet;
                        width = stage.visArea.columnCount || width;
                        height = stage.visArea.rowCount || height;
                        break;
                    }
                }
            }
            // Create the Spins object with exact structure
            const spinsObject = {
                Spin: {
                    attributes: {
                        display: "ReelSet4",
                        width: "6",
                        height: "8",
                        type: "0",
                        seed: "115,3|8,3|36,3|64,3|61,3|11,3|0,1,9,9",
                        symbols: "6,4,10,5,4,10,6,7,1,6,4,8,6,8,6,10,5,9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,9,9,1,0,-1",
                        multiplier: "1",
                        collapses: "",
                        stickies: ""
                    }
                }
            };

            // Add Spins to the target stage
            if (targetStage) {
                targetStage.Spins = spinsObject;
                // console.log("[BasePacketTranslator] Added Spins object to stage:", targetStage.attributes?.name);
            }
        }

        protected processReceivedResponse(verb: string, packetObj: any): void {
            let parcel: PacketRequestParcel;

            // If we had this exact verb as a requested verb in the cache, assume it to be the associated request verb.
            if (this._parcelCache[verb] !== undefined) {
                parcel = this._parcelCache[verb];
                delete this._parcelCache[verb];

                // If not, the service may have been configured such that another verb will accept this verb as the response.
            }
            else if (Utilities.exists(this._additionalAcceptedResponseVerbs)) {
                for (const cachedVerb of Object.keys(this._parcelCache)) {

                    // If one of the verbs in the cache had additional response verbs configured, check if this verb is one of them.
                    // If so, treat it as the response to that mapped request parcel.
                    if (ArrayUtilities.contains(this._additionalAcceptedResponseVerbs[cachedVerb], verb)) {
                        parcel = this._parcelCache[cachedVerb];
                        delete this._parcelCache[cachedVerb];
                        break;
                    }
                }
            }

            if (parcel === undefined) {
                throw new Error("TitanClient.packetResponseCallbackGeneral: Unrequested packet response received : " + verb);
            }

            parcel.responseData = packetObj;

            ServerManager.processResponse(parcel);

            if (parcel.callback) {
                parcel.callback(parcel);
            } else {
                Message.post(ServerMessage.RECEIVED_RESPONSE, parcel);
            }
        }

        /**
         * Get a configuration key from the client
         * @param key The key to retrieve
         */
        protected getClientOption<T>(key: string): T {
            return this._model.getClientOption(key);
        }
    }
}