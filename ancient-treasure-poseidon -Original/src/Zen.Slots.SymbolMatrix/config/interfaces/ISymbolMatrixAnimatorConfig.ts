module Zen.Slots {

    /**
     * Configuration for SymbolMatrixAnimator
     */
    export interface ISymbolMatrixAnimatorConfig extends Zen.IFactoryProduct {

        /**
         * Name of the animator.
         */
        name: string;

        /**
         * Animator type definition, the factory product type.
         */
        type: string;

        /**
         * Populates the configuration from json.
         * @param jsonConfiguration 
         */
        populateFromJson( jsonConfiguration: any ): void;
    }

}