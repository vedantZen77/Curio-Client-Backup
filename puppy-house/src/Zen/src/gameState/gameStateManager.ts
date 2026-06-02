/// <reference path="gameSubstate.ts" />

module Zen {

    /**
     * Collection of game state information. Local to the GameStateManager
     */
    class GameStateInfo {
        /**
         * The game state name
         */
        public name: string;
        /**
         * The game state status
         */
        public subState: GameSubstate;
        /**
         * Collection of tags that define the game state
         */
        public tags: string[];

        /**
         * Constructor for a GameStateInfo object
         * @param name The game state name
         * @param tags Collection of tags that define the game state
         */
        public constructor( name: string, tags?: string[] ) {
            this.name = name;
            this.subState = GameSubstate.INACTIVE;
            this.tags = tags ?? [];
        }
    }

    /**
     * The game state manager static class
     *
     * "max-classes-per-file" ignored because the above class is local to this file anyway
     */
    // tslint:disable-next-line: max-classes-per-file
    export abstract class GameStateManager {

        private static readonly STATUS_LIST: GameSubstate[] = [
            GameSubstate.INACTIVE,
            GameSubstate.STARTING,
            GameSubstate.IN_PROGRESS,
            GameSubstate.COMPLETED
        ];

        private static _gameStateInfo: Dictionary<GameStateInfo> = {};

        /**
         * Initialize the game state manager
         */
        public static initialize(): void {
        }

        /**
         * Register a game state to be tracked by the manager
         * @param name The game state name
         * @param tags Collection of tags that define the game state
         */
        public static registerGameState( name: string, tags?: string[] ): void {
            zenDiagnostics.assert(
                ( GameStateManager._gameStateInfo[name] === undefined ),
                `GameStateManager.registerGameState : Game state ${name} is already registered`
            );

            GameStateManager._gameStateInfo[name] = new GameStateInfo( name, tags );
        }

        /**
         * Set a game state's status
         * @param name The game state name
         * @param subState
         */
        public static setState( name: string, subState: GameSubstate ): void {
            zenDiagnostics.assert(
                ( GameStateManager._gameStateInfo[name] !== undefined ),
                `GameStateManager.setStatus : Game state ${name} is not registered`
            );
            zenDiagnostics.assert(
                ( GameStateManager.STATUS_LIST.indexOf( subState ) >= 0 ),
                `GameStateManager.setStatus : Invalid sub-state ${subState}`
            );

            GameStateManager._gameStateInfo[name].subState = subState;
            zenDiagnostics.debug( `+ GameStateManager : ${name} = ${subState}` );
        }

        /**
         * Set all the states defined in the dictionary
         * @param subStates
         */
        public static setAll( subStates: any ): void {
            GameStateManager.clear();

            for ( let name of Object.keys( subStates ) ) {
                GameStateManager.setState( name, subStates[name] );
            }
        }

        /**
         * Get a game state's status
         * @param name The game state name
         * @returns
         */
        public static getState( name: string ): GameSubstate {
            zenDiagnostics.assert(
                ( GameStateManager._gameStateInfo[name] !== undefined ),
                `GameStateManager.getState : Game state ${name} is not registered`
            );

            return GameStateManager._gameStateInfo[name].subState;
        }

        /**
         * Set all game states to INACTIVE
         */
        public static clear(): void {
            for ( let name of Object.keys( GameStateManager._gameStateInfo ) ) {
                GameStateManager.setState( name, GameSubstate.INACTIVE );
            }
        }

        /**
         * Get a collection of all game states and their current states
         * @param includeInactive (Optional) If TRUE, INACTIVE game states will be included in the collection. Default false.
         * @returns A dictionary of game states and their respective states
         */
        public static getAll( includeInactive: boolean = false ): any {
            let container: any = {};

            for ( let name of Object.keys( GameStateManager._gameStateInfo ) ) {
                const state = GameStateManager._gameStateInfo[name].subState;

                if ( ( state === GameSubstate.INACTIVE ) && !includeInactive ) {
                    continue;
                }

                container[name] = state;
            }

            return container;
        }

