module Zen {

    /**
     * Sets a value by key on the DataManager.
     */
    export class SetDataAction<T> extends Zen.BaseAction {
        private _key: string;
        private _value: T;
        private _param: any;

        /**
         * Creates a new SetDataAction instance.
         * @param key       The key of the value on the DataManager to set. 
         * @param value     The value that should be set by key on the DataManager.
         * @param param     Additional optional data.
         */
        public constructor( key: string, value: T, param?: any ) {
            super();
            this._key = key;
            this._value = value;
            this._param = param;

            /* DEBUG_START */
            this.debugParams = { key, value };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): SetDataAction<any> {
            return new SetDataAction<any>( jsonConfiguration.key, jsonConfiguration.value );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            Zen.DataManager.setValue<T>( this._key, this._value, this._param );
            this.complete();
        }
    }

    Zen.ActionManager.registerFactory( SetDataAction.fromJson, "setData" );
}