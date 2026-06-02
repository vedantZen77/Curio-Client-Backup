module Zen {

    /**
     * Represents a renderer factory which is used to create a renderer from configuration.
     */
    export interface IRendererFactory {

        /**
         * Gets a renderer which is loaded by this factory.
         */
        getRenderer(): IRenderer;
    }
}