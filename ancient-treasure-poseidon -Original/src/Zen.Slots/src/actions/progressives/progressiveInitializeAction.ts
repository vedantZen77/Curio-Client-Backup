module Zen.Slots {

    /** The name of the progressive config file. */
    const progressiveConfigFile: string = "progressiveConfig.json";

    /**
     * Initializes the progressive manager if the progressiveConfig.json assset exists. Completes immediately.
     */
    export class ProgressiveInitializeAction extends BaseAction {

        /**
         * Creates a new ProgressiveInitializeAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            let config = new ProgressiveManagerConfig();
            let assetData = AssetManager.getAssetData( progressiveConfigFile );
            if ( Utilities.exists( assetData ) ) {
                config.populateFromJson( assetData );
                ProgressiveManager.initialize( config );
            }

            this.complete();
        }
    }
}