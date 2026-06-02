module Zen {

    /**
     * Handles calls to the audio system message to manually trigger an audio action at run time. Extremely basic functionality but deserved to be isolated.
     * The message is Zen.AudioSystem.MESSAGES.ExecuteAction and the parcel should be an audio action.
     */
    export class AudioManualActionHandler extends BaseSubscribable  {

        private static readonly DEFAULT_MAX_SOUNDS_NEW_MASTER_AUDIO_SOURCE: number = 32;

        // The master audio source, used for ExecuteAction messages and other simple 2D one fire FX.
        private _masterSource: Zen.AudioSourceComponent;

        /**
         * Default constructor
         */
        public constructor() {
            super();
            this.subscribe( MasterGameObject.ON_MASTER_OBJECT_LOADED, this.onMasterObjectLoaded.bind( this ) );
        }

        /**
         * Handles the Audio Message and executes parcel action
         * @param message The audio message with AudioAction parcel
         */
        private onAudioExecuteMessage( message: IMessage ): boolean {

            if ( !Utilities.exists( message.parcel ) ) {
                throw new Error( "Sending of the execute action audio message requires and object parcel that resembles an audio action." );
            }

            // Default category if not provided
            if ( !Utilities.exists( message.parcel.category ) ) {
                message.parcel.category = AudioSystem.defaultCategory.name;
            }

            let action: AudioAction;
            if ( message.parcel instanceof AudioAction ) {
                action = message.parcel as AudioAction;
            } else {
                message.parcel.name = "manualExecutionAction";
                action = new AudioAction( message.parcel.name, message.parcel );
            }
             
            if ( Utilities.exists( action.action ) && ( Utilities.exists( action.clip ) || Utilities.exists( action.grabBag ) ) ) {
                this._masterSource.executeAction( action );
                return true;
            } else {
                zenDiagnostics.warn( "A call to the audio execution message: Zen.AudioSystem.MESSAGES.ExecuteAction, was received with invalid audio action data. No sound has been played." );
                return false;
            }
        }

        private onMasterObjectLoaded( message?: IMessage ): boolean {
            // Ensure master game object has an audio source attached to it and ensure it listens to
            // Zen.AudioSystem.MESSAGES.ExecuteAction for incoming audio actions.
            // This is not the primary way of creating and handling actions but is useful for audio behaviours
            let masterSource = Engine.masterGameObject.getComponentByName<AudioSourceComponent>( AudioSystem.MASTER_AUDIO_SOURCE_NAME );
            if ( !Utilities.exists( masterSource ) ) {
                const masterSourceConfig = new AudioSourceComponentConfig();
                masterSourceConfig.maxConcurrentSounds = AudioManualActionHandler.DEFAULT_MAX_SOUNDS_NEW_MASTER_AUDIO_SOURCE;
                masterSourceConfig.name = AudioSystem.MASTER_AUDIO_SOURCE_NAME;
                masterSourceConfig.messageActions = {};

                masterSource = new AudioSourceComponent( masterSourceConfig );
                Engine.masterGameObject.addComponent( masterSource );
            }
            this._masterSource = masterSource;
            this.unsubscribe( MasterGameObject.ON_MASTER_OBJECT_LOADED );
            this.subscribe( Zen.AudioSystem.MESSAGES.ExecuteAction, this.onAudioExecuteMessage.bind( this ) );
            return true;
        }
    }
}