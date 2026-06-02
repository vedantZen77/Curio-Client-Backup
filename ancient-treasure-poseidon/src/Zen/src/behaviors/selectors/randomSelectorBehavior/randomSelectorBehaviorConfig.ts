/// <reference path="../baseSelectorBehaviorConfig.ts" />
module Zen {

    /**
     * Represents the configuration for a RandomSelectorBehavior behavior.
     */
    export class RandomSelectorBehaviorConfig extends BaseSelectorBehaviorConfig {

        /**
         * The total weight of every item in the selectionList
         */
        public totalWeight: number = 0;

        /**
         * The total weight of every item in the selectionList
         */
        public preventRepeatingSelections: boolean = false;

        /**
         * Call this and provide a json to populate this objects data.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.preventRepeatingSelections = jsonConfiguration.preventRepeatingSelections;
            for ( let item of this.selectionList ) {
                if ( !item.weight ) {
                    item.weight = 1;
                }
            }
            this.calculateThresholds();
        }

        /**
         * Call this to populate this configs data using parameters.
         * @param name {string} - the unique name of this selector.
         * @param selectionList {ISelectableEntry[]} - an array of objects that include 'itemKey','weight' and 'threshold' properties.
         * @param triggerConditions - {IConditionalDefinition} - a definition of a full Zen.Conditional which must pass evaluation.
         * @param preventRepeatingSelections {boolean} - when true the same item can not be selected twice in a row, defaults to false.
         */
        public populateFromParameters( name: string, selectionList: ISelectableEntry[],
            triggerConditions: IConditionalDefinition, preventRepeatingSelections?: boolean ): void {
            super.populateFromParameters( name, selectionList, triggerConditions );

            this.preventRepeatingSelections = preventRepeatingSelections;
            for ( let item of this.selectionList ) {
                if ( !item.weight ) {
                    item.weight = 1;
                }
            }
            this.calculateThresholds();
        }

        /**
         * Create an instance of a behavior using this config and return it
         */
        public createSelector(): BaseSelectorBehavior {
            return new RandomSelectorBehavior( this );
        }

        /**
         * Recalculates the selection thresholds on all items in the availableSelections
         */
        private calculateThresholds(): void {
            let currentWeight = 0.0;
            for ( let item of this.selectionList ) {
                item.threshold = currentWeight + item.weight;
                currentWeight = item.threshold;
            }
            this.totalWeight = currentWeight;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( RandomSelectorBehaviorConfig, RandomSelectorBehavior, "randomSelector" ) );
}