module Zen {

    /**
     * An action which posts message packages. The action is immediately completed upon execution.
     */
    export class MessagePackagePostAction extends BaseAction {

        private _packages: MessagePackage[] = [];
        private _defaultParcel: any;

        /**
         * Creates a new message package post action.
         * @param packages The message pacakges to send.
         */
        public constructor( packages: MessagePackage | MessagePackage[], defaultParcel?: any ) {
            super();
            this._packages = ArrayUtilities.wrapAsArray( packages );
            this._defaultParcel = defaultParcel;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = this._packages;
            /* DEBUG_END */
        }

        /**
         * Performs destruction routines on this action.
         */
        public destroy(): void {
            super.destroy();
            this._packages = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            Zen.Message.postPackages( this._packages, this._defaultParcel );
            this.complete();
        }
    }
}