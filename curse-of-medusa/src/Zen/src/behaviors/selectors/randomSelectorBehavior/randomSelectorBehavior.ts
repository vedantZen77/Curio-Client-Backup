/// <reference path="../baseSelectorBehavior.ts" />
module Zen {

    /**
     * A random selector.  When triggered it will return random ISelectableEntry object from its list.
     */
    export class RandomSelectorBehavior extends BaseSelectorBehavior {

        /**
         * The current total weight of every item in the selectionList
         */
        protected _totalWeight = 0;

        /**
         * When true, the same item cannot be selected twice in a row
         */
        protected _preventRepeatingSelections: boolean = false;

        /**
         * ItemKey of the last item that was selected from the selectionList
         */
        protected _lastSelectedItemKey: string;

        /**
         * Creates a new RandomSelectorBehaviorConfig using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: RandomSelectorBehaviorConfig ) {
            super( config );
            this._totalWeight = config.totalWeight;
            this._preventRepeatingSelections = config.preventRepeatingSelections;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._lastSelectedItemKey = undefined;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         * @returns RandomSelectorBehavior - new instance
         */
        public clone(): RandomSelectorBehavior {
            return new RandomSelectorBehavior( this._config as RandomSelectorBehaviorConfig );
        }

        /**
         * Selects an item from the selectionList randomly.
         * @returns ISelectableEntry - Selected items include the 'itemKey' property at a minimum.
         */
        protected makeSelection(): ISelectableEntry {
            let random = Math.random() * this._totalWeight;
            let selectedItem: ISelectableEntry;
            let index = 0;
            for ( let item of this._selectionList ) {
                if ( random <= item.threshold ) {
                    let selectedIndex = this.validateSelection( index, item.itemKey );
                    selectedItem = this._selectionList[selectedIndex];
                    break;
                }
                index++;
            }
            this._lastSelectedItemKey = selectedItem.itemKey;
            return selectedItem;
        }

        /**
         * Makes sure the selection is not a repeat of the last selection
         * @param index {number} - the index of the item that needs to be validated
         * @param itemKey {number} - the itemKey of the item that needs to be validated
         * @returns {number} - the index that should be selected now that it is validated
         */
        protected validateSelection( index: number, itemKey: string ): number {
            if ( !this._preventRepeatingSelections ) {
                return index;
            }
            if ( itemKey !== this._lastSelectedItemKey ) {
                return index;
            } else {
                let newIndex = index + 1;
                if ( newIndex >= this._selectionList.length ) {
                    newIndex = 0;
                }
                return newIndex;
            }
        }
    }
}