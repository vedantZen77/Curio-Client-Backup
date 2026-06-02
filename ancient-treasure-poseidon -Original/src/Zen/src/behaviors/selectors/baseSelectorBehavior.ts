module Zen {

    /**
     * The base class for selectors that choose an item from an array of ISelectableItems.
     */
    export abstract class BaseSelectorBehavior extends Zen.BaseBehavior {

        /**
         * Array of all items that can be selected from
         */
        protected _selectionList: ISelectableEntry[] = [];

        /**
         * Cast reference to the configs for this behavior
         */
        protected _selectorConfig: BaseSelectorBehaviorConfig;

        /**
         * Creates a new selector behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BaseSelectorBehaviorConfig ) {
            super( config );
            this._selectorConfig = config as BaseSelectorBehaviorConfig;
            this._selectionList = ArrayUtilities.clone( this._selectorConfig.selectionList );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._selectorConfig = undefined;
            this._selectionList.length = 0;
            super.destroy();
        }

        /**
         * Requests a selection be made and returns the selected  if all conditions are met.
         * @param ignoreConditionals {boolean} - when true the conditions check is not made. Defaults to false
         */
        public trigger( ignoreConditionals: boolean = false ): ISelectableEntry {
            let hasConditions: boolean = Utilities.exists( this._selectorConfig.triggerConditions );
            if ( ignoreConditionals || !hasConditions ) {
                return this.makeSelection();
            }

            let conditionsPassed: boolean = this._selectorConfig.triggerConditions.evaluate();
            if ( conditionsPassed ) {
                return this.makeSelection();
            } else {
                return undefined;
            }
        }

        /**
         * Selects an item from the selectionList.
         * @returns ISelectableEntry - Selected items include the 'itemKey' property at a minimum.
         */
        protected abstract makeSelection(): ISelectableEntry;
    }
}