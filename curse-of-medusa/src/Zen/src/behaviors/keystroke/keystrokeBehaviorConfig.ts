/// <reference path="../../managers/behaviorManager.ts" />
/// <reference path="../behaviorFactory.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the KeystrokeBehaviorConfig class.
     */
    export class KeystrokeBehaviorConfig extends BaseBehaviorConfig {

        private _requiredFields: string[] = ["keystrokes"];
        private _optionalFieldsConditional: string[] = ["triggerConditions"];
        private _optionalFieldsMessagePackage: string[] = ["onDownMessages", "onDownMessagesOnFailure", "onUpMessages",
            "onUpMessagesOnFailure", "onPressMessages", "onPressMessagesOnFailure"];

        /**
         * Array of keystrokes that this behavior reacts to
         */
        // tslint:disable-next-line: array-type
        public keystrokes: Array<( string | number )> = [];

        /**
         * (Optional) Conditions that must pass in order for the output messages to be sent.
         * If conditions fail, the "...OnFailure" messages will be sent instead.
         */
        public triggerConditions: Conditional;

        /**
         * Messages to send when KEY_DOWN is received, if the trigger conditions pass
         */
        public onDownMessages: MessagePackage[];

        /**
         * Messages to send when KEY_DOWN is received, if the trigger conditions fail
         */
        public onDownMessagesOnFailure: MessagePackage[];

        /**
         * Messages to send when KEY_UP is received, if the trigger conditions pass
         */
        public onUpMessages: MessagePackage[];

        /**
         * Messages to send when KEY_UP is received, if the trigger conditions fail
         */
        public onUpMessagesOnFailure: MessagePackage[];

        /**
         * Messages to send when KEY_PRESS is received, if the trigger conditions pass
         */
        public onPressMessages: MessagePackage[];

        /**
         * Messages to send when KEY_PRESS is received, if the trigger conditions fail
         */
        public onPressMessagesOnFailure: MessagePackage[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFieldsConditional,
                ( fieldValue ) => new Conditional( fieldValue ) );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFieldsMessagePackage,
                ( fieldValue ) => MessagePackage.fromJsonArray( fieldValue, MessagePostType.POST_PRIORITY ) );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( KeystrokeBehaviorConfig, KeystrokeBehavior, "keystroke" ) );
}