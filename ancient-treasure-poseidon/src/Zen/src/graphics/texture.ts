/// <reference path="../../interfaces/graphics/ITexture.ts" />
module Zen {

    /**
     * A type that represents a dictionary of Texture references by thier name intended for 
     * use by dynamic textures such as RenderTexture.
     */
    export type TextureDictionary = Dictionary<ITexture>;
}
