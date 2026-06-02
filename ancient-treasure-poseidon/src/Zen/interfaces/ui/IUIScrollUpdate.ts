module Zen {

    /**
     * Information about a UIPanel's scroll update.
     */
    export interface IUIScrollUpdate {

        /**
         * Name of the UIPanel which performed a scroll update.
         */
        name: string;

        /**
         * Current horizontal percent scrolled.
         */
        percentH: number;

        /**
         * Current vertical percent scrolled.
         */
        percentV: number;
    }
}