module Zen {

    /**
     * This is used to load a sprite sheet/atlas.
     */
    export class PixiSpriteSheet implements ISpriteSheet {

        /**
         * The name of the spritesheet
         */
        public assetName: string;

        /**
         * The frame IDs of the sprite animation
         */
        public frameIds: string[];

        /**
         * @param assetName - The name of the spritesheet
         * @param frameIds - The frame IDs of the spritesheet
         */
        public constructor( assetName: string, frameIds?: string[] ) {
            this.assetName = assetName;
            this.frameIds = frameIds;
        }

        /**
         * Returns a specific frame
         * @param frameId - The id of the frame ot be retrieved
         */
        public getFrame( frameId: string ): ITexture {
            return PixiTexture.fromFrame( frameId );
        }

        /**
         *  Returns null (?)
         */
        public get internalData(): object {
            return null;
        }
        /**
         * Destroys the spritesheet. CURRENTLY NOT IMPLEMENTED
         */
        public destroy() {
            // $dbg=zenDiagnostics.log("SpriteSheet.destroy()");
        }
    }
}