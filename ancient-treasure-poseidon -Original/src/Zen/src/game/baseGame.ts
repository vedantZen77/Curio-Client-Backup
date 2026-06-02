/// <reference path="../../interfaces/game/IGame.ts" />
/// <reference path="../game/gameConfig.ts" />
/// <reference path="../engine.ts" />
/// <reference path="../utils/diagnostics.ts" />
/// <reference path="../device/deviceCapabilities.ts" />
/// <reference path="../managers/localizationManager.ts" />
/// <reference path="../timingPerformance/zenPerformance.ts" />
/// <reference path="../localStorage/localStorageManager.ts" />

// This is defined within GameAssets.min.js the declaration is only here so typescript knows about it
// TODO: Remove the declaration below when we have a server client for V which will handle the V-centric
// comms and data access.
declare var gameBaseConfig: any;

module Zen {

    /**
     * Base game application class. Unless overridden, this is the main class which is used for the game.
     */
    export class BaseGame extends BaseNameable implements IGame, IMessageHandler {

        /**
         * Represents the assets that must be loaded before the game finishes preloading.
         */
        private _coreAssetsLoaded: boolean;

        /**
         * Represents the running state of the game (e.g. startup).
         */
        private _gameRunState: GameRunState;
        private _loadingComplete: boolean;
        private _jsonConfiguration: any;
        private _preloadChecks: number = 0;

        /** The game configuration. */
        protected _config: IGameConfig;

        /**
         * Creates a new base game instance.
         * @param gameConfig The configuration used for this game.
         */
        public constructor() {
            super( "BaseGame" );
            TimingPerformance.ZenPerformance.initGamePerformance();
            TimingPerformance.ZenPerformance.stampConstructionStart( "game" );
            this._coreAssetsLoaded = false;
            this._loadingComplete = false;
            this._gameRunState = GameRunState.STARTUP;

            // Register for any messages we are interested in processing.
            this.subscribe( ClientServiceMessage.GAME_READY, this.onGameReady.bind( this ) );
            this.subscribe( ClientServiceMessage.CORE_ASSETS_LOADED, this.onCoreAssetsLoaded.bind( this ) );

            TimingPerformance.ZenPerformance.stampConstructionEnd( "game" );
        }

        /**
         * Releases resources held by this game.
         */
        public destroy(): void {
            this._config = undefined;
            this._jsonConfiguration = undefined;

            ObjectPoolManager.destroy();

            super.destroy();
        }

        /**
         * Gets the game configuration for this game.
         * @returns The config used to stand this game up.
         */
        public get gameConfig(): IGameConfig {
            return this._config;
        }

        /**
         * Returns the current running state of this game.
         * @returns A GameRunState representing the current run status of the game.
         */
        public get gameRunState(): GameRunState {
            return this._gameRunState;
        }

        /**
         * Indicates if this game is loaded.
         */
        public get loadingComplete(): boolean {
            return this._loadingComplete;
        }

        /**
         * Gets the JSON configuration used by this game.
         */
        public get jsonConfiguration(): any {
            return this._jsonConfiguration;
        }

        /**
         * Performs initialization routines on this game.
         */
        public initialize(): void {

            zenDiagnostics.info( "BaseGame::initialize()" );
            if ( this._gameRunState !== GameRunState.STARTUP ) {
                throw new Error( "BaseGame::initialize() called when engine is not in the STARTUP state. Current state: " + this._gameRunState );
            }

            this._gameRunState = GameRunState.RUNNING;
        }

        /**
         * Game application cleanup, tells the engine to unload all interal resources.
         */
        public shutdown(): void {
            this._gameRunState = GameRunState.SHUTDOWN;
        }

        /**
         * Indicates whether this game is in the asset preloading stage.
         * @returns True if at least one required asset or asset set in this game is still loading (i.e. Assets are still preloading); otherwise false.
         */
        public preLoading(): boolean {
            this._preloadChecks++;
            if ( this._preloadChecks > 50 ) {
                let coreSet = AssetManager.getAssetSet( Engine.CORE_ASSET_SET );

                // If the core asset set doesn't exist yet, boot out and wait.
                if ( !Utilities.exists( coreSet ) ) {
                    return true;
                }
                let setStr = "";
                for ( let assetName of coreSet.assetList ) {
                    setStr += "\t[Zen:CoreAssets]:" + assetName + "\n";
                }
                zenDiagnostics.log( `%cBaseGame '${this.name}' is STILL preLoading - What's going on here?\nCore asset set still not loaded:\n` + setStr,
                    "color:#ff6600" );
            } else {
                zenDiagnostics.log( "%cBaseGame(" + this.name + ")::preLoading(IN PROGRESS...)", "color:#ffff00" );
            }
            return !this._coreAssetsLoaded;
        }

        /**
         * Performs loading routines on this game.
         */
        public load(): void {

            // Load configuration
            let assetData = AssetManager.getAssetData( CoreAsset.GAME_CONFIG );
            if ( assetData !== undefined ) {
                this._jsonConfiguration = assetData;

                this._config = new GameConfig();
                this._config.populateFromJson( this._jsonConfiguration );

                if ( this._jsonConfiguration.objectPools !== undefined ) {
                    ObjectPoolManager.populateFromJson( this._jsonConfiguration.objectPools );
                }
            } else {
                throw new Error( "Game config not loaded: '" + CoreAsset.GAME_CONFIG + "'. This should be loaded before game.load() is called." );
            }
        }

        /**
         * Game unload state.  Unload game scenes here.
         */
        public unload(): void {
        }

        /**
         * Game preupdate stage.  Called before the first update cycle begins.
         */
        public preupdate(): void {
            this._gameRunState = GameRunState.RUNNING;
        }

        /**
         * Game update callback.
         * @param dt The delta time sin
         */
        public update( dt: number ): void {
        }

        /**
         * Pauses the game, this method gets invoked internally when the browser looses user input focus.
         */
        public pause(): void {
            this._gameRunState = GameRunState.PAUSED;
        }

        /**
         * Resumes the game, this method gets invoked internally when the browser gets the user input focus back.
         */
        public resume(): void {
            this._gameRunState = GameRunState.RUNNING;
        }

        private onGameReady( msg: IMessage ): boolean {
            this._loadingComplete = true;
            return true;
        }

        private onCoreAssetsLoaded( msg: IMessage ): boolean {
            this._coreAssetsLoaded = true;
            return true;
        }
    }
}
