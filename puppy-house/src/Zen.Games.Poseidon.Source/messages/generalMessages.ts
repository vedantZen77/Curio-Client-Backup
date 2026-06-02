module Game.General {

    /**
     * General purpose game-specific operations.
     */
    export enum Operations {

        /**
         * Triggers sounds to play which should coincide with starting a new spin.
         */
        DO_PLAY_SPIN_SOUNDS = "Game.General.Operations.DO_PLAY_SPIN_SOUNDS",
    }

    /**
     * General purpose game-specific notifications.
     */
    export enum Notifications {

        /**
         * Sent right after the reels actually start spinning.
         */
        ON_REEL_SPIN_STARTED = "Game.General.Notifications.ON_REEL_SPIN_STARTED",

        /**
         * Sent when the reel stop sequence has begun.
         */
        ON_REEL_BEGIN_STOPPING = "Game.General.Notifications.ON_REEL_BEGIN_STOPPING",

        /**
         * Sent right after the reels stop spinning, but before the cascades start.
         */
        ON_REEL_SPIN_STOPPED = "Game.General.Notifications.ON_REEL_SPIN_STOPPED",

        /**
         * Sent when the game area is clicked.
         */
        ON_GAME_AREA_CLICKED = "Game.General.Notifications.ON_GAME_AREA_CLICKED",

        /**
         * Sent when Super Free Spins stage has started.
         * This message can be used to differentiate SuperFreeSpins stage for custom behaviors, components, or prefabs.
         */
        ON_SUPER_FREE_SPINS_STARTED = "Game.General.Notifications.ON_SUPER_FREE_SPINS_STARTED",

        /**
         * Sent when Max Free Spins stage has started.
         * This message can be used to differentiate MaxFreeSpins stage for custom behaviors, components, or prefabs.
         */
        ON_MAX_FREE_SPINS_STARTED = "Game.General.Notifications.ON_MAX_FREE_SPINS_STARTED",
    }
}