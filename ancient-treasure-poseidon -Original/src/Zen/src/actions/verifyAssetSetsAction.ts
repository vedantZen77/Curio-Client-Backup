module Zen {

    /**
     * An action which verifies that the provided asset sets are loaded. If they are, the action is completed immediately.
     * Otherwise, it is completed when the asset sets are loaded.
     */
    export class VerifyAssetSetsAction extends BaseAction {

        private _holdUntilComplete: boolean;
        private _assetSetNames: string[] = [];
        private _waitingNames: string[] = [];
        private _loadedNames: string[] = [];

        /**
         * Creates a new verify asset sets action.
         * @param assetSets The asset sets which will be verified for load.
         * @param holdUntilComplete Optional. If true, the action won't complete until the specified sets or loaded. Default true.
         */
        public constructor( assetSets: string[], holdUntilComplete: boolean = true ) {
            super();

            this._holdUntilComplete = holdUntilComplete;
            this._assetSetNames = assetSets;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = { assetSets, holdUntilComplete };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): VerifyAssetSetsAction {
            const completeImmediately = Utilities.valueOrDefault( jsonConfiguration.completeImmediately, false );
            return new VerifyAssetSetsAction( ArrayUtilities.wrapAsArray( jsonConfiguration.assetSets ), !completeImmediately );
        }

        /**
         * Executes this action. This action is completed immediately if holdUntilComplete is false, otherwise it completes once
         * all of the specified asset sets are loaded (which is potentially immediate if they're already loaded).
         */
        public execute(): void {
            for ( const set of this._assetSetNames ) {
                if ( AssetManager.isAssetSetLoaded( set ) ) {
                    zenDiagnostics.debug( `VerifyAssetSetsAction: Asset set "${ set }" is already loaded.` );
                } else {
                    // Verify that the AssetManager is aware of the existence of the assetSet we are about to wait for.
                    // Otherwise, we will be waiting forever without an error message.
                    Zen.assert( AssetManager.getAssetSet( set ),
                        `VerifyAssetSetsAction: Set to wait for assetSet "${ set }" which does not exist in the AssetManager.` );

                    this._waitingNames.push( set );
                    zenDiagnostics.debug( `VerifyAssetSetsAction: Asset set "${ set }" is NOT YET loaded.` );
                }
            }

            if ( this._waitingNames.length > 0 ) {
                zenDiagnostics.debug( "VerifyAssetSetsAction: Waiting for asset sets:", this._waitingNames );
                for ( const assetSetName of this._waitingNames ) {
                    this.subscribe( `${ AssetManager.Messages.AssetSetLoaded }:${ assetSetName }`, this.onAssetSetLoad.bind( this ) );
                }
                AssetManager.activateAssetSets( this._waitingNames, false );
            }

            if ( !this._holdUntilComplete || ( this._holdUntilComplete && this._waitingNames.length === 0 ) ) {
                this.complete();
            }
        }

        /**
         * Message handler for when an asset set this action is waiting for finishes loading.
         * @param message The message indicating that the asset set loaded.
         */
        public onAssetSetLoad( message: IMessage ): void {
            const assetSet: AssetSet = message.parcel as AssetSet;

            zenDiagnostics.debug( "VerifyAssetSetsAction: Loaded", assetSet );
            this._loadedNames.push( assetSet.setId );

            if ( this._loadedNames.length === this._waitingNames.length ) {
                zenDiagnostics.debug( "VerifyAssetSetsAction: All required assets loaded." );
                this.complete();
            } else {
                const unloadedSets = Zen.ArrayUtilities.exclusion( this._loadedNames, this._waitingNames );
                zenDiagnostics.debug( `VerifyAssetSetsAction: Waiting on ${ unloadedSets.length } more set(s) (${ unloadedSets })...` );
            }
        }
    }

    ActionManager.registerFactory( VerifyAssetSetsAction.fromJson, "verifyAssetSets" );
}