module Zen {

    /**
     * A collection of the enterBaseTransitions and the exitBaseTransitions.
     * Used to avoid looping through arrays on each transition update.
     */
    export interface IOptionalOverlayBehaviorTransitions {
        /**
         * The enterBaseTransitions that exist. Transition Messages that indicate we have entered Base game.
         */
        enterBaseTransitions: Record<string, 1>;
        /**
         * The exitBaseTransitions that exist. Transition Messages that indicate we have exited the Base game.
         */
        exitBaseTransitions: Record<string, 1>;
    }

    /**
     * A collection of the messages that open menus and those that close menus.
     * Used to avoid looping through arrays on each menu state change.
     */
    export interface IOptionalOverlayBehaviorMenuToggle {
        /**
         * The messages that exist for opening menus in the Base Game.
         */
        openMenu: Record<string, 1>;
        /**
         * The messages that exist for closing menus in the Base Game.
         */
        closeMenu: Record<string, 1>;
    }

    /**
     * A collection of the messages that can be used to indicate that the game is ready
     * to start toggling the optional overlays.
     */
    export interface IOptionalOverlayBehaviorGameReady {
        /**
         * The messages that exist for indicating that the game is ready to toggle optional overlays.
         */
        gameReady: Record<string, 1>;
    }

    /**
     * A behavior that toggles the visibility of Optional overlays.
     */
    export class OptionalOverlayBehavior extends Zen.BaseBehavior {

        /**
         * Casted behavior config.
         */
        protected _config: OptionalOverlayBehaviorConfig;

        /**
         * Whether or not we are considered to be in the Base Game.
         */
        protected _inBase: boolean = true;

        /**
         * Whether or not a menu has opened.
         */
        protected _menuOpen: boolean = false;

        /**
         * Overlay is showing
         */
        protected _overlayShowing: boolean = true;

        /**
         * Flag indicating that the game is now ready to start toggling optional overlay visibility.
         */
        protected _gameIsReady: boolean = false;

        /**
         * A collection of the messages that can be used to indicate that the game is ready
         * to start toggling the optional overlays.
         */
        protected _gameReady: IOptionalOverlayBehaviorGameReady;

        /**
         * A collection of the enterBaseTransitions and the exitBaseTransitions.
         * Used to avoid looping through arrays on each transition update.
         */
        protected _transitions: IOptionalOverlayBehaviorTransitions;

        /**
         * A collection of the messages that open menus and those that close menus.
         * Used to avoid looping through arrays on each menu state change.
         */
        protected _menuToggle: IOptionalOverlayBehaviorMenuToggle;

        /**
         * whether or not the overlays can be shown.
         */
        public get canShow(): boolean {
            return !this._menuOpen && this._inBase;
        }

        /**
         * Creates a new OptionalOverlayBehavior behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: OptionalOverlayBehaviorConfig ) {
            super( config );
            this._config = config;
            const { 
                enterBaseTransitions,
                exitBaseTransitions, 
                openMenu,
                closeMenu,
                gameReady = [ Zen.ClientServiceMessage.INITIAL_LOAD_COMPLETE ] 
            } = this._config.messages.subscribe;
            this.subscribeAll( [ ...enterBaseTransitions, ...exitBaseTransitions ], this.onTransition.bind( this ) );
            this.subscribeAll( [ ...openMenu, ...closeMenu ], this.onMenuToggle.bind( this ) );
            this.subscribeAll( gameReady, this.onGameReady.bind( this ) );

            this._transitions = { enterBaseTransitions: {}, exitBaseTransitions: {} };
            this._menuToggle = { openMenu: {}, closeMenu: {} };
            this._gameReady = { gameReady: {} }; 
            this._transitions.enterBaseTransitions = this.getMessageRecord( enterBaseTransitions );
            this._transitions.exitBaseTransitions = this.getMessageRecord( exitBaseTransitions );
            this._menuToggle.openMenu = this.getMessageRecord( openMenu );
            this._menuToggle.closeMenu = this.getMessageRecord( closeMenu );
            this._gameReady.gameReady = this.getMessageRecord( gameReady );
        }



        /** Clones this behavior, standing it up with a fresh instance of it using the same configuration. */
        public clone(): Zen.IBehavior {
            return new OptionalOverlayBehavior( this._config as OptionalOverlayBehaviorConfig );
        }


        private onMenuToggle( message: IMessage ) {
            if ( this._menuToggle.openMenu[message.code] ) {
                this._menuOpen = true;
            } else if ( this._menuToggle.closeMenu[message.code] ) {
                this._menuOpen = false;
            }
            this.updateGamesIcon();
        }

        private onTransition( message: IMessage ) {
            if ( this._transitions.enterBaseTransitions[message.code] ) {
                this._inBase = true;
            } else if ( this._transitions.exitBaseTransitions[message.code] ) {
                this._inBase = false;
            }
            this.updateGamesIcon();
        }

        private onGameReady(): void {
            setTimeout( () => {
                this._gameIsReady = true;
                this.updateGamesIcon();
            }, 0 );
        }
        
        /**
         * Updates the position of the owner.
         */
        private updateGamesIcon(): void {
            if ( this._gameIsReady ) {
                if ( this.canShow && !this._overlayShowing ) {
                    this._overlayShowing = true;
                    this.showOverlay();
                } else if ( !this.canShow && this._overlayShowing ) {
                    this._overlayShowing = false;
                    this.hideOverlay();
                }
            }
        }

        private hideOverlay() {
            Zen.Message.postAllPriority( this._config.messages.post?.onHide || [ Zen.Slots.CasinoAdapterMessage.HIDE_OVERLAYS ] );
        }

        private showOverlay() {
            Zen.Message.postAllPriority( this._config.messages.post?.onShow || [ Zen.Slots.CasinoAdapterMessage.SHOW_OVERLAYS ] );
        }

        private getMessageRecord( source: string[] ): Record< string, 1 > {
            return source.reduce( ( acc, code ) => {
                acc[code] = 1;
                return acc;
            }, {} );

        }

    }
}