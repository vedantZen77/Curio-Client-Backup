module Zen.Console {

    /**
     * Initializes settings based on the rule set
     */
    export class RuleSetInitializationAction extends Zen.BaseAction {

        /**
         * Creates a new RuleSetInitializationAction instance.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            // Initialize "Space to Spin" settings
            let spaceToSpinSettings: any = DataManager.getValue( Zen.RuleSetData.VALUE, "spaceToSpin" );
            if ( Utilities.exists( spaceToSpinSettings ) ) {

                if ( Utilities.exists( spaceToSpinSettings.available ) && !Boolean( spaceToSpinSettings.available ) ) {
                    Zen.DataManager.setValue( ConsoleOptions.SPACE_TO_SPIN_AVAILABLE, false );
                    Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_DISABLED );
                } else {
                    Zen.DataManager.setValue( ConsoleOptions.SPACE_TO_SPIN_AVAILABLE, true );
                }

                if ( Utilities.exists( spaceToSpinSettings.default ) ) {
                    let definition = LocalStorageManager.getPropertyDefinition( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                    if ( definition !== undefined ) {
                        definition.defaultValue = Boolean( spaceToSpinSettings.default );
                    }
                }
            } else {
                Zen.DataManager.setValue( ConsoleOptions.SPACE_TO_SPIN_AVAILABLE, false );
                Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_DISABLED );
            }

            // Initialize tutorial settings.
            const tutorialAvailable = DataManager.getValue( Zen.RuleSetData.VALUE, "tutorialEnabled" ) ?? true;
            Zen.DataManager.setValue( Zen.Slots.GameData.TUTORIAL_AVAILABLE, tutorialAvailable );

            this.complete();
        }
    }
}