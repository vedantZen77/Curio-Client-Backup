/// <reference path="../enums/winPresentationData.ts" />
/// <reference path="../messages/winPresentationMessages.ts" />

module Game {

    /**
     * Data container for win presentation information
     */
    export class WinPresentationContainer extends Zen.Slots.BaseWinPresentationContainer<WinPresentationConfig> {

        private _symbolsTaken: boolean = false;
        private _symbolMap: Zen.NumericDictionary<SymbolPresentationInfo>;
        private _firstWinCycleComplete: boolean = false;

        /**
         * Creates a new game data container.
         */
        public constructor() {
            super();

            this.subscribe( Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE, this.onGameCountUpComplete.bind( this ) );
        }

        /**
         * Unregisters and destroys the provider
         */
        public destroy(): void {
            super.destroy();
            this._symbolMap = undefined;
        }

        /**
         * Called when Zen.Slots.GameData.json is loaded.
         * @param jsonConfiguration The JSON configration from Zen.Slots.GameData.json.
         */
        public onGameDataConfigLoaded( jsonConfiguration: any ): void {
            this._config = new WinPresentationConfig();

            // Since there are no subsections of this configuration, the entire object is passed.
            this._config.populateFromJson( jsonConfiguration );
        }

        /**
         * Gets a value from the game model.
         * @param propertyName
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return undefined;
                }
            }

            let value: any;

            switch ( propertyName ) {
                case WinPresentation.Data.SITUATIONAL_DRIVER_NAME:
                    if ( !( data instanceof WinPresentationContext ) ) {
                        throw new Error( "WinPresentationContainer: SITUATIONAL_DRIVER_NAME requires a WinPresentationContext" );
                    }
                    value = this.determineWinPresentationSituation( data );
                    break;

                case WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE:
                    value = this._firstWinCycleComplete;
                    break;

                case WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX:
                    value = this._symbolsTaken;
                    break;
                case WinPresentation.Data.SYMBOL_MAP:
                    value = this._symbolMap;
                    break;
                case WinPresentation.Data.BIG_WIN_MULTIPLIER:
                    value = this._config.bigWinMultiplier;
                    break;

                default:
                    value = super.getValue<T>( propertyName, data );
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a value on the game model.
         * @param propertyName
         * @param value
         */
        public setValue<T>( propertyName: string, value: T ): boolean {
            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return false;
                }
            }

            switch ( propertyName ) {
                /* DEBUG_START */
                case WinPresentation.Data.SITUATIONAL_DRIVER_NAME:
                    throw new Error( "WinPresentationContainer: '" + propertyName + "' is read only" );
                /* DEBUG_END */

                case WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE:
                    this._firstWinCycleComplete = Boolean( value );
                    return true;

                case WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX:
                    this._symbolsTaken = Boolean( value );
                    return true;
                case WinPresentation.Data.SYMBOL_MAP:
                    this._symbolMap = ( value as any );
                    return true;

                default:
                    return super.setValue<T>( propertyName, value );
            }
        }

        /**
         * Returns TRUE if game is currently in a feature and should not update balance on the end of the count up
         * @param gameState
         */
        protected isInFeature( gameState: string ): boolean {
            return ( ( gameState !== GameStates.BASE_GAME ) && ( gameState !== GameStates.FREE_SPINS_COMPLETE ) );
        }

        /**
         * Game-specific evaluation, given a WinPresentationContext, to determine which win presentation
         * driver to use for the win presentation manager.  The driver name returned should map to a
         * valid driver configuration within the WinPresentationManager's configuration.
         * @param context Current win presentation context against which to evaluate.
         * @returns String name of the driver that best suits the current win presentation situation.
         */
        private determineWinPresentationSituation( context: WinPresentationContext ): string {

            // In all cases where win presentation is started on a refresh, simply loop the
            // win cycle waiting for user interaction to advance the game state
            if ( context.isRefresh ) {
                return WinPresentation.Driver.REFRESH_LINE_CYCLE;
            }

            // If there are no win sequences and the context is tied to the final cascade, it must be the context
            // for the post-cascades summary.
            if (
                context.cascadeIndex !== undefined &&
                context.spinResult.cascades !== undefined &&
                context.cascadeIndex === ( context.spinResult.cascades.length - 1 ) &&
                !( context.hasWinSequences || context.hasTriggerSequences )
            ) {
                return WinPresentation.Driver.CASCADES_COMPLETE;
            }

            // Certain special feature win presentations require the presence of a trigger sequence
            const hasTriggerSequences = context.spinResult.triggerSequences?.sequences.length > 0 ?? false;
            if ( hasTriggerSequences ) {

                // Were trigger sequences encountered upon starting the feature or within the feature?
                if ( context.gameState === GameStates.FREE_SPINS_STARTED || 
                     context.gameState === GameStates.FREE_SPINS_CHOICE_STARTED ) {
                    return WinPresentation.Driver.FEATURE_TRIGGER;
                } else {
                    return WinPresentation.Driver.FEATURE_RETRIGGER;
                }
            }

            // Use a specialized win presentation if within a feature
            if ( context.gameState === GameStates.FREE_SPINS || context.gameState === GameStates.FREE_SPINS_COMPLETE ) {
                return WinPresentation.Driver.FEATURE_ACCUMULATION;
            }

            // Finally, use the default win presentation which covers base game non-triggering spins,
            // with or without autoplay
            return WinPresentation.Driver.BASE_NO_TRIGGER;
        }

        private onGameCountUpComplete( msg: Zen.IMessage ): boolean {
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

            if ( gameState === GameStates.BASE_GAME ) {
                const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
                const totalWin = ( spinResult?.totalWinAmount ?? 0 );

                Zen.Message.postPriority( Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP, totalWin );
            }

            Zen.Message.postPriority( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE );

            return true;
        }
    }

    Zen.DataManager.registerContainer( new WinPresentationContainer() );
}