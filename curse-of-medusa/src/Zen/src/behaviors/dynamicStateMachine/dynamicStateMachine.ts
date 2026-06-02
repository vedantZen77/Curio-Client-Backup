/// <reference path="../baseBehavior.ts" />
/// <reference path="../../message/message.ts" />
module Zen {

    /**
     * A behavior that listens for configured messages about states and changes state accordingly.  
     * Holds the static global state status and changeState method,
     * and can be used as instances of specific state machines belonging to a global state group.
     */
    export class DynamicStateMachine extends Zen.BaseBehavior {

        /**
         * The state machine will not change to the provided state if it is set to ignore in the change map for the current state
         */
        public static readonly IGNORE: string = "ignore";

        /**
         * Stores the name of which state is currently running globally for each state machine grouping
         */
        private static _stateMachineGroups: Dictionary<string> = {};

        /**
         * The name of the global state machine group that this instance of DynamicStateMachine is a member of
         */
        private _stateMachineGroupCode: string;

        /**
         * list of states this machine can run in by stateName taken from the config
         */
        protected _states: string[] = [];

        /**
         * A collection of references to the states that this machine can run in that this machine is linked to
         */
        protected _linkedStates: Dictionary<IDynamicState> = {};

        /**
         * The state that this instance of DynamicStateMachine is currently running in
         */
        protected _currentState: string = null;

        /**
         * Returns the current state of this state machine instance
         */
        public get currentState(): string {
            return this._currentState;
        }

        /**
         * Returns a reference list to all linked state objects
         */
        public get linkedStates(): Dictionary<IDynamicState> {
            return this._linkedStates;
        }

        /**
         * Returns a list of all states this local state machine instance holds
         */
        public get states(): string[] {
            return this._states;
        }

        /**
         * Creates a new instance of a DynamicStateMachine
         * @param config The configuration to use for this behavior
         */
        public constructor( config: DynamicStateMachineConfig ) {
            super( config );
            this._states = config.states;
            this._stateMachineGroupCode = config.stateGroupMessageCode;

            // Create local state machine message subscription
            this.subscribe( this._stateMachineGroupCode, this.onChangeStateMessage.bind( this ) );
        }

        /**
         * Releases resources held by this behavior
         */
        public destroy(): void {
            super.destroy();

            // Unsubscribe from messages.
            for ( let state in this._linkedStates ) {
                if ( state ) {
                    this._linkedStates[state].destroy();
                    delete this._linkedStates[state];
                }
            }
            this._linkedStates = undefined;
            this._states = undefined;
            this._currentState = undefined;
        }

        /**
         * Call to find the current global state of the provided state machine group, throws warning if not such group is found
         * @param stateGroup {string} - the name of the global state machine to find the current state of
         */
        public static getStateOf( stateGroup: string ): string {
            if ( !Utilities.exists( DynamicStateMachine._stateMachineGroups[stateGroup] ) ) {
                zenDiagnostics.warn( "There is no dynamic state machine group called " + stateGroup + "." );
                return undefined;
            }
            return DynamicStateMachine.getGroupState( stateGroup );
        }

        /**
         * Call to set up a global state machine group with a specific starting state before any instances have been added
         * @param stateMachineGroup {string} - name of the state group to set up
         * @param startingState {string} - name of the state to begin running in
         */
        public static setStartingState( stateMachineGroup: string, startingState: string ): void {
            let groupState = DynamicStateMachine._stateMachineGroups[stateMachineGroup];
            if ( !Utilities.exists( groupState ) ) {
                DynamicStateMachine.setGroupState( stateMachineGroup, startingState );
            } else {
                throw new Error( "DSM: The stateMachineGroup " + stateMachineGroup + " has already been started in state " +
                    groupState + ", and thus can not be changed to" + startingState + ". " );
            }
        }

        /**
         * Internally used to set the state of the stateMachineGroup
         * @param stateMachineGroup {string} - name of the state group to set up
         * @param newState {string} - name of the state now running
         */
        private static setGroupState( stateMachineGroup: string, newState: string ): void {
            DynamicStateMachine._stateMachineGroups[stateMachineGroup] = newState;
        }

        /**
         * Internally used to get the state of the stateMachineGroup
         * @param stateMachineGroup {string} - name of the state group to set up
         * @param newState {string} - name of the state now running
         */
        private static getGroupState( stateMachineGroup: string ): string {
            return DynamicStateMachine._stateMachineGroups[stateMachineGroup];
        }

