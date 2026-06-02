module Zen {

    /**
     * Represents the configuration for a task trigger.
     */
    export class TaskTriggerConfig {

        private _messageCodes: string[] = [];
        private _clearTaskNames: string[] = [];
        private _startTaskName: string;
        private _outMessageCodes: string[] = [];

        /** The message codes to listen for. */
        public get messageCodes(): string[] {
            return this._messageCodes;
        }

        /** The names of tasks to clear. Optional. */
        public get clearTaskNames(): string[] {
            return this._clearTaskNames;
        }

        /** The name of the task to start. Required. */
        public get startTaskName(): string {
            return this._startTaskName;
        }

        /** The message codes to be sent out on trigger. Optional. */
        public get outMessageCodes(): string[] {
            return this._outMessageCodes;
        }

        /**
         * Populates this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( !Utilities.exists( jsonConfiguration.messages ) || jsonConfiguration.messages.length === 0 ) {
                throw new InvalidConfigFieldTypeError(
                    this,
                    jsonConfiguration,
                    "messages",
                    "string[]",
                    "Messages must be defined and have at least one entry." );
            } else {
                this._messageCodes = jsonConfiguration.messages;
            }

            if ( Utilities.exists( jsonConfiguration.clearTasks ) ) {
                this._clearTaskNames = jsonConfiguration.clearTasks;
            }

            if ( Utilities.exists( jsonConfiguration.startTask ) && jsonConfiguration.startTask !== "" ) {
                this._startTaskName = String( jsonConfiguration.startTask );
            } else {
                throw new InvalidConfigFieldTypeError(
                    this,
                    jsonConfiguration,
                    "startTask",
                    "string",
                    "startTask must be defined and not empty." );
            }

            if ( Utilities.exists( jsonConfiguration.outMessageCodes ) ) {
                this._outMessageCodes = jsonConfiguration.outMessageCodes;
            }
        }
    }
}