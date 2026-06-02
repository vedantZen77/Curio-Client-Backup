module Zen.Slots {

    /**
     * A simple data structure that represents the contents of an individual
     * cell within a CascadingGrid.
     */
    export class CascadingGridCell {
        private static _numInstances: number = 0;

        private _isFilled: boolean;

        /**
         * The unique numeric id of this cell.
         */
        public id: number;

        /**
         * Creates an instance of a CascadingGridCell.
         * @param key
         */
        public constructor( filled: boolean ) {
            this.id = CascadingGridCell._numInstances++;
            this._isFilled = filled;
        }

        /**
         * True if this cell represents a filled cell.
         */
        public get isFilled(): boolean {
            return this._isFilled;
        }

        /**
         * True if this cell represents an empty cell.
         */
        public get isEmpty(): boolean {
            return !this._isFilled;
        }

        /**
         * Sets this cell as filled.
         */
        public fill(): CascadingGridCell {
            this._isFilled = true;
            return this;
        }

        /**
         * Sets this cell as empty.
         */
        public empty(): CascadingGridCell {
            this._isFilled = false;
            return this;
        }

    }
}