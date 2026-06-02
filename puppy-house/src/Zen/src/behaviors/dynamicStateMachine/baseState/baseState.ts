/// <reference path="../../baseBehavior.ts" />
/// <reference path="../../../../interfaces/behaviors/IDynamicState.ts" />
module Zen {

    /**
     * States are simple behaviors with 3 special functions, enter, update and exit.
     * enter - put code here to run once when this state is entered, must end with a callback
     * update - put code here to run on the update loop while in this state, can accept param deltaTime
     * exit - put code here to run once when leaving this state, must end with a callback
     */
    export class BaseState extends Zen.BaseBehavior implements IDynamicState {

        /**
         * The name of the state that this state instance runs during
         */
        public stateName: string;

        /**
         * When left blank, this state can change to any other state and will not re-enter itself by default.  
         * Add key value pairs where the key is the name of the state to adjust change settings on as a string and the value is a string of one of two kinds.
         * If the value is set to "ignore", the local state machine will not change to that state while in this state.
         * If the value is set to the name of a different stateName, the local state machine will change to that state instead of the key one.
         * If the key matches this stateName and the value matches this stateName, the local state machine will exit this state and then reenter it.
         * If the key matches this stateName and the value does NOT match this stateName, the local state machine will change to the value state the 
         * next time its own state is called.
         */
        public changeMap: Dictionary<string>;

        /**
         * Creates a new instance of a BaseState.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: BaseStateConfig ) {
            super( config );
            this.stateName = config.stateName;
            this.changeMap = config.changeMap;
        }

        /**
         * Call to set the enter function of this state to the provided function.
         * The enter function runs once when this state is switched to.
         * @param func {function} the function to replace this.enter with.
         * Must include callback as a parameter and run the callback at the end.
         */
        public setEnter( func: ( callback: () => {} ) => {} ): void {
            this.enter = func;
        }

        /**
         * Call to set the looping update function (update) of this state to the provided function.  
         * The update function runs during the game update loop continuously while this state is active.
         * @param func {function} the function to replace this.update with, can accept a dt (delta time) value.
         */
        public setUpdate( func: ( dt: number ) => {} ): void {
            this.update = func;
        }

        /**
         * Call to set the exit function of this state to the provided function. The exit function runs once when this state is switched to.
         * @param func {function} the function to replace this.exit with.
         * Must include callback as a parameter and run the callback at the end.
         */
        public setExit( func: ( callback: () => {} ) => {} ): void {
            this.exit = func;
        }

        /**
         * Intializes this instance of BaseState
         * @param owner {IGameEntity} - The game object that this state's StateMachine is attached to
         * @param components {ComponentDictionary} - list of components, parameter inherited  from BaseBehavior
         * @param behaviors {BehaviorDictionary} - list of behaviors, parameter inherited  from BaseBehavior
         * @param stateMachine {string} - Must be set to "StateMachine" to validate proper use of states.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, stateMachine: string ): void {
            super.initialize( owner, components, behaviors, stateMachine );
            if ( stateMachine !== "StateMachine" ) {
                throw new Error( "State " + this.name + " should not be directly attached to a component. Instead, attach it to a DynamicStateMachine "
                    + "behavior that is in turn attached to a component." );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IDynamicState {
            return new BaseState( this._config as BaseStateConfig );
        }

        /**
         * Called once when this state is entered, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        public enter( callback: any ): any {
            callback();
        }

        /**
         * Runs on game update loop when this state is active.
         */
        public update( dt: number ): void {
        }

        /**
         * Called once when this state is exited, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        public exit( callback: any ): void {
            callback();
        }
    }
}