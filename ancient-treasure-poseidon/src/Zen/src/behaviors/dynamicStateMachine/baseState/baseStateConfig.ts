module Zen {

    /**
     * The configuration class for BaseState.
     */
    export class BaseStateConfig extends Zen.BaseBehaviorConfig {

        /**
         * The name of this behavior. Required.
         */
        public name: string;

        /**
         * The name of the state this instance runs during, defaults to property "local" if not given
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
        public changeMap: Dictionary<string> = null;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.stateName === undefined ) {
                this.stateName = this.name;
            } else {
                this.stateName = jsonConfiguration.stateName;
            }

            if ( jsonConfiguration.changeMap !== undefined ) {
                this.changeMap = jsonConfiguration.changeMap;
                for ( let state in this.changeMap ) {
                    if ( state === this.stateName && this.changeMap[state] === "ignore" ) {
                        throw new Error( "This state " + this.name + " will ignore changeTo calls to itself by default, " +
                                         "it should not be mapped to 'ignore'" );
                    } else if ( this.changeMap[state] === state ) {
                        throw new Error( "State:" + this.name + "ChangeMap state " + state + " should not redirect to itself." );
                    }
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( BaseStateConfig, BaseState, "state" ) );
}