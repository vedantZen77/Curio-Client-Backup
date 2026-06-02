module Zen.Slots {

    /**
     * An object containing information about auto play spins.
     */
    export class AutoPlaySpinInfo {

        private _totalSpins: number;
        private _completedSpins: number;

        /**
         * Creates an object containing information about auto play spins.
         * @param totalSpins The total amount of spins.
         * @param completedSpins The number of spins completed.
         */
        public constructor( totalSpins: number, completedSpins: number ) {
            this._totalSpins = totalSpins;
            this._completedSpins = completedSpins;
        }

        /**
         * The total amount of spins.
         */
        public get totalSpins(): number {
            return this._totalSpins;
        }

        /**
         * The number of spins completed.
         */
        public get completedSpins(): number {
            return this._completedSpins;
        }
    }
}