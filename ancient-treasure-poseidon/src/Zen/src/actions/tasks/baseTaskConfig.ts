/// <reference path="../../core/baseConfig.ts" />

module Zen {

    /**
     * The configuration for a BaseTask
     */
    export class BaseTaskConfig extends BaseConfig {

        private _values: Zen.Dictionary<any>;
        private _onCompleteTaskName: string;

        /**
         * The name of this task.
         */
        public name: string;

        /** The name of the task to be called when this task completes. */
        public get onCompleteTaskName(): string {
            return this._onCompleteTaskName;
        }

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Utilities.exists( jsonConfiguration.name ) ) {
                this.name = String( jsonConfiguration.name );
            } else {
                throw new Error( "BaseTaskConfig.populateFromJson : requires field 'name' to be defined." );
            }

            if ( Utilities.exists( jsonConfiguration.values ) ) {
                this._values = jsonConfiguration.values;
            }

            if ( Utilities.exists( jsonConfiguration.onCompleteTask ) ) {
                this._onCompleteTaskName = String( jsonConfiguration.onCompleteTask );
            }
        }

        /**
         * Gets a value from the value collection, casting it as needed
         * @param key The key to retrieve
         * @param defaultValue The value to return if the key does not exist in the collection
         */
        public getValue<T>( key: string, defaultValue?: T ): T {
            if (
                Utilities.exists( this._values ) &&
                Utilities.exists( this._values[key] )
            ) {
                return ( this._values[key] as T );
            }
            return defaultValue;
        }
    }
}