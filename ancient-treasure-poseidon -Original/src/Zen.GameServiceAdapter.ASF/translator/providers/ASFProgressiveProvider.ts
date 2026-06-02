/// <reference path="../../config/ASFConfiguration.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for progressive jackpots
     */
    export class ASFProgressiveProvider implements IDataProvider {

        /**
         * Casted adapter configuration.
         */
        protected _config: ASFConfiguration;

        /**
         * The name of the data provider
         */
        public readonly name: string = "ASFProgressiveProvider";

        /**
         * Create new instance of ASFProgressiveProvider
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
            let progressiveData: ASFProgressiveCollection;

            switch ( propertyName ) {
                case Zen.Slots.ProgressiveData.HAS_PROGRESSIVE:
                    value = this._config.featureInfo.hasProgressive;
                    break;
                case Zen.Slots.ProgressiveData.JACKPOTS:
                    progressiveData = ASFClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
                    if ( progressiveData !== undefined ) {
                        value = progressiveData.jackpots;
                    }
                    break;
                case Zen.Slots.ProgressiveData.WINS:
                    progressiveData = ASFClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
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

        /**
         * Generates the state information object for the progressive feature.
         * @returns The progressive state.
         */
        protected generateProgressiveState(): ASFProgressiveState {
            const progressiveData = ASFClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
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