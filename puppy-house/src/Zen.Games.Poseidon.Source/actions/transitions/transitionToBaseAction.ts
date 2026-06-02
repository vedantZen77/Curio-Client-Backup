/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {

    /**
     * Behavior that manages the FreeSpins-to-Base transition
     */
    export class TransitionToBaseAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _winAmount: number;

        /**
         * Creates a new instance of this action
         * @param winAmount The amount won this round
         * @param initialDelay (Optional) the initial delay of the transition. Only applies if assets are loaded.
         */
        public constructor( winAmount: number ) {
            super();

            this._actions = new Zen.ActionQueue( "TransitionToBase" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._winAmount = winAmount;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            if ( Zen.Utilities.exists( this._actions ) ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const gameState = Zen.DataManager.getValue<GameStates>( Zen.Slots.GameServiceData.GAME_STATE );
            const isRefresh = (
                Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH ) &&
                gameState !== GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME
            );
            // Check if Max Win Cap was hit - if so, show actual spins played instead of total awarded
            const maxWinCapHit = this.getTokenValue("FreeSpinMaxWinHit");
            const isMaxWinCapReached = maxWinCapHit === 1 || maxWinCapHit === "1" || maxWinCapHit === true;
            
            let freeSpinsForSummary: number | undefined;
            
            if (isMaxWinCapReached) {
                // Max Win Cap was hit - use actual spins played instead of total awarded
                freeSpinsForSummary = this.getFreeSpinsPlayed();
            }
            
            // Fall back to total awarded if max win cap wasn't hit or played value not available
            if (freeSpinsForSummary === undefined) {
                freeSpinsForSummary = this.getFreeSpinsMetric( "freeSpinsAwarded" );
            }
            
            if ( freeSpinsForSummary !== undefined ) {
                this._actions.add( new Zen.MessagePostAction( FreeSpin.Operations.DO_SET_SPINS_AWARDED, { text: String( freeSpinsForSummary ) }, true ) );
                // Also post a summary-friendly text string for the Free Spins summary modal (e.g. "12").
                this._actions.add( new Zen.MessagePostAction( FreeSpin.Operations.DO_SET_SPINS_SUMMARY_TEXT, { text: `${String( freeSpinsForSummary )}` }, true ) );
            }

            // Tell casino adapter that the feature is done
            switch ( gameState ) {
                case GameStates.BONUS_COMPLETE_FREE_SPINS:
                case GameStates.BONUS_COMPLETE_BASE_GAME:
                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );
                    break;
            }

            // Disable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, false ) );

            // Start with a delay, if one was given.
            if ( !isRefresh ) {
                this._actions.add( new ApplyGameTimingAction( "transitionToBaseDelay" ) );
            }

            // Clear win cycle when transitioning to base game.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, "Transition" ) );

            // Update the jackpot level.
            this._actions.add( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Summary screen - show summary for both win > 0 and win = 0
            // When win is 0, PlaySummaryAction will post DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN
            // which will hide FSMessageNum_BG and show "Freespins Ended" text
            this._actions.add( new PlaySummaryAction( this._winAmount, GameFeature.FREE_SPINS, !isRefresh ) );

            // After summary is dismissed and outro completes (or immediately if win is 0), transition back to base game
            // Reset the multiplier.
            this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, 1 ) );

            // Update the balance
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE, undefined, true ) );

            // Transition back to base - this happens AFTER the summary is dismissed (or immediately if win is 0)
            this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );
            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_TRANSITION_TO_BASE ) );

            // The transition back to base has completed.
            this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_TRANSITION_TO_BASE_COMPLETED ) );

            // Tell casino adapter that the feature is done
            switch ( gameState ) {
                case GameStates.FREE_SPINS_COMPLETE:
                case GameStates.SUPER_FREE_SPINS_COMPLETE:
                case GameStates.MAX_FREE_SPINS_COMPLETE:
                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.FREE_SPINS, true ) );
                    break;
            }

            // Update background music layers based on game state.
            // parcel.context is used in the music layer conditions to indicate that this music layer trigger is ignoring the free spins
            // game state, meaning we should swap back to base game music despite the game state still being for free spins complete.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, { context: { ignoreFreeSpinsState: true } }, true ) );

            // Performs all common updates to the console and free games when transitioning to base
            this._actions.add( new Zen.Slots.CompleteTransitionFromFeatureAction(
                false,
                undefined,
                !isRefresh
            ) );

            // Enable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );

            // Have to callback to complete in order to detect when the internal queue ends
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            
            // Force enable console controls to ensure buttons are interactive
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS ) );

            this._actions.execute();
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }

        private getFreeSpinsMetric( metric: "freeSpinsAwarded" | "freeSpinsRemaining" ): number | undefined {
            let value: number | undefined;

            switch ( metric ) {
                case "freeSpinsAwarded":
                    value = this.toNumber( Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_AWARDED, "FreeSpins" ) );
                    break;
                case "freeSpinsRemaining":
                    value = this.toNumber( Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_REMAINING, "FreeSpins" ) );
                    break;
            }

            if ( value === undefined ) {
                value = this.extractMetricFromSpinResult( metric );
            }

            return value;
        }

        private extractMetricFromSpinResult( metric: "freeSpinsAwarded" | "freeSpinsRemaining" ): number | undefined {
            const spinResult: any = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            if ( !Zen.Utilities.exists( spinResult ) ) {
                return undefined;
            }

            const directValue = this.toNumber( spinResult[metric] );
            if ( directValue !== undefined ) {
                return directValue;
            }

            const stages = spinResult.stages;
            if ( !Zen.Utilities.exists( stages ) ) {
                return undefined;
            }

            const stageCandidates: Array<string | undefined> = [
                spinResult.currentStage,
                spinResult.nextStage,
                "SuperFreeSpins",
                "MaxFreeSpins",
                "FreeSpins"
            ];

            for ( const stageName of stageCandidates ) {
                if ( !Zen.Utilities.exists( stageName ) ) {
                    continue;
                }

                const stage = stages[stageName];
                if ( Zen.Utilities.exists( stage ) ) {
                    const stageValue = this.toNumber( stage[metric] );
                    if ( stageValue !== undefined ) {
                        return stageValue;
                    }
                }
            }

            return undefined;
        }

        private toNumber( value: any ): number | undefined {
            if ( !Zen.Utilities.exists( value ) ) {
                return undefined;
            }

            const numericValue = Number( value );
            return ( isNaN( numericValue ) ? undefined : numericValue );
        }

        /**
         * Gets the token value from the token collection.
         * @param tokenId The token ID to retrieve.
         * @returns The token value, or undefined if not found.
         */
        private getTokenValue(tokenId: string): any {
            try {
                const rawValue = Zen.DataManager.getValue<any>(
                    Zen.Slots.GameServiceData.TOKEN,
                    tokenId
                );
                
                if (Zen.Utilities.exists(rawValue)) {
                    // Handle both string and object token values
                    if (typeof rawValue === "string" || typeof rawValue === "number" || typeof rawValue === "boolean") {
                        return rawValue;
                    }
                    // If it's an object, try to get the value property
                    return rawValue?.value ?? rawValue;
                }
                
                return undefined;
            } catch (error) {
                return undefined;
            }
        }

        /**
         * Gets the actual number of free spins played from the stage data.
         * This is used when Max Win Cap is hit and we need to show played spins instead of total awarded.
         * @returns The number of spins played, or undefined if not available.
         */
        private getFreeSpinsPlayed(): number | undefined {
            // Try to get spin result from DataManager first
            let spinResult: any = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            let stages: any = undefined;
            
            if ( Zen.Utilities.exists( spinResult ) ) {
                stages = spinResult.stages;
            }
            
            // Fallback: try to get from AnvilClient directly
            if ( !Zen.Utilities.exists( stages ) ) {
                try {
                    const slotData = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
                        Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
                    );
                    if ( Zen.Utilities.exists( slotData ) && Zen.Utilities.exists( slotData.stages ) ) {
                        stages = slotData.stages;
                        spinResult = slotData;
                    }
                } catch (error) {
                    // Ignore error, continue with undefined stages
                }
            }
            
            if ( !Zen.Utilities.exists( stages ) ) {
                return undefined;
            }

            // Check stages in order of priority: currentStage, nextStage, then common free spins stages
            const currentStage = spinResult?.currentStage;
            const nextStage = spinResult?.nextStage;
            const stageCandidates: Array<string | undefined> = [
                currentStage,
                nextStage,
                "MaxFreeSpins",
                "SuperFreeSpins",
                "FreeSpins"
            ];

            for ( const stageName of stageCandidates ) {
                if ( !Zen.Utilities.exists( stageName ) ) {
                    continue;
                }

                const stage = stages[stageName];
                if ( Zen.Utilities.exists( stage ) ) {
                    let playedValue: number | undefined;
                    
                    // First, try accessing from rawStageResponse (for AnvilSlotStage)
                    // The "played" attribute is in FreeSpins.attributes.played in the raw XML
                    if (Zen.Utilities.exists(stage.rawStageResponse)) {
                        const rawStage = stage.rawStageResponse;
                        
                        // Check FreeSpins.attributes.played (original XML structure)
                        // This is the most reliable source as it comes directly from the server XML
                        if (Zen.Utilities.exists(rawStage.FreeSpins)) {
                            if (Zen.Utilities.exists(rawStage.FreeSpins.attributes) &&
                                Zen.Utilities.exists(rawStage.FreeSpins.attributes.played)) {
                                playedValue = this.toNumber(rawStage.FreeSpins.attributes.played);
                            }
                        }
                        
                        // Also check if it was moved to stage attributes (after ForgePacketTranslator processing)
                        if (playedValue === undefined && 
                            Zen.Utilities.exists(rawStage.attributes)) {
                            // Check for freeSpinsPlayed attribute
                            if (Zen.Utilities.exists(rawStage.attributes.freeSpinsPlayed)) {
                                playedValue = this.toNumber(rawStage.attributes.freeSpinsPlayed);
                            }
                            // Also check for played attribute directly
                            if (playedValue === undefined && Zen.Utilities.exists(rawStage.attributes.played)) {
                                playedValue = this.toNumber(rawStage.attributes.played);
                            }
                        }
                    }
                    
                    // If still not found, try direct property access (in case it was parsed)
                    if (playedValue === undefined && Zen.Utilities.exists(stage.freeSpinsPlayed)) {
                        playedValue = this.toNumber(stage.freeSpinsPlayed);
                    }
                    
                    if (playedValue !== undefined && playedValue >= 0) {
                        return playedValue;
                    }
                }
            }

            return undefined;
        }
    }
}