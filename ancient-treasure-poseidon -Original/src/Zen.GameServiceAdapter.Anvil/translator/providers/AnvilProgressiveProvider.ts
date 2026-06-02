/// <reference path="../../config/AnvilConfiguration.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for progressive jackpots
     */
    export class AnvilProgressiveProvider implements IDataProvider {

        /**
         * Casted adapter configuration.
         */
        private _config: AnvilConfiguration;

        /**
         * The name of the data provider.
         */
        public readonly name: string = "AnvilProgressiveProvider";

        /**
         * Create new instance of AnvilProgressiveProvider.
         */
        public constructor( config: AnvilConfiguration ) {
            this._config = config;
        }

        /**
         * Unregisters and destroys the provider.
         */
        public destroy(): void {
            DataManager.unregisterProvider( this );
            this._config = undefined;
        }

        /**
         * Requests a value from the data provider.
         * @param propertyName The property name of value to retrieve.
         * @returns The value.
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;
            let progressiveData: ASFProgressiveCollection;

            switch ( propertyName ) {
                case Zen.Slots.ProgressiveData.HAS_PROGRESSIVE:
                    value = this._config.featureInfo.hasProgressive;
                    break;
                case Zen.Slots.ProgressiveData.JACKPOTS:
                    progressiveData = AnvilClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
                    if ( progressiveData !== undefined ) {
                        value = progressiveData.jackpots;
                    }
                    break;
                case Zen.Slots.ProgressiveData.WINS:
                    progressiveData = AnvilClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
                    if ( progressiveData !== undefined ) {
                        value = progressiveData.wins;
                    }
                    break;
                case Zen.Slots.ProgressiveData.STATE:
                    value = this.generateProgressiveState();
                    break;
            }

            return ( value as T );
        }

        private generateProgressiveState(): ASFProgressiveState {
            const progressiveData = AnvilClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
            if ( progressiveData !== undefined ) {
                let state = new ASFProgressiveState();

                state.minPoll = progressiveData.minPoll;
                state.clientOffset = progressiveData.clientOffset;

                if ( progressiveData.jackpots !== undefined ) {
                    state.jackpots = progressiveData.jackpots.slice();
                }
                if ( progressiveData.wins !== undefined ) {
                    state.wins = progressiveData.wins.slice();
                }
                if ( progressiveData.freeGameWins !== undefined ) {
                    state.freeGameWins = progressiveData.freeGameWins.slice();
                }

                return state;
            }
            return undefined;
        }
    }
}