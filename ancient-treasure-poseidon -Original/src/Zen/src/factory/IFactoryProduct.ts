module Zen {

    /**
     * Represents an interface for objects to be created via the Zen.Factory.
     * Provides a method to apply custom parameters.
     */
    export interface IFactoryProduct {

        /**
         * The string representation of this object's type.
         */
        readonly type: string;

        /**
         * Applies the provided parameters to this product.
         * @param params The parameters to be applied.
         */
        applyParams( params: any ): void;
    }
}