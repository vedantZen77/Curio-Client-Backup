module Game {

    /**
     * TriggerPossibilityProxyBehavior uses its configuration and the counts from a Zen.Slots.SymbolMatrix.SymbolCounterBehavior
     * to determine if a trigger could hit/already hit OR if it is no longer possible. This is based off what is visibly landed.
     * Main use of this is to play scatter land versus regular reel land sound. This behavior acts like a Zen.MessageProxyBehavior,
     * but is specialized to handle trigger case logic
     */
    export class TriggerPossibilityProxyBehavior extends Zen.TriggerOnMessageBehavior {

        private _currentLandedCount: number = 0;
        private _castedConfig: TriggerPossibilityProxyBehaviorConfig;
        private _reelLandingTracker: boolean[];
        private _matrix: Zen.Slots.ISymbolMatrix;

        /**
         * Creates a new instance of TriggerPossibilityProxyBehavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TriggerPossibilityProxyBehaviorConfig ) {
            super( config );
            this._castedConfig = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            this.subscribeAll( this._castedConfig.onSymbolCounterBehaviorMessages, this.onSymbolCounterMessage.bind( this ) );
            super.initialize( owner, components, behaviors, other );

            this._matrix = Zen.Slots.SymbolMatrix.getInstance( this._castedConfig.symbolMatrixName );
            this._matrix.addOperationListener( Zen.Slots.SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.onUpdateReelTargets.bind( this ) );

            // Register rest of the messaging
            this.subscribeAll( this._castedConfig.resetMessages, this.onResetMessage.bind( this ) );
            this.subscribe( this._castedConfig.reelLandMessage, this.onReelLand.bind( this ) );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._castedConfig = undefined;
            this._matrix.removeOperationListener( Zen.Slots.SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.onUpdateReelTargets.bind( this ) );
            this._matrix = undefined;
            this._reelLandingTracker = undefined;
            super.destroy();
        }

        /**
         * Triggers the behavior of this component. Will output success messages if anticipation is trigger or can trigger, failure messages if not
         * @param userData (NOT USED) The user data which can be passed along with the trigger event.
         */
        public trigger( userData?: any ): void {
            // Test if game state matches
            if ( Zen.Utilities.exists( this._castedConfig.gameStates ) ) {
                const currentGameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                if ( this._castedConfig.gameStates.indexOf( currentGameState ) < 0 ) {
                    return;
                }
            }

            // Find out if anticipation trigger can still happen or has happened.
            // if currentMinNeeded <= 0 at the end then it is still possible
            let currentMinNeeded = this._castedConfig.minMatchCount - this._currentLandedCount;
            let canOrHasTriggeredAnticipation: boolean = currentMinNeeded <= 0;

            // see if the remaining reels will have an impact
            if ( !canOrHasTriggeredAnticipation ) {
                // Figure out what reelset we are on and get the remaining counts for that reelset
                const spinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT ) as Zen.Slots.ISpinResult;
                let possibleMatchesLeftPerReel: number[];

                if ( Zen.Utilities.exists( this._castedConfig?.reelSetMatchesPossibleOnEachReel ) &&
                    Zen.Utilities.exists( this._castedConfig.reelSetMatchesPossibleOnEachReel[spinResult.reelState.reelSet] ) ) {
                    possibleMatchesLeftPerReel = this._castedConfig.reelSetMatchesPossibleOnEachReel[spinResult.reelState.reelSet];
                } else {
                    possibleMatchesLeftPerReel = this._castedConfig.defaultMatchesPossibleOnEachReel;
                }

                for ( let index = 0; index < this._reelLandingTracker.length; ++index ) {
                    // if the reel hasn't landing, count the possible scatters for that reel in the count.
                    if ( !this._reelLandingTracker[index] ) {
                        currentMinNeeded -= possibleMatchesLeftPerReel[index];
                    }
                }
                canOrHasTriggeredAnticipation = currentMinNeeded <= 0;
            }

            // Post out messages
            const outputMessages: string[] = ( canOrHasTriggeredAnticipation ) ? this._castedConfig.onSuccessMessages : this._castedConfig.onFailMessages;
            if ( outputMessages.length > 0 ) {
                Zen.Message.postAllPriority( outputMessages );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): TriggerPossibilityProxyBehavior {
            return new TriggerPossibilityProxyBehavior( this._config as TriggerPossibilityProxyBehaviorConfig );
        }

        /**
         * Increases the internal counter
         * @param msg Zen message with a parcel of ISymbolCounterParcel
         */
        private onSymbolCounterMessage( msg: Zen.IMessage ): boolean {
            const counterParcel = msg.parcel as Zen.Slots.ISymbolCounterParcel;
            this._currentLandedCount = counterParcel.symbolCount;
            return true;
        }

        /**
         * Resets the internal counter
         * @param msg (NOT USED) Zen message
         */
        private onResetMessage( msg?: Zen.IMessage ): boolean {
            this._currentLandedCount = 0;
            return true;
        }

        /**
         * Resets landing state of internal tracker
         */
        private resetReelTracker() {
            this._reelLandingTracker = [];
            for ( let index = 0; index < this._matrix.size.x; ++index ) {
                this._reelLandingTracker[index] = false;
            }
        }

        /**
         * Tracks reel landings. Called on reel land
         * @param msg Message with information about landed reel. parcel is a symbol matrix animator
         */
        private onReelLand( msg: Zen.IMessage ): boolean  {
            const animator = msg.parcel as Zen.Slots.ISymbolMatrixAnimator;
            this._reelLandingTracker[animator.attachedSymbolGroup.groupIndex] = true;
            return true;
        }

        /**
         * Called after the symbol matrix updates reel targets and is about to land.
         * This needs to happen after the result comes back so we guarantee the right matrix size
         * @param params NOT USED
         */
        private onUpdateReelTargets( params?: any ): void {
            this.resetReelTracker();
        }
    }

}