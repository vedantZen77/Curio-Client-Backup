module Zen.Slots {

    /**
     * Queries the data manager for game settings and broadcasts their associated messages.
     */
    export class BroadcastGameSettingsAction extends BaseAction {

        /**
         * Constructs an instance of a BroadcastGameSettingsAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            this.ensureSpinSpeedDefaults();

            // Quick spin
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.QUICK_SPIN ) ) {
                Message.post( SettingsMessage.QUICK_SPIN_ENABLED );
            } else {
                Message.post( SettingsMessage.QUICK_SPIN_DISABLED );
            }

            // Turbo spin
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.TURBO_SPIN ) ) {
                Message.post( SettingsMessage.TURBO_SPIN_ENABLED );
            } else {
                Message.post( SettingsMessage.TURBO_SPIN_DISABLED );
            }

            // Space to spin
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN ) ) {
                Message.post( SettingsMessage.SPACE_TO_SPIN_ENABLED );
            } else {
                Message.post( SettingsMessage.SPACE_TO_SPIN_DISABLED );
            }

            // Enter to spin
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN ) ) {
                Message.post( SettingsMessage.ENTER_TO_SPIN_ENABLED );
            } else {
                Message.post( SettingsMessage.ENTER_TO_SPIN_DISABLED );
            }

            // Enable all sounds
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL ) ) {
                Message.post( SettingsMessage.ALL_SOUNDS_ENABLED );
            } else {
                Message.post( SettingsMessage.ALL_SOUNDS_DISABLED );
            }

            // Enable game sounds
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.SOUND_ENABLE_GAME ) ) {
                Message.post( SettingsMessage.GAME_SOUNDS_ENABLED );
            } else {
                Message.post( SettingsMessage.GAME_SOUNDS_DISABLED );
            }

            // Enable background sounds
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.SOUND_ENABLE_BACKGROUND ) ) {
                Message.post( SettingsMessage.BACKGROUND_SOUNDS_ENABLED );
            } else {
                Message.post( SettingsMessage.BACKGROUND_SOUNDS_DISABLED );
            }

            // Enable tutorial
            if ( DataManager.getValue( Zen.Slots.SystemSettingData.TUTORIAL ) ) {
                Message.post( SettingsMessage.SHOW_TUTORIAL_ENABLED );
            } else {
                Message.post( SettingsMessage.SHOW_TUTORIAL_DISABLED );
            }

            this.complete();
        }

        private ensureSpinSpeedDefaults(): void {
            const quickSpinDefault: boolean = Zen.Engine.game?.gameConfig?.getConfigSetting<boolean>( "quickSpinDefault", undefined );

            if ( quickSpinDefault === true ) {
                DataManager.setValue( Zen.Slots.SystemSettingData.QUICK_SPIN, false );
                DataManager.setValue( Zen.Slots.SystemSettingData.TURBO_SPIN, true );
            }
        }
    }
}