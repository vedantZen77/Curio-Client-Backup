module Zen.GameServiceAdapter {

    /**
     * Represents a single free spins choice option
     */
    export class AnvilFreeSpinsChoiceOption {

        /**
         * The option index/ID
         */
        public index: number;

        /**
         * The number of free spins for this option
         */
        public freeSpins: number;

        /**
         * The multiplier value for this option
         */
        public multiplier: number;

        /**
         * Additional option metadata
         */
        public metadata: any;

        /**
         * Parse the option data from the packet
         * @param optionData The option data from the packet
         */
        public parse(optionData: any): void {
            if (Utilities.exists(optionData.attributes)) {
                this.index = Utilities.exists(optionData.attributes.index)
                    ? parseInt(optionData.attributes.index, 10)
                    : parseInt(optionData.attributes.id, 10);
                
                this.freeSpins = Utilities.exists(optionData.attributes.freeSpins)
                    ? parseInt(optionData.attributes.freeSpins, 10)
                    : parseInt(optionData.attributes.freeGames, 10);
                
                this.multiplier = Utilities.exists(optionData.attributes.multiplier)
                    ? parseFloat(optionData.attributes.multiplier)
                    : 1.0;
            }

            // Store any additional metadata
            this.metadata = optionData;
        }
    }
}

