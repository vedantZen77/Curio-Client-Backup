module Zen {

    /**
     * A wrapper action which executes another action but allows it to be skipped if a `DataManager` property yields `true`, or a specific
     * message occurs.
     */
    export class InterruptOnDataAction extends Zen.BaseAction {

        private _dataKey: string;
        private _dataMessage: string;
        private _interruptibleAction: Zen.IAction;

        /**
         * Creates an instance of this action.
         * @param dataKey The `DataManager` property name to interrupt the action on if set.
         * @param dataMessage The message to listen for and interrupt the action on.
         * @param interruptibleAction The action instance to execute unless an interrupt is encountered.
         */
        public constructor( dataKey: string, dataMessage: string, interruptibleAction: Zen.IAction ) {
            super();
            this._dataKey = dataKey;
            this._dataMessage = dataMessage;
            this._interruptibleAction = interruptibleAction;

            /* DEBUG_START */
            this.debugParams = { dataKey, dataMessage };
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            if ( Utilities.exists( this._interruptibleAction ) ) {
                this._interruptibleAction.destroy();
                this._interruptibleAction = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            let interruptFlag = Zen.DataManager.getValue<boolean>( this._dataKey );
            if ( interruptFlag ) {
                this.complete();
            } else {
                this.subscribe( this._dataMessage, this.onInterruptMessage.bind( this ) );

                this._interruptibleAction.setup( this.complete.bind( this ) );
                this._interruptibleAction.execute();
            }
        }

        /**
         * Skips this action. Does not call onActionComplete on the queue which owns this action.
         */
        public skip(): void {
            this._interruptibleAction.skip();
            super.skip();
        }

        /**
         * Handler for an interrupt message.
         * @param message The message received.
         */
        protected onInterruptMessage( message: Zen.IMessage ): boolean {
            this._interruptibleAction.skip();
            this.complete();
            return true;
        }
    }
}