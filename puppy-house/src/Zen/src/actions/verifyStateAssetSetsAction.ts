module Zen {

    /**
     * An action which verifies that the asset sets for the given game state are loaded, and if not waits until they are, then completes.
     */
    export class VerifyStateAssetSetsAction extends BaseAction {

        private _stateToVerify: string;
        private _pendingAssetSets: string[] = [];
        private _completeImmediately: boolean;

        /**
         * Creates a new state asset verification action.
         * @param stateToVerify The state whose assets should be verified for load before continuing.
         */
        public constructor( stateToVerify: string, completeImmediately: boolean = false ) {
            super();
            this._stateToVerify = stateToVerify;
            this._completeImmediately = completeImmediately;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): VerifyStateAssetSetsAction {
            return new VerifyStateAssetSetsAction( jsonConfiguration.state, jsonConfiguration.completeImmediately );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            const stateInfo: StateLevelInfoConfig = Zen.StateLevelInfoConfig.getStateInfoConfig( this._stateToVerify );

            this._pendingAssetSets = Zen.LevelManager.getRequiredAssetsFromState( stateInfo, true );

            // If there are any waiting to be loaded, set up a subscription for them, otherwise we're safe to complete now.
            if ( this._pendingAssetSets.length > 0 ) {
                if ( this._completeImmediately ) {
                    AssetManager.activateAssetSets( this._pendingAssetSets, false );
                    this.complete();
                } else {
                    for ( let assetSet of this._pendingAssetSets ) {
                        this.subscribe( AssetManager.Messages.AssetSetLoaded + ":" + assetSet, this.onAssetSetLoad.bind( this ) );
                    }
                    AssetManager.activateAssetSets( this._pendingAssetSets, false );
                }
            } else {
                this.complete();
            }
        }

        /**
         * Callback for an asset set is loaded to verify if all of our pending sets have completed.
         * @param message The message to be handled. The message parcel will be the loaded asset set.
         * @returns True if the message was handled, meaning it contained one of our pending asset sets.
         */
        public onAssetSetLoad( message: IMessage ): boolean {
            const assetSet: string = ( message.parcel as AssetSet ).setId;

            const index = this._pendingAssetSets.indexOf( assetSet );
            if ( index >= 0 ) {
                this._pendingAssetSets.splice( index, 1 );
            }

            if ( this._pendingAssetSets.length === 0 ) {
                this.complete();
            }

            return true;
        }
    }

    ActionManager.registerFactory( VerifyStateAssetSetsAction.fromJson, "verifyStateAssetSets" );
}