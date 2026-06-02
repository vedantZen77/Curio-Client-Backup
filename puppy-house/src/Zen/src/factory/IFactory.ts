module Zen {

    /**
     * Represents a factory used to create objects.
     */
    export interface IFactory {

        /** Creates the instance of the type associated with this factory. */
        createInstance(): IFactoryProduct;
    }

}