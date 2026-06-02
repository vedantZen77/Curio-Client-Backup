/// <reference path="../randomSelectorBehavior/randomSelectorBehavior.ts" />
module Zen {

    /**
     * A distributed random selector.  When triggered it will return random ISelectableEntry object from its list and 
     * will not return that item again until all other items have also been selected.
     */
    export class DistributedRandomSelectorBehavior extends RandomSelectorBehavior {

        /**
         * Creates a DistributedRandomSelectorBehavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DistributedRandomSelectorBehaviorConfig ) {
            super( config );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         * @returns DistributedRandomSelectorBehavior - new instance
         */
        public clone(): DistributedRandomSelectorBehavior {
            return new DistributedRandomSelectorBehavior( this._config as DistributedRandomSelectorBehaviorConfig );
        }

        /**
         * Selects an item from the selectionList randomly, ensuring all options are selected before repeating.
         * @returns ISelectableEntry - Selected items include the 'itemKey' property at a minimum.
         */
        protected makeSelection(): ISelectableEntry {
            let random = Math.random() * this._totalWeight;
            let selectedItem: ISelectableEntry;
            let index = 0;
            for ( let item of this._selectionList ) {
                if ( random <= item.threshold ) {
                    const selectedIndex = this.validateSelection( index, item.itemKey );
                    selectedItem = this._selectionList[selectedIndex];
                    this._selectionList.splice( selectedIndex, 1 );
                    break;
                } else {
                    index++;
                }
            }
            if ( this._selectionList.length === 0 ) {
                this.resetAvailableSelections();
            }
            this.calculateThresholds();
            return selectedItem;
        }

        /**
         * Repopulates the _selectionList list with the content of _defaultSelections
         */
        private resetAvailableSelections(): void {
            this._selectionList = ArrayUtilities.clone( this._selectorConfig.selectionList );
        }

        /**
         * Recalculates the selection thresholds on all items in the availableSelections
         */
        private calculateThresholds(): void {
            let currentWeight = 0.0;
            for ( let item of this._selectionList ) {
                item.threshold = currentWeight + item.weight;
                currentWeight = item.threshold;
            }
            this._totalWeight = currentWeight;
        }
    }
}