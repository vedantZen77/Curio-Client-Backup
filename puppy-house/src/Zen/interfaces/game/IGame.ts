/// <reference path="../../src/game/gameConfig.ts" />

module Zen {

    /**
     * Represents the current state of the engine.
     */
    export enum EngineState {

        /** Engine is not running. */
        IDLE,

        /** Engine is starting up and about to transition to the preloading state. */
        STARTUP,

        /** Engine is preloading assets. */
        PRELOAD,

        /** Engine asset preloading complete, and is about to transition to the LOADING state. */
        PRELOAD_COMPLETE,

        /** Engine is loading. Creating graphics resources and level scenes. */
        LOAD,

        /** Loading is complete, about to transition to PREUPDATING state. */
        LOAD_COMPLETE,

        /** Engine is done loading and ready to start the update loop. */
        PREUPDATE,

        /** Engine is running the update loop. */
        RUN,
    }

    /**
     * Game run state enumeration.
     */
    export enum GameRunState {

        /** Game is starting up. */
        STARTUP = "STARTUP",

        /** Game is running within its normal update loop. */
        RUNNING = "RUNNING",

        /** Game is paused, such as when the player leaves the browser app. */
        PAUSED = "PAUSED",

        /** Game is shutting down. */
        SHUTDOWN = "SHUTDOWN",
    }

    /**
     * Base game application interface.
     */
    export interface IGame extends IDestroyable {

        /**
         * Gets the name of this game.
         */
        readonly name: string;

        /**
         * Gets the game configuration for this game.
         */
        readonly gameConfig: IGameConfig;

        /**
         * Returns the run state of the game.
         */
        readonly gameRunState: GameRunState;

        /**
         * Indicates if this game is loaded.
         */
        readonly loadingComplete: boolean;

        /**
         * Gets the JSON configuration used by this game.
         */
        readonly jsonConfiguration: any;

        /**
         * Performs initialization routines on this game.
         */
        initialize(): void;

        /**
         * Indicates whether this game is in the asset preloading stage.
         * @returns True if at least one required asset or asset set in this game is still loading (i.e. Assets are still preloading); otherwise false.
         */
        preLoading(): boolean;

        /**
         * Performs loading routines on this game.
         */
        load(): void;

        /**
         * Game unload state.  Unload game scenes here.
         */
        unload(): void;

        /**
         * Game preupdate stage.  Called before the first update cycle begins.
         */
        preupdate(): void;

        /**
         * Game update callback.
         * @param dt
         */
        update( dt: number ): void;

        /**
         * Pauses the game, this method gets invoked internally when the browser looses user input focus.
         */
        pause(): void;

        /**
         * Resumes the game, this method gets invoked internally when the browser gets the user input focus back.
         */
        resume(): void;

        /**
         * Shuts the game down and initiates cleanup (ends).
         */
        shutdown(): void;
    }
}