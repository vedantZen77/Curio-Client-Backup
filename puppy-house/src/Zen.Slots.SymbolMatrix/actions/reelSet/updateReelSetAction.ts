module Zen.Slots {

    /**
     * Action parameters.
     */
    interface IUpdateReelSetActionParams {

        /**
         * Name of symbol matrix to act on.
         */
        matrixName: string;

        /**
         * If set and true, will attempt to use the next reel set if available.
         */
        useNextReelSetIfAvailable: boolean;
    }

    /**
     * Updates the current reel set on the ReelSetModel. If the `useNextReelSetIfAvailable` param is set, the next reel set will
     * be used if it exists in the response. If it does not exist, the active reel set will be used.
     */
    export class UpdateReelSetAction extends Zen.BaseAction {
        private _params: IUpdateReelSetActionParams;

        /**
         * Constructs a new instance of this action.
         * @param params Action parameters of type IUpdateReelSetActionParams (matrixName: string, useNextReelSetIfAvailable: boolean)
         */
        public constructor( params: IUpdateReelSetActionParams ) {
            super();
            this._params = params;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._params = undefined;
            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const { matrixName, useNextReelSetIfAvailable } = this._params;
            const matrix = Zen.Slots.SymbolMatrix.getInstance( matrixName );
            const reelState = Zen.DataManager.getValue<Zen.Slots.IReelState>( Zen.Slots.SlotData.INITIAL_STATE );

            // Get current reel set name
            let reelSetName: string = reelState.reelSet;

            // Attempt to use the next reel set if `useNextReelSetIfAvailable` flag is set.
            if ( useNextReelSetIfAvailable ) {
                if ( reelState.nextReelSet !== undefined ) {
                    reelSetName = reelState.nextReelSet;
                }
            }

            // Get models
            const reelSetModel = matrix.getModel<SymbolMatrixReelSetModel>( Zen.Slots.SymbolMatrixModelTypes.REELSET );

            // Set active reel set
            reelSetModel.setActiveReelSet( reelSetName, matrix.size.x );

            /* DEBUG_START */
            this.debugParams = reelSetName;
            /* DEBUG_END */

            this.complete();
        }
    }
}