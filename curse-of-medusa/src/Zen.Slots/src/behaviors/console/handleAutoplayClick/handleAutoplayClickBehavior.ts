module Zen.Console {

    /**
     * Handles a click of the autoplay start button. Due to its complex and branchy behavior depending
     * on V configuration, a behavior is used instead of trying to wire together logic in json config.
     */
    export class HandleAutoplayClickBehavior extends TriggerOnMessageBehavior {

        /**
         * Name of the autoplay panel.
         */
        private _autoplayPanelName: string;

        /**
         * Messages to be posted when the autoplay panel should be shown.
         */
        private _showPanelMessages: string[];

        /**
         * Messages to be posted when the autoplay panel should be hidden.
         */
        private _hidePanelMessages: string[];

        /**
         * Messages to be posted when the custom autoplay dialog should be shown.
         */
        private _hasCustomMessages: string[];

        /**
         * Data to be sent with each `hasCustomMessages` code in a very specific situation; when there is an active Free Games session and
         * the hasCustomAlways option is `true`.  In this situation clicking the autoplay start button should behave as the Until Stop option.
         */
        private _hasCustomFreeGamesUserData: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: HandleAutoplayClickBehaviorConfig ) {
            super( config );

            this._autoplayPanelName = config.autoplayPanelName;
            this._showPanelMessages = config.showPanelMessages;
            this._hidePanelMessages = config.hidePanelMessages;
            this._hasCustomMessages = config.hasCustomMessages;
            this._hasCustomFreeGamesUserData = config.hasCustomFreeGamesUserData;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let hasCustomAlways: boolean = Zen.DataManager.getValue( Zen.Slots.AutoPlayData.HAS_CUSTOM_ALWAYS );
            let activeConsolePanel: string = Zen.DataManager.getValue( Zen.Console.ConsoleOptions.ACTIVE_PANEL );
            let offerId: string = Zen.DataManager.getValue( Zen.Slots.BetData.OFFER_ID );
            let activeFreeGames: boolean = Utilities.exists( offerId );

            if ( hasCustomAlways ) {
                if ( activeFreeGames ) {
                    this.postMessages( this._hasCustomMessages, this._hasCustomFreeGamesUserData );
                } else {
                    this.postMessages( this._hasCustomMessages );
                }
            } else {
                if ( activeConsolePanel === this._autoplayPanelName ) {
                    this.postMessages( this._hidePanelMessages );
                } else {
                    this.postMessages( this._showPanelMessages );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new HandleAutoplayClickBehavior( this._config as HandleAutoplayClickBehaviorConfig );
        }

        /**
         * Posts an array of message codes.
         * @param codes
         * @param parcel
         */
        private postMessages( codes: string[], parcel?: any ): void {
            for ( const code of codes ) {
                Zen.Message.postPriority( code, parcel );
            }
        }
    }
}