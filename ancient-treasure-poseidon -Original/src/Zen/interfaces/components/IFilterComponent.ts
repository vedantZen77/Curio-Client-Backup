module Zen {

    /**
     * Represents a filter component.
     */
    export interface IFilterComponent extends IComponent {

        /**
         * The underlying filter object.
         */
        filter: IFilter;
    }
}