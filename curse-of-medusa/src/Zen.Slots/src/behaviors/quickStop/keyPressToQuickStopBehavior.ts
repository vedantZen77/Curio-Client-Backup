module Zen.Slots {

    /** Listens for key press, and sends quick stop if appropriate */
    export class KeyPressToQuickStopBehavior extends Zen.BaseBehavior {

        /** Indicates whether the configured key is currently down. */
        private _keyIsDown = false;

        /** Indicates whether quick stop was allowed at the time the configured key was initially pressed down */
        private _quickStopWasAllowedAtKeyDown = false;

        /** Indicates if quick stop is allowed right now */
        private _quickStopIsAllowed = false;

        /** The config */
        protected _config: KeyPressToQuickStopBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: KeyPressToQuickStopBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this.subscribe( Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
            this.subscribe( Zen.SystemMessage.KEY_UP, this.onKeyUp.bind( this ) );
            this.subscribe( Zen.Slots.ReelMessage.DO_ALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP, () => this._quickStopIsAllowed = true );
            this.subscribe( Zen.Slots.ReelMessage.DO_DISALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP, () => this._quickStopIsAllowed = false );
        }

        /** 
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration. 
         */
        public clone(): Zen.IBehavior {
            return new KeyPressToQuickStopBehavior( this._config as KeyPressToQuickStopBehaviorConfig );
        }

        private onKeyDown( message: Zen.IMessage ) {

            if ( this.isConfiguredKey( message ) ) {

                // This check is necessary because holding down a key will actually repeatedly fire off the key down event with no associated
                // key up event.  In the key up event, this variable is set to false again.  So, if it's false here, it means this is *really* the
                // down event, otherwise it's just getting called because the key is being held down continuously.
                let keyIsActuallyGoingDownNow = !this._keyIsDown;

                if ( keyIsActuallyGoingDownNow ) {

                    // Record whether quick stop was allowed at the time the key was initially pressed down.  On key up, quick stop will only be triggered
                    // if quick stop was allowed at key down time and key up time.  These checks make quick stop via keypress consistent with how quick stop
                    // via button click works.
                    this._quickStopWasAllowedAtKeyDown = this._quickStopIsAllowed;
                }

                this._keyIsDown = true;
            }
        }

        private onKeyUp( message: Zen.IMessage ) {

            if ( this.isConfiguredKey( message ) ) {
                if ( this._quickStopWasAllowedAtKeyDown ) {
                    if ( this._quickStopIsAllowed ) {
                        if ( this.areAllConditionsMetToAllowQuickStopViaKeyPress() ) {
                            Zen.Message.postPriority( Zen.Slots.ReelMessage.SIGNAL_QUICK_STOP );
                        }
                    }
                }

                this._keyIsDown = false;
            }
        }

        private isConfiguredKey( message: Zen.IMessage ): boolean {
            let event = message.parcel as KeyboardEvent;
            return ( event?.keyCode === this._config.keyCode );
        }

        private areAllConditionsMetToAllowQuickStopViaKeyPress() {

            for ( let dataKey of Object.keys( this._config.conditionsForKeyPress ) ) {
                let dataValue = this._config.conditionsForKeyPress[dataKey];
                if ( Zen.DataManager.getValue<boolean>( dataKey ) !== dataValue ) {
                    return false;
                }
            }
            return true;
        }
    }
}