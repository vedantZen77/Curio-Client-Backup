/// <reference path="../../interface/IASFDataContainer.ts" />
/// <reference path="../../enums/ASFCollections.ts" />
/// <reference path="ASFVisibleArea.ts" />
/// <reference path="winSequences/ASFBaseWinSequenceCollection.ts" />
/// <reference path="winSequences/ASFStandardWinSequenceCollection.ts" />
/// <reference path="winSequences/ASFCondensedWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * The value object of a parsed ASF slot result.
     */
    export class ASFSlotResult implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.SLOT_RESULTS;

        /**
         * The amount won in CREDITS
         */
        public winAmount: number;

        /**
         * The win amount of the spin that triggered the feature. If not in special feature,
         * this should match the spin's win amount.
         */
        public triggeringWinAmount: number;

        /**
         * The total win amount during the feature
         */
        public totalWinAmount: number;

        /**
         * The ASF slot state
         */
        public slotState: ASFSlotState;

        /**
         * The current reel set
         */
        public reelSet: string;

        /**
         * (Optional) The next reel set
         */
        public nextReelSet?: string;

        /**
         * The reel positions. Traditionally this is the middle row, but may differ
         * due to bias definitions in the game XML
         */
        public reelPositions: number[];

        /**
         * The vis area after the last spin
         */
        public visArea: ASFVisibleArea;

        /**
         * The collection of wins in the last spin
         */
        public wins: ASFBaseWinSequenceCollection;

        /**
         * The collection of subsequent cascades
         */
        public reelSlide: ASFReelSlideCollection;

        /**
         * The collection of suspended (prior to free spins trigger) cascades
         */
        public suspendedReelSlide: ASFReelSlideCollection;

        /**
         * The number of free spins awarded
         */
        public freeSpinsAwarded: number;

        /**
         * The number of free spins remaining
         */
        public freeSpinsRemaining: number;

        /**
         * The freespin multiplier if any
         */
        public freeSpinMultiplier: number;

        /**
         * The number of rows, as provided by the vis area
         */
        public rowCount: number;

        /**
         * The number of columns, as provided by the vis area
         */
        public columnCount: number;

        /**
         * New ASF thing: vis area for bonus trigger when refreshed at the end of a bonus game.
         * Should apply only to cascade games.
         */
        public bonusTriggerVisArea: ASFVisibleArea;

        /**
         * Array of additional wins that do not qualify as win sequences. This collection is
         * specific to the "Slot" section of the packet
         */
        public extraWins?: ASFExtraWinCollection;

        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param response The packet response
         */
        public parse( config: ASFConfiguration, bet: ASFBet, playerInfo: ASFPlayerData, response: any ): void {

            if ( playerInfo !== undefined ) {
                this.totalWinAmount = playerInfo.totalWin;
            } else if ( response.Player && Utilities.exists( response.Player.attributes.totalWin ) ) {
                this.totalWinAmount = parseInt( response.Player.attributes.totalWin, 10 );
            }

            if ( response.Slot ) {
                let slotResponse: any = response.Slot;

                this.winAmount = parseInt( slotResponse.attributes.win, 10 );

                if ( slotResponse.attributes.triggeringWin !== undefined ) {
                    this.triggeringWinAmount = parseInt( slotResponse.attributes.triggeringWin, 10 );
                }

                if ( slotResponse.attributes.freeSpinMultiplier !== undefined ) {
                    this.freeSpinMultiplier = parseInt( slotResponse.attributes.freeSpinMultiplier, 10 );
                }

                this.reelSet = config.getReelSetName( slotResponse.attributes.reelSet );

                this.slotState = ( parseInt( slotResponse.attributes.state, 10 ) as ASFSlotState );

                if ( Utilities.exists( slotResponse.NextSpin ) ) {
                    if ( Utilities.exists( slotResponse.NextSpin.attributes.reelSet ) ) {
                        this.nextReelSet = config.getReelSetName( slotResponse.NextSpin.attributes.reelSet );
                    }
                }

                if ( this.nextReelSet === undefined ) {
                    this.nextReelSet = this.reelSet;
                }

                let inFreeSpins = ( ( this.slotState === ASFSlotState.STARTING_FREESPIN_MODE ) || ( this.slotState === ASFSlotState.FREESPIN_MODE ) );

                if ( config.isCascadingReels ) {
                    this.reelSlide = new ASFReelSlideCollection();
                    if ( slotResponse.ReelSlide ) {
                        this.reelSlide.parse( config, bet, slotResponse.ReelSlide );
                    }

                    let reelStep: ASFReelSlideStep;

                    reelStep = new ASFReelSlideStep();
                    reelStep.stepId = "Initial";
                    reelStep.visArea = new ASFVisibleArea();
                    reelStep.visArea.parse( config, slotResponse.VisArea );

                    this.rowCount = reelStep.visArea.rowCount;
                    this.columnCount = reelStep.visArea.columnCount;
                    this.reelPositions = reelStep.visArea.reelPositions;

                    let standardWins: ASFStandardWinSequenceCollection;
                    if ( slotResponse.Wins && slotResponse.Wins.Win ) {
                        standardWins = new ASFStandardWinSequenceCollection();
                        standardWins.parse( config, reelStep.visArea, bet, inFreeSpins, slotResponse.Wins );
                    }

                    if ( config.useCondensedWins && slotResponse.CondensedWins && slotResponse.CondensedWins.Win ) {
                        const condensedWins = new ASFCondensedWinSequenceCollection();
                        condensedWins.parse( config, reelStep.visArea, bet, inFreeSpins, slotResponse.CondensedWins );

                        condensedWins.fillFromStandardWins( standardWins );

                        reelStep.wins = condensedWins;
                    } else {
                        reelStep.wins = standardWins;
                    }

                    if ( reelStep.wins && reelStep.wins.isFeatureTrigger ) {
                        reelStep.isFeatureTrigger = true;
                        if ( reelStep.wins.freeSpinsAwarded !== undefined ) {
                            if ( reelStep.freeSpinsAwarded === undefined ) {
                                reelStep.freeSpinsAwarded = 0;
                            }
                            reelStep.freeSpinsAwarded += reelStep.wins.freeSpinsAwarded;
                        }
                    }

                    this.reelSlide.addStep( reelStep );

                    if ( slotResponse.ReelSlide && slotResponse.ReelSlide.ReelSlideStep ) {
                        if ( slotResponse.ReelSlide.ReelSlideStep.length === undefined ) {
                            slotResponse.ReelSlide.ReelSlideStep = [slotResponse.ReelSlide.ReelSlideStep];
                        }
                        for ( let stepData of slotResponse.ReelSlide.ReelSlideStep ) {
                            reelStep = new ASFReelSlideStep();
                            reelStep.parse( config, bet, inFreeSpins, stepData );
                            this.reelSlide.addStep( reelStep );
                        }
                    }

                    if ( slotResponse.SuspendedReelSlide ) {
                        this.suspendedReelSlide = new ASFReelSlideCollection();
                        this.suspendedReelSlide.parse( config, bet, slotResponse.SuspendedReelSlide );

                        if ( slotResponse.SuspendedReelSlide.ReelSlideStep ) {
                            if ( slotResponse.SuspendedReelSlide.ReelSlideStep.length === undefined ) {
                                slotResponse.SuspendedReelSlide.ReelSlideStep = [slotResponse.SuspendedReelSlide.ReelSlideStep];
                            }
                            for ( let stepData of slotResponse.SuspendedReelSlide.ReelSlideStep ) {
                                reelStep = new ASFReelSlideStep();
                                reelStep.parse( config, bet, inFreeSpins, stepData );
                                this.suspendedReelSlide.addStep( reelStep );
                            }
                        }
                    }
                } else {
                    this.visArea = new ASFVisibleArea();
                    this.visArea.parse( config, slotResponse.VisArea );

                    this.rowCount = this.visArea.rowCount;
                    this.columnCount = this.visArea.columnCount;
                    this.reelPositions = this.visArea.reelPositions;

                    let standardWins: ASFStandardWinSequenceCollection;
                    if ( slotResponse.Wins && slotResponse.Wins.Win ) {
                        standardWins = new ASFStandardWinSequenceCollection();
                        standardWins.parse( config, this.visArea, bet, inFreeSpins, slotResponse.Wins );
                    }

                    if ( config.useCondensedWins && slotResponse.CondensedWins && slotResponse.CondensedWins.Win ) {
                        let condensedWins = new ASFCondensedWinSequenceCollection();
                        condensedWins.parse( config, this.visArea, bet, inFreeSpins, slotResponse.CondensedWins );

                        condensedWins.fillFromStandardWins( standardWins );

                        this.wins = condensedWins;
                    } else {
                        this.wins = standardWins;
                    }
                }

                // If wins was created above, but there are no valid sequences (for example, if the packet contains wins,
                // but they were marked with sequenceType IGNORE), then clear out the whole object.
                if ( !Zen.Utilities.exists( this.wins?.sequences ) ) {
                    this.wins = undefined;
                }

                if ( slotResponse.BonusTriggeringVisArea && slotResponse.BonusTriggeringVisArea.VisArea ) {
                    this.bonusTriggerVisArea = new ASFVisibleArea();
                    this.bonusTriggerVisArea.parse( config, slotResponse.BonusTriggeringVisArea.VisArea );
                } else {
                    this.bonusTriggerVisArea = undefined;
                }

                if ( slotResponse.AwardedExtraWins ) {
                    this.extraWins = new ASFExtraWinCollection();
                    this.extraWins.parse( config, "Slot_AwardedExtraWins", bet, slotResponse.AwardedExtraWins );
                } else {
                    this.extraWins = undefined;
                }

                if ( this.slotState === ASFSlotState.NORMAL_SPINMODE ) {
                    this.freeSpinsAwarded = undefined;
                    this.freeSpinsRemaining = undefined;
                    this.freeSpinMultiplier = undefined;
                } else {
                    this.freeSpinsAwarded = 0;
                    if ( slotResponse.FreeSpinAwards && slotResponse.FreeSpinAwards.FreeSpinAward ) {
                        let awards = slotResponse.FreeSpinAwards;
                        if ( awards.FreeSpinAward.length === undefined ) {
                            awards.FreeSpinAward = [awards.FreeSpinAward];
                        }

                        for ( let award of awards.FreeSpinAward ) {
                            this.freeSpinsAwarded += parseInt( award.attributes.freeSpinNum, 10 );
                        }

                        if ( this.freeSpinMultiplier === undefined ) {
                            for ( const award of awards.FreeSpinAward ) {
                                if ( award.attributes.freeSpinMultiplier ) {
                                    const fsMultiplier = parseInt( award.attributes.freeSpinMultiplier, 10 );
                                    if ( fsMultiplier > 0 ) {
                                        this.freeSpinMultiplier = fsMultiplier;
                                    }
                                }
                            }
                        }
                    }

                    if ( ( this.slotState === ASFSlotState.FREESPIN_MODE_COMPLETE ) || !slotResponse.NextSpin ) {
                        this.freeSpinsRemaining = 0;
                    } else {
                        this.freeSpinsRemaining = Number( slotResponse.NextSpin.attributes.freeSpinsRemaining );
                    }
                }
            }
        }
    }
}