        /**
         * Check if the given game state's status matches the status provided
         * @param name The game state name
         * @param status
         * @returns
         */
        public static isCurrentState( name: string, status: GameSubstate ): boolean {
            zenDiagnostics.assert(
                ( GameStateManager._gameStateInfo[name] !== undefined ),
                `GameStateManager.isCurrentState: Game state ${name} is not registered`
            );
            zenDiagnostics.assert(
                ( GameStateManager.STATUS_LIST.indexOf( status ) >= 0 ),
                `GameStateManager.isCurrentState: Invalid game state status :  ${status}`
            );

            return ( GameStateManager._gameStateInfo[name].subState === status );
        }

        /**
         * Checks if all of the specified gameState's statuses matches in the list of specified subStates
         * @param subState The list of subStates to check each gameState against
         * @param stateNames (Optional) The list of game state names.  If not specified, all gameStates are checked
         * @returns true if *all* states listed are in any of the subStates provided
         */
        public static isInSubState( subStates: GameSubstate | GameSubstate[], stateNames?: string | string[] ): boolean {
            const subStatesArray = Zen.ArrayUtilities.wrapAsArray( subStates );
            for ( let name of Zen.ArrayUtilities.wrapAsArray( stateNames ?? Object.keys( GameStateManager._gameStateInfo ) ) ) {
                zenDiagnostics.assert(
                    ( GameStateManager._gameStateInfo[name] !== undefined ),
                    `GameStateManager.isCurrentState: Game state ${name} is not registered`
                );
                if ( !Zen.ArrayUtilities.contains( subStatesArray, GameStateManager._gameStateInfo[name].subState ) ) {
                    return false;
                }
            }
            return true;
        }

        /**
         * Checks any of the specified gameState's statuses matches in the list of specified subStates
         * @param subState The list of subStates to check each gameState against
         * @param stateNames (Optional) The list of game state names.  If not specified, all gameStates are checked
         * @returns true if *any* state listed is in any of the subStates provided
         */
        public static isAnyInSubState( subStates: GameSubstate | GameSubstate[], stateNames?: string | string[] ): boolean {
            const subStatesArray = Zen.ArrayUtilities.wrapAsArray( subStates );
            for ( let name of Zen.ArrayUtilities.wrapAsArray( stateNames ?? Object.keys( GameStateManager._gameStateInfo ) ) ) {
                zenDiagnostics.assert(
                    ( GameStateManager._gameStateInfo[name] !== undefined ),
                    `GameStateManager.isCurrentState: Game state ${name} is not registered`
                );
                if ( Zen.ArrayUtilities.contains( subStatesArray, GameStateManager._gameStateInfo[name].subState ) ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Check if the game state has the tag provided
         * @param name The game state name
         * @param tag
         * @returns
         */
        public static isTagged( name: string, tag: string ): boolean {
            zenDiagnostics.assert(
                ( GameStateManager._gameStateInfo[name] !== undefined ),
                `GameStateManager.isTagged : Game state ${name} is not registered`
            );

            return ( GameStateManager._gameStateInfo[name].tags.indexOf( tag ) >= 0 );
        }

        /**
         * Compare two game state sets (as provided by getAllStates)
         * @param compareSet1 The game state set to compare. Each key's value can be either a scalar or
         * an array of acceptable states
         * @param compareSet2 The game state set to compare against. If undefined, uses the current state
         * @returns
         */
        public static isMatch( compareSet1: any, compareSet2?: any ): boolean {
            if ( !compareSet1 ) {
                return false;
            }

            if ( !compareSet2 ) {
                compareSet2 = GameStateManager.getAll( true );
            }

            // Verify object keys
            const keyList = Object.keys( compareSet1 ).slice();
            for ( let key of keyList ) {
                zenDiagnostics.assert(
                    ( compareSet2[key] !== undefined ),
                    `GameStateManager.isMatch: key not defined : ${key}`
                );

                compareSet1[key] = ArrayUtilities.wrapAsArray( compareSet1[key] );
                if ( compareSet1[key].indexOf( compareSet2[key] ) < 0 ) {
                    return false;
                }
            }

            return true;
        }
    }
}