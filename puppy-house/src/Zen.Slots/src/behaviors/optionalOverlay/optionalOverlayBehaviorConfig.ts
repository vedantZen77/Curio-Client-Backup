module Zen {

    /**
     * Interface for subscribable message configuration
     */
    export interface IOptionalOverlayBehaviorMessagesConfig {
        /**
         * Configuration for subscribable messages
         */
        subscribe: IOptionalOverlayBehaviorSubscribeConfig;
        /**
         * Configure for posted messages
         */
        post?: IOptionalOverlayBehaviorPostConfig;
    }

    /**
     * Configuration for the messages subscribed to by the OptionalOverlayBehavior.
     */
    export interface IOptionalOverlayBehaviorSubscribeConfig {

        /**
         * The messages related to transitions that indicate we are in Base Game.
         */
        enterBaseTransitions: string[];

        
        /**
         * The messages related to transitions that indicate we are not in the Base Game.
         */
        exitBaseTransitions: string[];

        /**
         * The messages related to opening a menu from the Base Game.
         */
        openMenu: string[];

        /**
         * The messages related to closing a menu from the Base Game.
         */
        closeMenu: string[];

        /**
         * The messages related to indicating that the game is ready to start toggling optional overlays.
         */
        gameReady?: string[];
    }

    /**
     * Configuration for messages that can be posted by the OptionalOverlayBehavior when
     * requested to hide or show.
     */
    export interface IOptionalOverlayBehaviorPostConfig {
        /**
         * The messages posted when we want to hide the overlay.
         */
        onHide: string[];
        /**
         * The messages posted when we want to show the overlay.
         */
        onShow: string[];
    }

    /**
     * Represents the configuration for a OptionalOverlayBehavior behavior.
     */
    export class OptionalOverlayBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The messages subscribed to by the behavior.
         */
        public messages: IOptionalOverlayBehaviorMessagesConfig;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            this.messages = jsonConfiguration.messages;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( OptionalOverlayBehaviorConfig, OptionalOverlayBehavior, "optionalOverlay" ) );
}