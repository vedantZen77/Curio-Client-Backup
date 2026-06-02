module Zen.Slots {

    /**
     * A collection of utility methods for free games.
     */
    export class FreeGamesUtilities {

        private static readonly FREE_GAMES_LINE_COUNT_OVERRIDE: string = "freeGamesLineCountOverride";

        /**
         * Activates an offer with the provided identifier.
         * @param offerId The identifier of the offer to be activated.
         * @param clearWinAmount Indicates if the win amount should be cleared.
         */
        public static activateOfferById( offerId: string, doIncrement: boolean, clearWinAmount: boolean ): void {
            Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, offerId );
            let offer = FreeGamesUtilities.getCurrentOffer();
            if ( offer === undefined ) {
                offer = FreeGamesUtilities.getNextOffer();
                if ( offer === undefined ) {
                    throw new Error( "There are no offers to activate!" );
                }
            }
            zenDiagnostics.debug( "[FG] Activating game by id: " + ( offerId === undefined ? offer.id : offerId ) );
            FreeGamesUtilities.activateOffer( offer, doIncrement, clearWinAmount );
        }

        /**
         * Activates the provided offer.
         * @param offer The offer to be activated.
         * @param doIncrement Indicates if the free games counter should be pre-incremented.
         * @param clearWinAmount Indicates if the win amount should be cleared.
         */
        public static activateOffer( offer: IFreeGameInfo, doIncrement: boolean, clearWinAmount: boolean ): void {
            if ( offer === undefined ) {
                throw new Error( "Unabled to activate an undefined offer!" );
            }

            if ( FreeGamesUtilities.offerIsExpiredOrDiscarded( offer ) ) {
                zenDiagnostics.debug( "[FG] Cannot activate expired/discarded offer: " + offer.id );
            } else {
                zenDiagnostics.debug( "[FG] Activating game: " + offer.id );
                Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, offer.id );
                Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.SET_CURRENT_GAME, offer.id );
            }

            FreeGamesUtilities.updateConsoleForFreeGames( offer, doIncrement );

            if ( clearWinAmount ) {
                FreeGamesUtilities.clearWinAmount();
            }
        }

        /**
         * Deactivates the current offer.
         */
        public static deactivateCurrentOffer(): void {
            let currentOffer = FreeGamesUtilities.getCurrentOffer();
            let offerId: string;
            if ( currentOffer !== undefined ) {
                offerId = currentOffer.id;
            } else {
                offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            }

            Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, undefined );
            Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.SET_CURRENT_GAME, undefined );
            if ( FreeGamesUtilities.offerExists( offerId ) ) {
                Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.REMOVE_OFFER, offerId );
            }
            FreeGamesUtilities.updateConsoleForRealGames();

            FreeGamesUtilities.clearWinAmount();
        }

        /**
         * Rejects a free games offer with the provided identifier.
         * NOTE: This stops autoplay if it is currently active.
         * @param offerId The identifier of the offer to be rejected.
         */
        public static rejectOfferById( offerId: string ): void {
            zenDiagnostics.debug( "[FG] Discarding: " + offerId );

            // Set first, then send a rejection packet.
            Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, offerId );

            // Reject parcel.
            let parcel = new Zen.PacketRequestParcel( "RejectFreeGames", undefined );

            // If autoplay is active, stop it.
            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );
            if ( autoPlayActive ) {
                Message.postPriority( Zen.Slots.AutoPlayMessage.STOP );
            }

            // Required for "RejectFreeGames"
            parcel.callback = FreeGamesUtilities.rejectCallback;
            parcel.parameters = [offerId];

            if ( !Zen.ServerManager.sendRequestParcel( parcel ) ) {
                zenDiagnostics.warn( "Service not active when packet request was sent." );
            }

            // Deactivate free games.
            Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_REAL );
            Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, undefined );

            FreeGamesUtilities.clearWinAmount();
        }

        /**
         * Indicates if the provided offer is expired or has been discarded.
         * @param offer The offer to be checked.
         */
        public static offerIsExpiredOrDiscarded( offer: IFreeGameInfo ): boolean {
            return offer.isExpired || offer.isDiscarded;
        }

        /**
         * Indicates if the provided offer has winnings.
         * @param offer The offer to be checked.
         */
        public static offerHasWinnings( offer: IFreeGameInfo ): boolean {
            if ( Utilities.exists( offer.sumWinnings ) && offer.sumWinnings > 0 ) {
                return true;
            }
            if ( Utilities.exists( offer.progSumWinnings ) && offer.progSumWinnings > 0 ) {
                return true;
            }
            return false;
        }

        /**
         * Sends a message to update the console using the provided offer.
         * Also sends a message to change the console to free games mode.
         * @param offer The offer to be used.
         */
        public static updateConsoleForFreeGames( offer: IFreeGameInfo, doIncrement: boolean ): void {
            let amount = offer.gamesPlayed + ( doIncrement ? 1 : 0 );
            Zen.Message.postPriority( "SET_CONSOLE_FREE_GAMES_COUNT_TEXT", { text: amount + "/" + offer.gamesAwarded } );
            Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_FREEGAMES );

            Zen.Message.postPriority( Zen.ViewportMessage.RECALCULATE );
        }

        /**
         * Sends a message to update the console using no free games information.
         * Also sends a message to change the console to real games mode.
         */
        public static updateConsoleForRealGames( isPriority: boolean = false ): void {
            const isPracticeMode: boolean = Zen.DataManager.getValue( Zen.Slots.ClientData.IS_PRACTICE_MODE );
            const resetConsoleMessageCode: string = ( isPracticeMode ?
                Zen.Console.ConsoleStateMessage.CONSOLE_MODE_DEMO :
                Zen.Console.ConsoleStateMessage.CONSOLE_MODE_REAL );

            if ( isPriority ) {
                // Zen.Message.postPriority( "SET_CONSOLE_FREE_GAMES_COUNT_TEXT", { text: "??/??" } );
                Zen.Message.postPriority( resetConsoleMessageCode );
            } else {
                // Zen.Message.post( "SET_CONSOLE_FREE_GAMES_COUNT_TEXT", { text: "??/??" } );
                Zen.Message.post( resetConsoleMessageCode );
            }

            Zen.Message.postPriority( Zen.ViewportMessage.RECALCULATE );
        }

        /**
         * Indicates if there is another offer.
         */
        public static hasNextOffer(): boolean {
            return FreeGamesUtilities.getNextOffer() !== undefined;
        }

        /**
         * Returns the next free games offer.
         */
        public static getNextOffer(): IFreeGameInfo {
            let offerList = Zen.DataManager.getValue<IFreeGameInfo[]>( Zen.Slots.FreeGamesData.OFFER_LIST );
            let currentOffer = FreeGamesUtilities.getCurrentOffer();
            if ( offerList !== undefined && offerList.length > 0 ) {
                if ( currentOffer === undefined ) {
                    return offerList[0];
                } else {
                    for ( let offer of offerList ) {
                        if ( offer.id === currentOffer.id ) {
                            continue;
                        }
                        return offer;
                    }
                }
            }

            return undefined;
        }

        /**
         * Indicates if an offer with the provided identifier exists.
         * @param offerID The identifier to search for.
         */
        public static offerExists( offerID: string ): boolean {
            let offerList = Zen.DataManager.getValue<IFreeGameInfo[]>( Zen.Slots.FreeGamesData.OFFER_LIST );
            if ( offerList !== undefined && offerList.length > 0 ) {
                let matches = offerList.filter( ( x ) => x.id === offerID );
                if ( matches.length === 1 ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Retrieves an offer with the provided identifier.
         * @param offerID The identifier to search for.
         */
        public static getOfferById( offerID: string ): IFreeGameInfo {
            let offerList = Zen.DataManager.getValue<IFreeGameInfo[]>( Zen.Slots.FreeGamesData.OFFER_LIST );
            if ( offerList !== undefined && offerList.length > 0 ) {
                let matches = offerList.filter( ( x ) => x.id === offerID );
                if ( matches.length === 1 ) {
                    return matches[0];
                }
            }
            throw new Error( "No offer found with id: " + offerID );
        }

        /**
         * Gets the current free games offer. Returns undefined if no offer is currently selected.
         */
        public static getCurrentOffer(): IFreeGameInfo {
            return Zen.DataManager.getValue<IFreeGameInfo>( Zen.Slots.FreeGamesData.CURRENT_OFFER );
        }

        /**
         * Indicates if an offer has been accepted and is in progress.
         */
        public static hasActiveOffer(): boolean {
            return Zen.DataManager.getValue( Zen.Slots.BetData.OFFER_ID ) !== undefined;
        }

        /**
         * Function to remove the time information from the freegames expiry data  
         * @param dateTimeString The date time string in format "DD/MM/YYYY, HH:mm:ss"
         * @returns The date portion of the string in format "YYYY-MM-DD"
         */ 
        public static formatExpiryDate(dateTimeString: string): string {
            if (!dateTimeString) return "";
            // Split the string at the comma and take the first part (the date)
            let newDate = dateTimeString.split(",")[0];

            // Split the date into components
            const [day, month, year] = newDate.split("/");
            
            // Pad the month and day with leading zeros if needed
            const paddedMonth = month.length === 1 ? `0${month}` : month;
            const paddedDay = day.length === 1 ? `0${day}` : day;
            
            // Return in YYYY-MM-DD format
            return `${year}-${paddedMonth}-${paddedDay}`;
        }

        /**
         * Sends out a series of messages used by various UI elements, letting them know about the provided offer.
         * This is typically used to fill out information on a dialog such as the offer id or number of games.
         * @param offer The offer to send information out for.
         */
        public static sendFreeGamesReplaceInfo( offer: IFreeGameInfo ): void {
            let replacements: Zen.Dictionary<string> = {};
            let bet = offer.bet;
            let expired = FreeGamesUtilities.offerIsExpiredOrDiscarded( offer );
            if ( !offer.isCompleted && expired && bet === undefined ) {

                // Hide appropriate strings.
                Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_CASH" );
                Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_BONUS" );
                Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_PROGRESSIVE" );
                Zen.Message.postPriority( "HIDE_FREEGAMES_AMOUNT_CASH" );
                Zen.Message.postPriority( "HIDE_FREEGAMES_AMOUNT_BONUS" );
                Zen.Message.postPriority( "HIDE_FREEGAMES_COMPLETE_ID " );

                // Hide bet info
                Zen.Message.postPriority( "HIDE_FREEGAMES_BET_INFO" );

                // Some items still need to be updated
                replacements[FreeGamesReplaceCodes.NUMBER_OF_GAMES] = offer.gamesRemaining.toString();
                replacements[FreeGamesReplaceCodes.ID] = offer.id;
                replacements[FreeGamesReplaceCodes.SESSION_ID] = offer.id;

                if ( offer.endDate !== undefined ) {
                  Zen.Message.postPriority("SHOW_FREEGAMES_EXPIRY");

                  // this function will filter out the date of expiry
                  // Before - 04/11/2025, 11:26:00
                  // After - 2025-11-04
                  // As per new policy
                  this.formatExpiryDate(offer.endDate);
                  replacements[FreeGamesReplaceCodes.EXPIRY_TIME] =
                    offer.endDate;
                } else {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_EXPIRY" );
                }
            } else {

                // Make sure bet info is shown
                Zen.Message.postPriority( "SHOW_FREEGAMES_BET_INFO" );

                // Conditionally override line count based on game config
                let gameType = Zen.DataManager.getValue<string>( Zen.Slots.BetData.GAME_TYPE );
                switch ( gameType ) {
                    case "Lines": {
                        let fsLinesOverride = Zen.Engine.game.gameConfig.configSettings[FreeGamesUtilities.FREE_GAMES_LINE_COUNT_OVERRIDE];
                        if ( Utilities.exists( fsLinesOverride ) ) {
                            replacements[FreeGamesReplaceCodes.LINES] = String( fsLinesOverride );
                        } else {
                            replacements[FreeGamesReplaceCodes.LINES] = ( bet === undefined ) ? "" : bet.paylines.toString();
                        }

                        let linesLabelStr = ( bet === undefined || bet.paylines === 1 ) ? "${FreeGames_Lbl_Line}" : "${FreeGames_Lbl_Lines}";
                        replacements[FreeGamesReplaceCodes.LINES_LABEL] = linesLabelStr;
                        break;
                    }
                    case "Ways": {
                        let ways = Zen.DataManager.getValue<number>( Zen.Slots.BetData.WAYS_AMOUNT );
                        replacements[FreeGamesReplaceCodes.LINES] = ways.toString();

                        let linesLabelStr = "${FreeGames_Lbl_Ways}";
                        replacements[FreeGamesReplaceCodes.LINES_LABEL] = linesLabelStr;
                        break;
                    }
                }

                let coinLabelStr = ( bet === undefined || bet.numCoins === 1 ) ? "${FreeGames_Lbl_Coin}" : "${FreeGames_Lbl_Coins}";
                replacements[FreeGamesReplaceCodes.COINS_LABEL] = coinLabelStr;

                // Add in the rest of the replacements.
                if ( bet === undefined ) {
                    replacements[FreeGamesReplaceCodes.COINS] = "";
                    replacements[FreeGamesReplaceCodes.COIN_SIZE] = "";
                    replacements[FreeGamesReplaceCodes.BET_SIZE] = "";
                } else {
                    replacements[FreeGamesReplaceCodes.COINS] = bet.numCoins.toString();
                    replacements[FreeGamesReplaceCodes.COIN_SIZE] = bet.coinSize.toString();
                    replacements[FreeGamesReplaceCodes.BET_SIZE] = bet.betSize.toString();
                }
                replacements[FreeGamesReplaceCodes.NUMBER_OF_GAMES] = offer.gamesRemaining.toString();
                replacements[FreeGamesReplaceCodes.ID] = offer.id;
                replacements[FreeGamesReplaceCodes.SESSION_ID] = offer.id;

                if ( offer.endDate !== undefined ) {
                  Zen.Message.postPriority("SHOW_FREEGAMES_EXPIRY");

                  // this function will filter out the date of expiry
                  // Before - 04/11/2025, 11:26:00
                  // After - 2025-11-04
                  // As per new policy
                  this.formatExpiryDate(offer.endDate);
                  replacements[FreeGamesReplaceCodes.EXPIRY_TIME] =
                    FreeGamesUtilities.formatExpiryDate(offer.endDate);
                } else {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_EXPIRY" );
                }

                // Send appropriate message regarding game count singular/plural
                if ( offer.gamesRemaining === 1 ) {
                    Zen.Message.postPriority( "UPDATE_FREEGAMES_COUNT_SINGULAR" );
                } else if ( offer.gamesRemaining === 0 ) {
                    Zen.Message.postPriority( "UPDATE_FREEGAMES_COUNT_ZERO" );
                } else {
                    Zen.Message.postPriority( "UPDATE_FREEGAMES_COUNT_PLURAL" );
                }

                // If undefined or if the offer is expired, hide both
                if ( !Utilities.exists( offer.creditType ) ) {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_CASH" );
                    Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_BONUS" );
                    Zen.Message.postPriority( "SHOW_FREEGAMES_COMPLETE_ID" );
                } else {

                    // NOTE: These types are technically defined in the ASF adapter, but they should not be exposed from there.
                    // For now, just use these values and if they change down the road this can be updated.
                    switch ( offer.creditType.toLowerCase() ) {
                        case "credits":
                            Zen.Message.postPriority( "SHOW_FREEGAMES_BALANCE_CASH" );
                            Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_BONUS" );
                            Zen.Message.postPriority( "HIDE_FREEGAMES_COMPLETE_ID" );
                            break;
                        case "bonus":
                            Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_CASH" );
                            Zen.Message.postPriority( "SHOW_FREEGAMES_BALANCE_BONUS" );
                            Zen.Message.postPriority( "HIDE_FREEGAMES_COMPLETE_ID" );
                            break;
                        default:
                            Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_CASH" );
                            Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_BONUS" );
                            Zen.Message.postPriority( "SHOW_FREEGAMES_COMPLETE_ID " );
                    }
                }

                // Determine the division of winnings into the appropriate pools
                let cashWinnings = 0;
                let bonusWinnings = 0;
                let otherWinnings = 0;
                if ( Utilities.exists( offer.sumWinnings ) ) {
                    if ( Utilities.exists( offer.creditType ) ) {

                        // NOTE: These types are technically defined in the ASF adapter, but they should not be exposed from there.
                        // For now, just use these values and if they change down the road this can be updated.
                        switch ( offer.creditType.toLowerCase() ) {
                            case "credits":
                                cashWinnings = offer.sumWinnings;
                                break;
                            case "bonus":
                                bonusWinnings = offer.sumWinnings;
                                break;
                            default:
                                // Fallback so that the dialog's large win amount shows a value if one was provided
                                otherWinnings = offer.sumWinnings;
                                break;
                        }
                    } else {

                        // Fallback so that the dialog's large win amount shows a value if one was provided
                        otherWinnings = offer.sumWinnings;
                    }
                }

                // Progressive winnings during Free Games are always paid to the cash balance and excluded from sumWinnings
                if ( Utilities.exists( offer.progSumWinnings ) ) {

                    // In a refresh scenario prevent the cash balance deposite message from showing
                    if ( otherWinnings > 0 ) {
                        otherWinnings += offer.progSumWinnings;
                    } else {
                        cashWinnings += offer.progSumWinnings;
                    }
                }

                // Display the cash balance line if there is any amount going into that balance
                if ( cashWinnings > 0 ) {
                    Zen.Message.postPriority( "SHOW_FREEGAMES_AMOUNT_CASH" );
                    replacements[FreeGamesReplaceCodes.CASH_WINNINGS] = Zen.CurrencyManager.formatCurrency( cashWinnings );
                } else {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_AMOUNT_CASH" );
                }

                // Display the bonus balance line if there is any amount going into that balance
                if ( bonusWinnings > 0 ) {
                    Zen.Message.postPriority( "SHOW_FREEGAMES_AMOUNT_BONUS" );
                    replacements[FreeGamesReplaceCodes.BONUS_WINNINGS] = Zen.CurrencyManager.formatCurrency( bonusWinnings );
                } else {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_AMOUNT_BONUS" );
                }

                // Show or hide the progressive balance notice depending on if the game has any progressives
                let hasProgressive = Zen.DataManager.getValue<boolean>( Zen.Slots.ProgressiveData.HAS_PROGRESSIVE );
                if ( hasProgressive ) {
                    Zen.Message.postPriority( "SHOW_FREEGAMES_BALANCE_PROGRESSIVE" );
                } else {
                    Zen.Message.postPriority( "HIDE_FREEGAMES_BALANCE_PROGRESSIVE" );
                }

                // Win amount
                Zen.Message.postPriority( "UPDATE_FREEGAMES_PANEL_WIN_AMOUNT", cashWinnings + bonusWinnings + otherWinnings );
            }

            // Fire off the replacement message.
            Zen.Message.postPriority( "UPDATE_FREEGAMES_PANEL", replacements );
        }

        /**
         * Clears the win text.
         */
        public static clearWinAmount(): void {
            Zen.Message.postPriority( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: 0 } );

            // Also post a message for anything that needs to know explicitly when the win amount is cleared by free games.
            Zen.Message.postPriority( "FREEGAMES_WIN_AMOUNT_CLEARED" );
        }

        private static rejectCallback( parcel: Zen.PacketRequestParcel ): void {

            // NOTE: Send message to clear the entry in the offers array as well as the current offer.
            // This callback is required for the rejection parcel call.
            zenDiagnostics.debug( "[FG] Free games rejection parcel callback obj:", parcel );

            // If the offer got set to current again, deactivate once more. This can happen because the rejection packet
            // contains offer information which can be read in.
            let offer = FreeGamesUtilities.getCurrentOffer();
            if ( Utilities.exists( offer ) &&
                ( offer.isCompleted || FreeGamesUtilities.offerIsExpiredOrDiscarded( offer ) ) ) {

                // Make sure current offer is removed.
                FreeGamesUtilities.deactivateCurrentOffer();
            }
        }
    }
}