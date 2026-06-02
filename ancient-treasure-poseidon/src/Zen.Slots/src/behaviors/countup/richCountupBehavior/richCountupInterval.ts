module Zen.Slots {

    /**
     * Used to store the information for each interval
     */
    export class RichCountupInterval {

        /**
         *  The id of this interval
         */
        protected readonly _id: number;

        /**
         * The start value for this interval
         */
        protected readonly _start: number;

        /**
         * The ending value for this interval
         */
        protected readonly _end: number;

        /**
         * An amount to remove from both the start and end values to adjust them
         * for the rich countups internal adjustments (i.e. reducing start value
         * from the target and then adding start when text gets updated)).
         */
        protected readonly _offset: number;

        /**
         * Create the interval
         */
        public constructor( id: number, start: number, end: number, offset: number = 0 ) {
            this._id = id;
            this._start = start;
            this._end = end;
            this._offset = offset;
        }

        /**
         * Get the id of this interval
         */
        public getId(): number {
            return this._id;
        }

        /**
         * Get the start value for this interval
         */
        public getStart(): number {
            return this._start - this._offset;
        }

        /**
         * Get the end value for this interval
         */
        public getEnd(): number {
            return this._end - this._offset;
        }
    }
}