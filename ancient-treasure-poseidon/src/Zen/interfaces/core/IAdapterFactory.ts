module Zen {

    /**
     * Represents a factory for adapter-specific objects.
     */
    export interface IAdapterFactory {

        /**
         * The name of the type constructed by this factory.
         */
        readonly typeName: string;

        /**
         * Constructs an adapter object using the given parameters if required.
         * @param params Optional parameters passed during construction. May be required by implementing class.
         */
        construct( ...params: any[] ): IAdapterObject;
    }
}