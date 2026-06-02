module Zen.GameServiceAdapter {

    /**
     * Class that is used to define current game state based on criteria as provided
     * in the Anvil packet
     */
    export class AnvilGameStateDefinition extends ASFGameStateDefinition {
 
        /**
         * TRUE if there are were any free spins anywhere, regardless of if any are remaining or not
         *
         * This is necessary for cases such as a pick feature triggered on the last free spins; even though the
         * freeSpinsRemaining is zero, there were still free spins *somewhere*.
        */
       public hasFreeSpinsAnywhere: boolean;

       /**
        * TRUE if there are any free spins remaining in any feature
        *
        * This will be compared against the freeSpinsRemaining value of any stage which has any freeSpinsAwarded. This
        * is required because of how Anvil's stages work; if a sub-feature like a bonus or wheel is triggered on the
        * last spin of free spins, the "currentStage" will be the bonus while the "nextStage" will be the base game.
        *
        * This can be used to differentiate a bonus completed in base game with one completed on the final free
        * spin despite those scenarios having the same current & next stage by checking that there was an active stage
        * with free spins awarded which has none remaining.
        *
        * This is backward compatible with the pre-existing "freeSpinsRemaining" property.
        */
       public hasFreeSpinsRemaining: boolean;

        /**
         * Any specific stage properties to be used to compare gameState.
         * Will be used to do a deep Utilities.isMatch with generated compareData
         */
        public stageProperties: any;
        
        /**
         * The current stage
         */
        public currentStage: string;

        /**
         * The next stage
         */
        public nextStage: string;


        /**
         * Compares this game state to collection of variables, return TRUE if it's a valid match
         * @param compareData The data to compare to
         */
        public isMatch(compareData: any): boolean {
            if (!this.matchCurrentStage(compareData)) return false;
            if (!this.matchNextStage(compareData)) return false;
            if (!this.matchHasFreeSpinsAnywhere(compareData)) return false;
            if (!this.matchHasFreeSpinsRemaining(compareData)) return false;
            if (!this.matchStageProperties(compareData)) return false;
            return super.isMatch(compareData);
        }

        private matchCurrentStage(compareData: any): boolean {
            if (
                (this.currentStage !== undefined) &&
                (compareData.currentStage !== undefined) &&
                (this.currentStage !== compareData.currentStage)
            ) {
                return false;
            }
            return true;
        }

        private matchNextStage(compareData: any): boolean {
            if (
                (this.nextStage !== undefined) &&
                (compareData.nextStage !== undefined) &&
                (this.nextStage !== compareData.nextStage)
            ) {
                return false;
            }
            return true;
        }

        private matchHasFreeSpinsAnywhere(compareData: any): boolean {
            if (this.hasFreeSpinsAnywhere !== undefined) {
                const hasAny = ((compareData.freeSpinsRemaining > 0) || (compareData.freeSpinsAwarded > 0));
                if (this.hasFreeSpinsAnywhere !== hasAny) {
                    return false;
                }
            }
            return true;
        }

        private matchHasFreeSpinsRemaining(compareData: any): boolean {
            if (
                (this.hasFreeSpinsRemaining !== undefined) &&
                (
                    (compareData.freeSpinsRemaining === undefined) ||
                    (this.hasFreeSpinsRemaining !== (compareData.freeSpinsRemaining > 0))
                )
            ) {
                return false;
            }
            return true;
        }

        private matchStageProperties(compareData: any): boolean {
            if ((this.stageProperties !== undefined) && !Zen.Utilities.isMatch(this.stageProperties, compareData.stages)) {
                return false;
            }
            return true;
        }

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {
            super.configureFromJSON( json );

            if ( Utilities.exists( json.currentStage ) ) {
                this.currentStage = String( json.currentStage );
            }

            if ( Utilities.exists( json.nextStage ) ) {
                this.nextStage = String( json.nextStage );
            }

            if ( Utilities.exists( json.freeSpinsRemaining ) ) {
                // Backward compatibility
                this.hasFreeSpinsRemaining = ( Number( json.freeSpinsRemaining ) > 0 );
            } else if ( Utilities.exists( json.hasFreeSpinsRemaining ) ) {
                this.hasFreeSpinsRemaining = Boolean( json.hasFreeSpinsRemaining );
            }

            if ( Utilities.exists( json.hasFreeSpinsAnywhere ) ) {
                this.hasFreeSpinsAnywhere = Boolean( json.hasFreeSpinsAnywhere );
            }

            if ( Utilities.exists( json.stageProperties ) ) {
                this.stageProperties = json.stageProperties;
            }
        }
    }
}