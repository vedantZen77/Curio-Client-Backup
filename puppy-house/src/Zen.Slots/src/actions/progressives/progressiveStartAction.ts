module Zen.Slots {

    /**
     * Starts the progressive manager if appropriate.
     */
    export class ProgressiveStartAction extends BaseAction {

        private _requestServerUpdate: boolean;

        /**
         * Creates a new ProgressiveResumeAction. Completes immediately.
         * @param requestServerUpdate Indicates if this action should trigger a progressive update. Default: true.
         */
        public constructor( requestServerUpdate: boolean = true ) {
            super();

            this._requestServerUpdate = requestServerUpdate;
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            ProgressiveManager.start( this._requestServerUpdate );
            this.complete();
        }
    }
}