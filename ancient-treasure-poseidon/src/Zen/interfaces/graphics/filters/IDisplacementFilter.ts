module Zen {

    /**
     * A specialized displacement map filter which contains a reference to a texture.
     */
    export interface IDisplacementFilter extends IFilter {

        /**
         * The map used for this filter.
         */
        map: ITexture;
    }
}