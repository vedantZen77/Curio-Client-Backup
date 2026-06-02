module Zen {

    /**
     * Represents configuration of a state used in Dynamic State Machines.
     */
    export interface IDynamicState extends IBehavior {

        /**
         * The name of the state this instance runs during, defaults to property "name" if not given
         */
        stateName: string;

        /**
         * When left blank, this state can change to any other state and will not re-enter itself by default.  
         * Add key value pairs where the key is the name of the state to adjust change settings on and the value 
         * is the name of the state to change to instead of that state when DynamicStateMachine.changeTo is called.  
         * Use the word "ignore" in place of an alternative state to simply ignore changes to that state from this one.  
         * Include this stateGroup name to with this stateGroup's name to always reload this state, even when already in this state 
         * on changeTo calls.  Using a value of a different state will cause the first call to changeTo to enter this state, 
         * and the second to enter the alternative state.
         */
        changeMap: Dictionary<string>;

        /**
         * Called once when this state is entered, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        enter: ( callback: () => void ) => void;

        /**
         * Called once when this state is exited, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        exit: ( callback: () => void ) => void;

        /**
         * Sets the enter function to the one provided
         * @param func {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        setEnter: ( func: ( callback: () => {} ) => {} ) => void;

        /**
         * Sets the exit function to the one provided
         * @param func {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        setExit: ( func: ( callback: () => {} ) => {} ) => void;

        /**
         * Sets the update loop function to the one provided
         * @param func {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        setUpdate: ( func: ( dt: number ) => {} ) => void;

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        clone(): IDynamicState;
    }
}