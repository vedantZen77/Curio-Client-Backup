/// <reference path="gameStateManager.ts" />
/// <reference path="gameSubstate.ts" />

module Zen {

    /**
     * Collection of information that defines a game state collection element
     */
    class GameStateObjectInfo<T> {
        /**
         * The game state criteria that applies to the object
         */
        public criteria: any;
        /**
         * The object that should be used given the above criteria
         */
        public obj: T;

        /**
         * Create the game state collection info node
         * @param criteria 
         * @param obj 
         */
        public constructor( criteria: any, obj: T ) {
            this.criteria = criteria ?? {};
            this.obj = obj;
        }
    }

    /**
     * A collection of objects that can be addressed based on the current game state
     * 
     * For example, this would replace the REFRESH action builder dictionary, which currently uses
     * the scalar game states, with a more complex interpretation.
     */
    // tslint:disable-next-line: max-classes-per-file
    export class GameStateCollection<T> {
        private _constructors: GameStateObjectInfo<T>[] = [];

        /**
         * Register an object for the given game state criteria
         * @param criteria 
         * @param obj 
         */
        public register( criteria: any, obj: T ): void {
            this._constructors.push( new GameStateObjectInfo<T>( criteria, obj ) );
        }

        /**
         * Retrieve an object based on the current game state criteria
         * @param errorOnFailure If no game state matches, generate a hard error
         * @returns 
         */
        public getObject( errorOnFailure: boolean = true ): T {
            const compareSet = GameStateManager.getAll( true );

            for ( let info of this._constructors ) {
                if ( GameStateManager.isMatch( info.criteria, compareSet ) ) {
                    return info.obj;
                }
            }

            if ( errorOnFailure ) {
                zenDiagnostics.error( "GameStateCollection.getObject : no match found", compareSet );
            }

            return undefined;
        }
    }
}