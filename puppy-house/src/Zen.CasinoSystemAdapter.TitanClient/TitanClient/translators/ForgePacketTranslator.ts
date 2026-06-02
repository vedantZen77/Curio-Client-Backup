module Zen.CasinoSystemAdapter {
    export class ForgePacketTranslator extends BasePacketTranslator {

        private wagerMultiplier: number;

        private readonly verbMap: any = {
            refresh: "Refresh",
            play: "Play",
            spin: "Spin",
            freespin: "FreeSpin"
        };

        public sendRequest(parcel: PacketRequestParcel): boolean {
            if (parcel && parcel.requestData) {
                if (!this.prepareRequest(parcel)) {
                    return true;
                }

                let verb = parcel.requestType.toLowerCase();

                let requestVerb;
                switch (verb) {
                    case "spin":
                    case "freespin":
                        requestVerb = "play/" + verb;
                        break;
                    case "bonuspick":
                        requestVerb = "play/bonus/jackpotpick";
                        break;
                    case "freespinschoice":
                        requestVerb = "play/bonus/freespinschoice";
                        break;
                    default:
                        requestVerb = verb;
                        break;
                }

                const gameRequest: any = this.translateForgeRequest(verb, parcel.requestData);

                if (verb === "purchase") {
                    // console.log("[FORGE TRANSLATOR][FEATURE BUY] Outgoing request XML:", parcel.requestData.basePkt);
                    // console.log("[FORGE TRANSLATOR][FEATURE BUY] Outgoing request payload:", JSON.stringify(gameRequest, null, 2));
                }

                let requestPromise: Promise<IHttpGameResponse>;
                requestPromise = this._model.gameApi.gamecomms.sendHttpGameJsonPacket(requestVerb, gameRequest);
                requestPromise.then(this.packetResponseCallback.bind(this, parcel.requestType));

                return true;
            }

            return false;
        }

        private createContainer(objRoot: any, path: string): any {
            if (objRoot !== undefined) {
                let pathParts: string[] = path.split(".");
                for (let part of pathParts) {
                    if (objRoot[part] === undefined) {
                        objRoot[part] = {};
                    }
                    objRoot = objRoot[part];
                }
            }
            return objRoot;
        }

        private moveToAttributes(obj: any, elementList: string[]): any {
            if (obj !== undefined) {
                if (obj.attributes === undefined) {
                    obj.attributes = {};
                }

                for (let element of elementList) {
                    const elementLC = element.toLowerCase();
                    const elementX = "x-" + element;

                    if (obj[element] !== undefined) {
                        obj.attributes[element] = String(obj[element]);
                        delete obj[element];
                    }
                    else if (obj[elementLC] !== undefined) {
                        obj.attributes[element] = String(obj[elementLC]);
                        delete obj[elementLC];
                    }
                    else if (obj[elementX] !== undefined) {
                        obj.attributes[element] = String(obj[elementX]);
                        delete obj[elementX];
                    }
                }

                return obj.attributes;
            }

            return undefined;
        }

        private renameContents(objRoot: any, source: string, target: string): void {
            if (objRoot !== undefined) {
                objRoot[target] = objRoot[source];
                delete objRoot[source];
            }
        }

        private enforceCase(obj: any, elementList: string[]): void {
            if (obj !== undefined) {
                for (let element of elementList) {
                    const elementLC = element.toLowerCase();

                    if (obj[elementLC] !== undefined) {
                        obj[element] = obj[elementLC];
                        delete obj[elementLC];
                    }
                }
            }
        }

        private translateForgeRequest(verb: string, requestData: any): any {
            let gameRequest: any = {};

            let xmlDOM = new DOMParser().parseFromString(requestData.basePkt, "text/xml");
            let requestXml = TitanUtility.xmlToJson(xmlDOM);

            switch (verb) {
                case "play":
                case "spin": {
                    let chipSize = parseInt(requestXml.Request.attributes.chipSize, 10);
                    let numChips = parseInt(requestXml.Request.attributes.numChips, 10);
                    let paylines = String(requestXml.Request.attributes.activePaylines).split(",").length;

                    gameRequest.wager = (chipSize * numChips * paylines) * this.wagerMultiplier;
                    break;
                }
                case "bonuspick":
                    gameRequest.itemPicked = parseInt(requestXml.Request.attributes.itemPicked, 10);
                    break;
                case "freespinschoice":
                    // Extract pickIndex from <Bonus><FreeSpinsChoice pickIndex="6" /></Bonus>
                    // console.log("[FORGE TRANSLATOR] ========================================");
                    // console.log("[FORGE TRANSLATOR] FreeSpinsChoice - Raw basePkt:", requestData.basePkt);
                    // console.log("[FORGE TRANSLATOR] FreeSpinsChoice - Parsed requestXml:", JSON.stringify(requestXml, null, 2));
                    
                    let pickIndex: number = undefined;
                    
                    // Try to extract from Bonus.FreeSpinsChoice structure
                    if (requestXml.Bonus && requestXml.Bonus.FreeSpinsChoice) {
                        if (requestXml.Bonus.FreeSpinsChoice.attributes && requestXml.Bonus.FreeSpinsChoice.attributes.pickIndex) {
                            pickIndex = parseInt(requestXml.Bonus.FreeSpinsChoice.attributes.pickIndex, 10);
                            // console.log("[FORGE TRANSLATOR] Extracted pickIndex from Bonus.FreeSpinsChoice.attributes:", pickIndex);
                        } else if (requestXml.Bonus.FreeSpinsChoice.pickIndex) {
                            pickIndex = parseInt(requestXml.Bonus.FreeSpinsChoice.pickIndex, 10);
                            // console.log("[FORGE TRANSLATOR] Extracted pickIndex from Bonus.FreeSpinsChoice:", pickIndex);
                        }
                    }
                    
                    // Fallback: try Request structure (in case XML format is different)
                    if (pickIndex === undefined && requestXml.Request && requestXml.Request.attributes) {
                        if (requestXml.Request.attributes.pickIndex) {
                            pickIndex = parseInt(requestXml.Request.attributes.pickIndex, 10);
                            // console.log("[FORGE TRANSLATOR] Extracted pickIndex from Request.attributes:", pickIndex);
                        } else if (requestXml.Request.attributes.itemPicked) {
                            pickIndex = parseInt(requestXml.Request.attributes.itemPicked, 10);
                            // console.log("[FORGE TRANSLATOR] Extracted pickIndex from Request.attributes.itemPicked:", pickIndex);
                        }
                    }
                    
                    if (pickIndex !== undefined && !isNaN(pickIndex)) {
                        // Use itemPicked to match bonus pick format, as server might expect this field name
                        gameRequest.itemPicked = pickIndex;
                        // Also include pickIndex in case server expects that
                        gameRequest.pickIndex = pickIndex;
                        // console.log("[FORGE TRANSLATOR] Set gameRequest.itemPicked and pickIndex to:", pickIndex);
                    } else {
                        // console.error("[FORGE TRANSLATOR] Could not extract pickIndex from requestXml!");
                    }
                    
                    // console.log("[FORGE TRANSLATOR] Final gameRequest:", JSON.stringify(gameRequest, null, 2));
                    // console.log("[FORGE TRANSLATOR] ========================================");
                    break;
            }

            return { gameRequest };
        }

        private commaString(objRoot: any, field: string): void {
            if ((objRoot !== undefined) && (objRoot[field] !== undefined)) {
                objRoot[field] = objRoot[field].join(",");
            }
        }

        private reparentAttributes(source: any, target: any, elementList: string[]): void {
            if ((source !== undefined) && (target !== undefined)) {
                for (let element of elementList) {
                    if (source[element] !== undefined) {
                        target[element] = source[element];
                        delete source[element];
                    }
                }
            }
        }

        private translateForgeAnvilResponse(verb: string, response: IHttpGameResponse): void {
            let context: any = response.context;
            let gameResponse: any = response.gameResponse;

            if (this.verbMap[verb] !== undefined) {
                verb = this.verbMap[verb];
            }

            this.enforceCase(gameResponse, ["Game", "Bet", "Slot"]);
            this.moveToAttributes(gameResponse.Game, ["state", "plugin", "engine", "logic", "script"]);

            let playerAttr = this.createContainer(gameResponse, "Player.attributes");
            playerAttr.balance = context.balances.cash; // TODO: Bonus cash?
            playerAttr.autoCashedIn = 0;
            playerAttr.loyalty = 0;
            playerAttr.userId = 1234; // TODO: Need!
            playerAttr.transNumber = context.game.gameTransactionId;
            playerAttr.type = Zen.GameServiceAdapter.ASFUserType.REAL; // TODO: Need!
            playerAttr.currencyId = Zen.GameServiceAdapter.ASFCurrencyType.US_DOLLAR; // TODO: Need!

            let betAttr = this.createContainer(gameResponse, "Bet.attributes");
            this.moveToAttributes(gameResponse.Bet, ["chipSize", "numChips", "wager", "multiplier"]);
            if (verb === "Refresh") {
                let betSettings = context.settings.bets.slot;

                betAttr.minChips = (betSettings.min / betSettings.increment);
                betAttr.maxChips = (betSettings.max / betSettings.increment);
                betAttr.chipSize = betSettings.increment / betAttr.multiplier;
                betAttr.numChips = (betAttr.wager / betAttr.chipSize) / betAttr.multiplier;
                betAttr.validChips = String(betAttr.chipSize);

                this.wagerMultiplier = betAttr.multiplier;

                let playerFacingBetsInEuro: number[] = [20, 40, 60, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000];
                betAttr.betList = this.getNewBetList(betSettings.min, betSettings.max, betSettings.increment, betSettings.default, playerFacingBetsInEuro);
            }

            this.renameContents(gameResponse, "financials", "Financial");
            this.moveToAttributes(gameResponse.Financial, ["wager", "win", "totalWager", "totalWin"]);

            this.moveToAttributes(gameResponse.Slot, ["stage", "index", "nextStage", "nextIndex"]);
            this.renameContents(gameResponse.Slot, "stages", "Stage");
            if (gameResponse.Slot?.Stage !== undefined) {
                for (let stage of gameResponse.Slot.Stage) {
                    let stageAttr = this.moveToAttributes(stage, ["name", "state", "multiplier", "pending", "awarded"]);

                    if (stage.financials !== undefined) {
                        stageAttr.wager = stage.financials.wager;
                        stageAttr.win = stage.financials.win;
                        stageAttr.totalWager = stage.financials.totalWager;
                        stageAttr.totalWin = stage.financials.totalWin;
                        delete stage.financials;
                    }
                    this.enforceCase(stage, ["Spins"]);

                    // Free Spins
                    if (stage.freeSpins !== undefined) {
                        this.renameContents(stage, "freeSpins", "FreeSpins");

                        let fsAttr = this.moveToAttributes(stage.FreeSpins, ["awarded", "forfeited", "played", "remaining", "totalAwarded", "totalForfeited"]);
                        if (fsAttr !== undefined) {
                            stageAttr.freeSpins = fsAttr.remaining;
                            stageAttr.freeSpinTotalAwarded = fsAttr.totalAwarded;
                        }
                    }

                    // Bonus Pick Game
                    if (stage.bonus !== undefined) {
                        if (stage.bonus.state == 0) {
                            // Not a real bonus; change name entirely so its not parsed
                            this.renameContents(stage, "bonus", "JackpotPick");
                        }
                        else {
                            this.renameContents(stage, "bonus", "Bonus");
                            this.reparentAttributes(stage.Bonus, stageAttr, ["name", "state"]);

                            this.renameContents(stage.Bonus, "session", "Session");
                            this.reparentAttributes(stage.Bonus, stage, ["Session"]);

                            let bonusAttr = this.moveToAttributes(stage.Bonus, []);
                            this.reparentAttributes(stage.Session, bonusAttr, ["numPositions", "lastPositionSelected", "jackpotId", "win"]);

                            let sessionAttr = this.moveToAttributes(stage.Session, []);
                            sessionAttr.name = stageAttr.name;
                            sessionAttr.state = stageAttr.state;

                            stage.Bonus.Positions = { Position: stage.Session.positions };
                            delete stage.Session.positions;

                            for (let position of stage.Bonus.Positions.Position) {
                                this.moveToAttributes(position, ["id", "value"]);
                            }
                        }
                    }

                    if (stage.Spins !== undefined) {
                        for (let spin of stage.Spins) {
                            this.moveToAttributes(spin, ["display", "width", "height", "type", "multiplier", "seed"]);
                            this.commaString(spin, "symbols");
                            this.commaString(spin, "collapses");
                            this.commaString(spin, "stickies");
                            this.commaString(spin, "overrides");
                            this.moveToAttributes(spin, ["symbols", "collapses", "stickies", "overrides"]);

                            this.enforceCase(spin, ["Wins"]);
                            if (spin.Wins !== undefined) {
                                for (let win of spin.Wins) {
                                    this.moveToAttributes(win, ["id", "type", "reason", "amount", "multiplier", "line", "lineDef", "ways"]);
                                    this.commaString(win, "indexes");
                                    this.moveToAttributes(win, ["indexes"]);
                                }

                                if (spin.Wins.length === 0) {
                                    delete spin.Wins;
                                }
                                else {
                                    spin.Win = spin.Wins;
                                    delete spin.Wins;
                                }
                            }
                        }

                        if (stage.Spins.length === 0) {
                            delete stage.Spins;
                        }
                        else {
                            stage.Spins = { Spin: stage.Spins };
                        }
                    }
                }
            }

            this.enforceCase(gameResponse.Slot, ["Tokens"]);

            // ?!?
            if (gameResponse.Tokens !== undefined) {
                if (gameResponse.Tokens["x-WildCount"] !== undefined) {
                    this.renameContents(gameResponse.Tokens, "x-WildCount", "WildCount");
                }
                this.moveToAttributes(gameResponse.Tokens, ["WildCount"]);
            }

            response.gameResponse = {
                Id: { attributes: { verb } },
                Response: gameResponse
            };

            if (verb.toLowerCase() === "purchase") {
                try {
                    // console.log("[FORGE TRANSLATOR][FEATURE BUY] Server response context:", JSON.stringify(context, null, 2));
                    // console.log("[FORGE TRANSLATOR][FEATURE BUY] Server response payload:", JSON.stringify(response.gameResponse, null, 2));
                } catch (error) {
                    // console.warn("[FORGE TRANSLATOR][FEATURE BUY] Failed to log purchase response:", error);
                }
            }
        }

        private packetResponseCallback(verb: string, response: IHttpGameResponse): void {

            if (this._requestCount <= 0) {
                zenDiagnostics.warn("TitanClient.packetResponseCallbackForge: Callback called with no pending requests");
            } else {
                this._requestCount--;
            }

            this.translateForgeAnvilResponse(verb, response);
            this.processReceivedResponse(verb, response.gameResponse);
        }

        //***********************************************************************************************************************

        private getNewBetList(min: number, max: number, increment: number, defaultBet: number, baseBets: number[]): number[] {
            let betList: number[] = [];

            //step 1 - insert min and max bets as these are defined by the operator, not us
            this.addMinMaxBets(min, max, increment, betList);

            //step 2 - generate all bets between min an max
            this.generateMiddleBets(min, max, increment, betList, baseBets);

            //step 3 - insert the default bet but also remove any other bets that are too close to it
            this.insertDefaultBet(increment, defaultBet, betList);

            //step 4 - smooth the spread of bets by detecting gaps that are too large
            this.smoothSpread(betList);

            return betList;
        }

        private addMinMaxBets(min: number, max: number, increment: number, betList: number[]): void {
            // Validate min is divisible by the increment
            if (min % increment === 0) {
                betList.push(min);
            }

            // Validate max is divisible by the increment
            if (max % increment === 0) {
                betList.push(max);
            }
        }

        private generateMiddleBets(min: number, max: number, increment: number, betList: number[], baseBets: number[]): void {
            var betSpread = this.getBetSpread(baseBets);

            // Loop through all betSpread indexes EXCEPT the First and Last because those are Min\Max bets defined by the operator
            for (let i = 1; i < betSpread.length - 1; i++) {
                let bet = Math.floor(max * betSpread[i]);

                // Ensure it is valid (No duplicates, >= minBet, divisible by increment)
                if (bet >= min && bet % increment === 0 && !ArrayUtilities.contains(betList, bet)) {
                    betList.push(bet);
                }
            }

            // Sort from low to high
            betList.sort((a, b) => a - b);
        }

        private getBetSpread(baseBets: number[]) {
            const maxBet = baseBets[baseBets.length - 1];
            var newSpread = [];

            for (let i = 0; i < baseBets.length; i++) {
                newSpread[i] = baseBets[i] / maxBet;
            }

            return newSpread;
        }

        private insertDefaultBet(increment: number, defaultBet: number, betList: number[]) {

            if (ArrayUtilities.contains(betList, defaultBet) || defaultBet % increment !== 0 || defaultBet < betList[0]) {
                return;
            }

            const range = Math.floor(defaultBet * 0.30);
            let indexDefaultLessThanBet = -1;

            for (let i = 1; i < betList.length - 1; i++) {
                if (defaultBet < betList[i]) {
                    indexDefaultLessThanBet = i;
                    break;
                }
            }

            if (indexDefaultLessThanBet === -1) {
                // console.log("Default Bet is Higher than the Max");
                return;
            }

            // Verify the first bet above the default is spaced far enough away
            if (betList[indexDefaultLessThanBet] <= defaultBet + range) {
                //const betToRemove = betList[indexDefaultLessThanBet];
                betList.splice(indexDefaultLessThanBet, 1);
            }

            // Verify the first bet below the default is spaced far enough away
            if (betList[indexDefaultLessThanBet - 1] >= defaultBet - range) {
                //const betToRemove = betList[indexDefaultLessThanBet - 1];
                betList.splice(indexDefaultLessThanBet - 1, 1);
            }

            //Insert the defaultBet
            betList.push(defaultBet);

            // Sort from low to high
            betList.sort((a, b) => a - b);
        }

        private smoothSpread(betList: number[]) {
            var additionalBets = [];

            for (let i = 0; i < betList.length - 1; i++) {

                // If the difference is 4x or more then fill the gap by a 'midpoint' like bet be between i and i+1
                if (betList[i + 1] >= betList[i] * 4) {
                    let scalarMidPoint = betList[i + 1] / betList[i];
                    let scalar = Math.ceil(scalarMidPoint / 2.0);
                    let newBet = betList[i] * scalar;

                    additionalBets.push(newBet);
                }
            }

            // Add the additional bets and ensure no duplicates
            for (const bet of additionalBets) {
                if (!ArrayUtilities.contains(betList, bet)) {
                    betList.push(bet);
                }
            }

            // Sort from low to high
            betList.sort((a, b) => a - b);
        }
    }
}