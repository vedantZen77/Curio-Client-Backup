module Zen {

    /**
     * Represents the configuration for a BaseSelectorBehavior behavior.
     */
    export abstract class BaseSelectorBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Array of all items that can be selected from
         */
        public selectionList: ISelectableEntry[] = [];

        /**
         * The conditions which should be evaluated before triggering a selection.
         */
        public triggerConditions: Conditional;

        /**
         * Call this and provide a json populate this objects data.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // selectionList
            if ( !Utilities.exists( jsonConfiguration.selectionList ) ) {
                throw new Zen.MissingConfigFieldError( this, this.name, "selectionList",
                    "Selection lists should be an array of objects with a 'weight' and 'name' defined." );
            }
            this.selectionList = ArrayUtilities.clone( jsonConfiguration.selectionList );

            // triggerConditions
            if ( Utilities.exists( jsonConfiguration.triggerConditions ) ) {
                this.triggerConditions = new Conditional( jsonConfiguration.triggerConditions );
            }
        }

        /**
         * Call this to populate this configs data using parameters.
         * @param name {string} - the unique name of this selector
         * @param selectionList {ISelectableEntry[]} - an array of objects that include 'itemKey','weight' and 'threshold' properties
         * @param triggerConditions - {Dictionary<string>} - a dictionary of data manager properties and what they must be for the selector to return a value
         */
        public populateFromParameters( name: string, selectionList: ISelectableEntry[], triggerConditions: IConditionalDefinition ): void {
            this.name = name;
            this.selectionList = ArrayUtilities.clone( selectionList );
            if ( Utilities.exists( triggerConditions ) ) {
                this.triggerConditions = new Conditional( triggerConditions );
            }
        }

        /**
         * Create an instance of a behavior using this config
         */
        public abstract createSelector(): BaseSelectorBehavior;
    }
}