        /**
         * Performs initialization and linking routines on this behavior
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of state behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Link states to this local DynamicStateMachine instance.
            let firstStateName: string;
            for ( let state of this._states ) {
                if ( state ) {
                    if ( !Utilities.exists( behaviors[state] ) ) {
                        throw new Error( "SM - State '" + state + "' failed to link because it does not exist." );
                    }

                    let behavior = behaviors[state].clone() as IDynamicState;
                    behavior.initialize( this.owner, components, behaviors, "StateMachine" );

                    if ( !Utilities.exists( firstStateName ) ) {
                        firstStateName = behavior.stateName;
                    }

                    if ( !Utilities.exists( this._linkedStates[behavior.stateName] ) ) {
                        this._linkedStates[behavior.stateName] = behavior;
                    } else {
                        throw new Error( "SM:" + this.name + " - Failed to add " + behavior.name +
                            " to the state list because another state is registered as " + behavior.stateName );
                    }
                }
            }

            // Find the current state of the configured stateMachineGroup
            let stateMachineGroup = DynamicStateMachine.getGroupState( this._stateMachineGroupCode );

            // Register a new state machine group if needed 
            if ( !Utilities.exists( stateMachineGroup ) ) {
                this._currentState = firstStateName;
                DynamicStateMachine.setStartingState( this._stateMachineGroupCode, firstStateName );
            } else {

                // Sync self with existing group
                this._currentState = DynamicStateMachine.getStateOf( this._stateMachineGroupCode );
                if ( !Utilities.exists( this._linkedStates[this._currentState] ) ) {
                    zenDiagnostics.warn( "SM:" + this.name + " - does not have a state instance with a stateName of " + this._currentState +
                        " to change to, so it is going to enter its first state instead: " + firstStateName );
                    this._currentState = firstStateName;
                }
            }

            // Enter the current state
            this._linkedStates[this._currentState].enter( () => {
                this.isActive = true;
            } );
        }

        /**
         * Message handler, locally accepts a state change messages from the global 
         * @param msg {IMessage} - with a parcel containing additional parameters
         *   msg.parcel.newState {string} - name of the state to change to
         *   msg.parcel.forceReentry {boolean} - defaults to false.  When set to true, even if the state group is already in the newState, 
         *   this state machine will exit and enter the state again regardless of state settings 
         *   msg.parcel.ignoreReentry {boolean} - defaults to true.  When set to true, if the state group is already in the newState it will
         *   not change change state and not attempt to reenter the current state, regardless of state settings
         */
        public onChangeStateMessage( msg: IMessage ): boolean {
            if ( Utilities.exists( msg.parcel.newState ) ) {
                this.processChangeState( msg.parcel.newState, msg.parcel.forceReentry, msg.parcel.ignoreReentry );
            } else {
                zenDiagnostics.error( "DynamicStateMachine: " + this.name + "  onChangeStateMessage - Parcel must include a 'newState' property", msg.parcel );
            }
            return true;
        }

        /**
         * Changes the current state and updates the global state to match 
         * @param newState {string} - name of the state to change to
         * @param forceReentry {boolean} - defaults to false.  When set to true, even if the state group is already in the newState, 
         * this state machine will exit and enter the state again regardless of state settings 
         * @param ignoreReentry {boolean} - defaults to true.  When set to true, if the state group is already in the newState it will
         * not change change state and not attempt to reenter the current state, regardless of state settings
         */
        public processChangeState( newState: string, forceReentry: boolean = false, ignoreReentry: boolean = true ): void {

            // Only change state if states are different, forceReentry is true or ignoreReentry is false
            if ( this._currentState !== newState || forceReentry || ignoreReentry ) {

                // Update the state group's current state
                DynamicStateMachine.setGroupState( this._stateMachineGroupCode, newState );
                this.changeLocalState( newState, forceReentry );
            }
        }

        /**
         * Call to change the state of this local state machine instance to the one provided without effecting the rest of the 
         * stateMachineGroup
         * @param stateName {string} - the stateName of the state to change to
         * @param forceReentry {boolean} - defaults to false.  When set to true, even if the state group is already in the newState, 
         *   this state machine will exit and enter the state again regardless of state settings 
         */
        public changeLocalState( stateName: string, forceReentry: boolean = false ): void {

            // Short circut advanced state settings (changeMap) if...
            let changeMap = this._linkedStates[this._currentState].changeMap;

            // ...there is no change map
            if ( Utilities.exists( changeMap ) && Utilities.exists( changeMap[stateName] ) ) {

                // ...the map is set to ignore for the change that has been requested.
                if ( changeMap[stateName] === DynamicStateMachine.IGNORE ) {
                    return;
                }

                // If a state's changeMap includes itself and maps to itself, it forces reentry locally. 
                let changeToCurrentState = ( this._currentState === stateName );
                let changeMapToSelf = ( changeMap[stateName] === stateName );
                if ( !forceReentry && changeToCurrentState && changeMapToSelf ) {
                    forceReentry = true;
                }

                // Divert to the state dictated by the change map
                stateName = changeMap[stateName];
            }

            // Short circut if this machine lacks the provided state (after change map check)
            if ( !this._linkedStates[stateName] ) {
                return;
            }

            // Change to the desired state
            if ( stateName !== this._currentState || forceReentry ) {
                this.isActive = false;
                this._linkedStates[this._currentState].exit( () => {

                    this._currentState = stateName;
                    this._linkedStates[this._currentState].enter( () => {

                        this.isActive = true;
                    } );
                } );
            }
        }

        /**
         * Call to add a dynamically generated state instance to this local DynamicStateMachine instance
         * @param state {IDynamicState} - a freshly generated and configured instance of a state (see IDynamicState)
         */
        public addState( state: IDynamicState ): void {
            if ( Utilities.exists( this._linkedStates[state.stateName] ) ) {
                this._linkedStates[state.stateName] = state;
            } else {
                throw new Error( "SM:" + this.name + " Failed to add " + state.name +
                    " to the state list because another state is already registered with the same stateName" + state.stateName +
                    ". A single state machine can not run multiple states of the same kind." );
            }
            state.initialize( this.owner, {}, {} );
        }

        /**
         * Performs operations required before the first update on self and any states.
         */
        public preupdate(): void {
            super.preupdate();
            for ( let state in this._linkedStates ) {
                if ( state ) {
                    this._linkedStates[state].preupdate();
                }
            }
        }

        /**
         * Performs update routines on this behavior
         * @param dt {number} - The delta time in milliseconds since the last frame
         */
        public update( dt: number ): void {
            this._linkedStates[this._currentState].update( dt );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration
         */
        public clone(): Zen.IBehavior {
            return new DynamicStateMachine( this._config as DynamicStateMachineConfig );
        }
    }
}