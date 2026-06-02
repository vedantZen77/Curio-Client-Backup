module Zen {

    /**
     * Represents a configurable audio category. Each category has a name, messages it responds to for muting/unmuting,
     * and an optional data key which it checks the data manager for to determine if it should start off muted.
     */
    export class AudioCategory {

        /**
         * Whether or not this category is currently muted.
         */
        public isMuted: boolean;

        /**
         * The name of this audio category.
         */
        public readonly name: string;

        /**
         * The key which should be checked in the data manager to determine the initial mute state of this category.
         */
        public readonly dataKey: string;

        /**
         * The messages that unmute this audio category.
         */
        public readonly enabledMessages: string[];

        /**
         * The messages that mute this audio category.
         */
        public readonly disabledMessages: string[];

        /**
         * True if this category is the global audio category, meaning it controls the global volume instead of a
         * specific category.
         */
        public readonly isGlobal: boolean;

        /**
         * Is this the default audio category for actions that do not have on defined
         */
        public readonly isDefault: boolean;

        /**
         * Stands up a new audio category.
         * @param name The name of the audio category.
         * @param dataKey The key the category should check via the data manager to determine if it should start muted.
         * @param enabledMessages Messages to unmute this category
         * @param disabledMessages Messages to mute this category
         * @param isGlobal Is this a category that affects all sounds
         * @param isDefault Is this the default category to use for uncategorized sounds
         */
        public constructor( name: string, dataKey?: string, enabledMessages: string[] = [], disabledMessages: string[] = [],
            isGlobal: boolean = false, isDefault: boolean = false ) {

            this.name = name;
            this.dataKey = dataKey;
            this.enabledMessages = enabledMessages;
            this.disabledMessages = disabledMessages;
            this.isGlobal = isGlobal;
            this.isDefault = isDefault;

            for ( const enableMessage of this.enabledMessages ) {
                MessagePublisher.subscribe( enableMessage, this.onCategoryEnable.bind( this ) );
            }
            for ( const disableMessage of this.disabledMessages ) {
                MessagePublisher.subscribe( disableMessage, this.onCategoryDisable.bind( this ) );
            }

            // TODO The below functionality seems to have recently broken.  The suspected cause is in fixing the
            // local storage management; it is suspected that this was previously always returning false at
            // this early point in launch, regardless of the player's mute settings, and that proper muting
            // (the reason we weren't having an issue) was being applied slightly later in the launch process.
            // Removing this does not seem to adversely impact the user experience and does avoid an exception.
            // Keeping this commented out for now since this is a new development -AP 2021-05-17

            // Auto-disable if there was a configured data key which was set according to the data manger.
            // this.isMuted = Utilities.exists( this.dataKey ) && Zen.DataManager.getValue( this.dataKey ) === false;

            // if ( this.isMuted ) {
            //     this.onCategoryDisable();
            // }
        }

        private onCategoryEnable( message: IMessage ): boolean {
            if ( this.isGlobal ) {
                MasterVolume.setMute( false );
            } else {
                MasterVolume.setCategoryMute( this.name, false );
            }
            Zen.Message.postPriority( AudioSystem.MESSAGES.CategoryMuteChange, { category: this.name, mute: false } );
            return true;
        }

        private onCategoryDisable( message?: IMessage ): boolean {
            if ( this.isGlobal ) {
                MasterVolume.setMute( true );
            } else {
                MasterVolume.setCategoryMute( this.name, true );
            }
            Zen.Message.postPriority( AudioSystem.MESSAGES.CategoryMuteChange, { category: this.name, mute: true } );
            return true;
        }
    }
}