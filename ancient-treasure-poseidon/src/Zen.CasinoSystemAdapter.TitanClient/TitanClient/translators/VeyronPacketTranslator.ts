module Zen.CasinoSystemAdapter {
    export class VeyronPacketTranslator extends BasePacketTranslator {
        public sendRequest(parcel: PacketRequestParcel): boolean {
            if (parcel && parcel.requestData) {
                if (!this.prepareRequest(parcel)) {
                    return true;
                }

                let requestPromise: Promise<string>;
                requestPromise = this._model.gameApi.communication.sendPacketXml(parcel.requestData);
                requestPromise.then(this.packetResponseCallback.bind(this));
                // console.log( "VeyronPacketTranslator.sendRequest: Sent request of type ",parcel );
                return true;
            }

            return false;
        }

        private packetResponseCallback(packetObj: any): void {

            if (this._requestCount <= 0) {
                zenDiagnostics.warn("VeyronPacketTranslator.packetResponseCallbackVeyron: Callback called with no pending requests");
            } else {
                this._requestCount--;
            }

            if (typeof packetObj === "string") {
                let xmlDOM = new DOMParser().parseFromString(packetObj, "text/xml");
                packetObj = TitanUtility.xmlToJson(xmlDOM);
            }

            if (packetObj.Pkt !== undefined) {
                packetObj = packetObj.Pkt;
            }

            let verb = String(packetObj.Id.attributes.verb);
            if (verb === "Error") {
                let errorDetails = {
                    category: String(packetObj.Response.Error.attributes.servertext),
                    code: String(packetObj.Response.Error.attributes.servercode),
                    userMessage: String(packetObj.Response.Error.attributes.text),
                    xManError: packetObj.Response.Error,
                };
                Message.post(Zen.ClientServiceMessage.FATAL_ERROR, errorDetails);
            }
            else {

                if (Zen.Slots.BonusGameData.CURRENT_GAME === "BonusGame.Current") {
                    this.addSpinObjectForBonusGame(packetObj)
                }

                // console.log("VeyronPacketTranslator.packetResponseCallback: Received response of type ", packetObj);

                this.processReceivedResponse(verb, packetObj);
            }
        }
    }
}