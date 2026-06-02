module Zen.GameServiceAdapter {

    /**
     * Class that is used to define current game state based on criteria as provided
     * in the ASF packet
     */
    export class ASFGameStateDefinition {

        /**
         * The game state ID that this definition represents
         */
        public stateId: string;

        /**
         * (Optional) The ASF Framework State value for this game state
         */
        public frameworkState?: number;

        /**
         * (Optional) The ASF Slot State value for this game state
         */
        public slotState?: number;

        /**
         * (Optional) The ASF Bonus Game State value for this game state
         */
        public bonusState?: number;

        /**
         * (Optional) The current reel set number for this game state
         */
        public reelSet?: string;

        /**
         * (Optional) The next reel set number for this game state
         */
        public nextReelSet?: string;

        /**
         * Dictionary of game substates
         */
        public gameSubstates: Dictionary<GameSubstate> = {};

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {
            if ( Utilities.exists( json.stateId ) ) {
                this.stateId = String( json.stateId );
            } else {
                throw new Error( "ASFClient.ASFGameStateDefinition : stateId is REQUIRED" );
            }

            if ( Utilities.exists( json.frameworkState ) ) {
                this.frameworkState = Number( json.frameworkState );
            }

            if ( Utilities.exists( json.slotState ) ) {
                this.slotState = Number( json.slotState );
            }

            if ( Utilities.exists( json.bonusState ) ) {
                this.bonusState = Number( json.bonusState );
            }

            if ( Utilities.exists( json.reelSet ) ) {
                this.reelSet = String( json.reelSet );
            }

            if ( Utilities.exists( json.nextReelSet ) ) {
                this.nextReelSet = String( json.nextReelSet );
            }

            if ( Utilities.exists( json.gameSubstates ) ) {
                this.gameSubstates = json.gameSubstates;
            }
        }

        /**
         * Compares this game state to collection of variables, return TRUE if it's a valid match
         * @param compareData The data to compare to
         */
        public isMatch( compareData: any ): boolean {
            if (
                ( this.frameworkState !== undefined ) &&
                ( compareData.frameworkState !== undefined ) &&
                ( this.frameworkState !== compareData.frameworkState )
            ) {
                return false;
            }

            if (
                ( this.slotState !== undefined ) &&
                ( compareData.slotState !== undefined ) &&
                ( this.slotState !== compareData.slotState )
            ) {
                return false;
            }

            if (
                ( this.bonusState !== undefined ) &&
                ( compareData.bonusState !== undefined ) &&
                ( this.bonusState !== compareData.bonusState )
            ) {
                return false;
            }

            if (
                ( this.reelSet !== undefined ) &&
                ( compareData.reelSet !== undefined ) &&
                ( this.reelSet !== compareData.reelSet )
            ) {
                return false;
            }

            if (
                ( this.nextReelSet !== undefined ) &&
                ( compareData.nextReelSet !== undefined ) &&
                ( this.nextReelSet !== compareData.nextReelSet )
            ) {
                return false;
            }

            return true;
        }
    }
}