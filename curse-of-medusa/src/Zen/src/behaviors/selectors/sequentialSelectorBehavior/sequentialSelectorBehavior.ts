module Zen {

    /**
     * A sequential selector. When triggered it will return the next ISelectableEntry object from its list in order, starting with index 0.
     */
    export class SequentialSelectorBehavior extends BaseSelectorBehavior {

        /**
         * Index of the last item that was selected from the selectionList
         */
        protected _lastIndexSelected: number = -1;

        /**
         * Creates a new SequentialSelectorBehavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BaseSelectorBehaviorConfig ) {
            super( config );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         * @returns SequentialSelectorBehavior - new instance
         */
        public clone(): SequentialSelectorBehavior {
            return new SequentialSelectorBehavior( this._config as SequentialSelectorBehaviorConfig );
        }

        /**
         * Selects an item from the selectionList in sequence.
         * @returns ISelectableEntry - Selected items include the 'itemKey' property at a minimum.
         */
        protected makeSelection(): ISelectableEntry {
            this._lastIndexSelected++;
            if ( this._lastIndexSelected > this._selectionList.length - 1 ) {
                this._lastIndexSelected = 0;
            }
            return this._selectionList[this._lastIndexSelected];
        }
    }
}