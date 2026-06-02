/// <reference path="../../config/ASFConfiguration.ts" />
/// <reference path="../../dataTypes/slots/ASFReelState.ts" />
/// <reference path="../../dataTypes/ASFGlobalState.ts" />
/// <reference path="../../dataTypes/slots/ASFSlotResult.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for spinning reels
     */
    export abstract class ASFBaseReelProvider implements IDataProvider {

        /**
         * The ASF configuration
         */
        protected _config: ASFConfiguration;

        /**
         * The name of the data provider
         */
        public abstract get name(): string;

        /**
         * Create new instance of ASFSpinningReelProvider
         */
        public constructor( config: ASFConfiguration ) {
            this._config = config;
        }

        /**
         * Unregisters and destroys the provider
         */
        public destroy(): void {
            DataManager.unregisterProvider( this );
            this._config = undefined;
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.SlotData.INITIAL_STATE:
                    value = this.getInitialReelState( param );
                    break;
                case Zen.Slots.SlotData.REEL_SET_STATE:
                    value = this.getReelSetState( param );
                    break;
                case Zen.Slots.SlotData.SPIN_RESULT:
                    value = this.getSpinResult( param );
                    break;

                case Zen.Slots.GameServiceData.GAME_STATE:
                    value = this.getGameState();
                    break;
            }

            return ( value as T );
        }

        /**
         * Gets the game state
         */
        protected getGameState(): string {
            const globalState = ASFClient.getContainer<ASFGlobalState>( ASFCollection.GLOBAL );
            return globalState?.activeGameState?.stateId;
        }

        /**
         * Get the reel state for a specific reel set
         * @param reelSet the reel set ID
         */
        protected getReelSetState( reelSet: string ): Zen.Slots.IReelState {
            throw new Error( "ASFBaseReelProvider.getReelSetState : REEL_SET_STATE not supported ASF games" );
        }

        /**
         * Provides the initial reel state
         * @param state The game state
         */
        protected abstract getInitialReelState( state: string ): Zen.Slots.IReelState;

        /**
         * Provides the spin result
         * @param state The game state, as provided in the request. In spinning reels, this *should* be the actual game state.
         */
        protected abstract getSpinResult( state: string ): Zen.Slots.ISpinResult;
    }
}