module Zen {

    /**
     * PixiTexture is a class that encapsulates a graphical resource within a Zen game. Sprites and many other graphical
     * objects that can be rendered make use of this class.
     */
    export class PixiTexture implements ITexture {

        /**
         * Contains a collection of PixiTexture instance references by name -- used for config access to rendered and dynamic textures.
         */
        public static namedTextures: TextureDictionary = {};

        // TODO: Make this more generic at the Zen.Texture level by having it inherit from a new
        // PixiTexture or ThreeTexture class using a selector or DI once 3D is added.

        private _pixiTexture: PIXI.Texture;

        /**
         * Helper function that creates a base texture from the base texture of another texture.
         * This is usefull when textures are generated rather than originating from a file source.
         * (Such as when a texture is created from a rendering).
         * @param texture {Texture} - The existing PixiTexture.  It's base texture will be used to create this new texture.
         * @returns {ITexture} - The new PixiTexture.
         */
        public static fromTextureBase( texture: PixiTexture ): ITexture {

            let tx = new PixiTexture();
            tx._pixiTexture = PIXI.Texture.from( texture._pixiTexture.baseTexture );
            return tx;
        }

        /**
         * Helper function that creates a base texture from the given image url.
         * If the image is not in the base texture cache it will be created and loaded.
         * @param assetPath {string} - The path to the image url used to create the texture
         * @returns {ITexture} - The new PixiTexture
         */
        public static fromImage( assetPath: string ): ITexture {

            let tx = new PixiTexture();
            tx._pixiTexture = PIXI.Texture.fromImage( assetPath );
            return tx;
        }

        /**
         * Helper function that creates a base texture from a named mapping (dictionary) of textures.
         * This is useful when the PixiTexture instance reference exists in a dictionary of uniquely named
         * textures such as that used for RenderTextures. TilingSprites use this when a tiling version
         * of a sprite is needed that also has a requirement of being from a generated texture base.
         * @param textureName the string name of the texture as it appears in the PixiTexture map namedTextures
         */
        public static fromNamedTexture( textureName: string ): ITexture {

            if ( !textureName || !PixiTexture.namedTextures[textureName] ) {
                throw new Error( "Texture:fromNamedTexture requires a valid texture name. '" + textureName + "' does not exist as a named texture instance." );
            }
            let tx = new PixiTexture();
            tx._pixiTexture = PIXI.Texture.from( ( PixiTexture.namedTextures[textureName] as PixiTexture )._pixiTexture.baseTexture );
            return tx;
        }

        /**
         * Helper function that creates a sprite that will contain a texture from the PixiTextureCache based on the frameId
         * The frame ids are created when a PixiTexture packer file has been loaded
         * Used by SpriteComponent, TilingSpriteComponent, SpriteSheet and other PixiTexture methods
         * @param frameId {string} - The ID of the frame to take the texture from
         * @param suppressError {boolean} - Suppresses any errors which may occur
         * @returns {ITexture} - The new PixiTexture
         */
        public static fromFrame( frameId: string, suppressError?: boolean ): ITexture {

            if ( !PIXI.utils.TextureCache[frameId] && ( suppressError === true ) ) {
                return null;
            }

            let tx = new PixiTexture();
            tx._pixiTexture = PIXI.Texture.fromFrame( frameId );
            return tx;
        }

        /**
         * Creates a texture from a Base-64 data stream
         * Used by AssetMgr, SpineAnimation, PreloadJS and basic texture loading
         * @param data {string} - The Base-64 data stream
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new PixiTexture
         */
        public static fromImageData( data: string, id: string ): ITexture {

            let pixiTex = PIXI.BaseTexture.fromImage( data );
            PIXI.BaseTexture.removeFromCache( data );

            PIXI.Texture.addToCache( new PIXI.Texture( pixiTex ), id );
            return PixiTexture.fromFrame( id );
        }

        /**
         * Creates a texture from an image element
         * Used by PreloadJS and basic texture loading
         * @param img {HTMLImageElement} - The image the texture is created from
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new PixiTexture
         */
        public static fromImageElement( img: HTMLImageElement, id: string ): ITexture {

            let pixiTex = new PIXI.Texture( new PIXI.BaseTexture( img ) );
            pixiTex._updateUvs();

            PIXI.Texture.addToCache( pixiTex, id );
            return PixiTexture.fromFrame( id );
        }

        /**
         * Creates a texture from an image element
         * Used by SpineAnimation, PreloadJS and basic texture loading
         * @param img {ITexture} - The image the texture is created from.
         * @param id {string} - The id that the texture will be stored against.
         * @param frame {number[]} - The frame co-ordinates to use.
         * @param origin {number[]} - Defines a rectangle for the area of the original texture.
         * @param trim {number[]} - Defines a rectangle of trimming from the original texture.
         * @param rotate {boolean} - Indicates how the texture was rotated by texture packer.
         * @returns {Texture} - The new PixiTexture
         */
        public static fromImageElementExtended( img: ITexture, id: string, frame?: number[], origin?: number[], trim?: number[], rotate?: boolean ): ITexture {

            // TODO: fix method description comment and/or rename or remove this method 7/18/2018
            // ( this method is in-use currently by assetCollectionAssetLoader.ts but I am unsure what the methods intended purpose is -JJS )

            let frameRect = new PIXI.Rectangle( frame[0], frame[1], frame[2], frame[3] );
            let originRect = new PIXI.Rectangle( origin[0], origin[1], origin[2], origin[3] );
            let trimRect = ( ( trim !== undefined ) ? new PIXI.Rectangle( trim[0], trim[1], trim[2], trim[3] ) : undefined );

            let pixiTex = new PIXI.Texture( img.internalData as PIXI.BaseTexture, frameRect, originRect, trimRect, ( rotate === true ) ? 2 : 0 );
            pixiTex._updateUvs();

            PIXI.Texture.addToCache( pixiTex, id );
            return PixiTexture.fromFrame( id );
        }

        /**
         * Adds a sprite sheet to the PIXI and asset manager texture caches
         * Used by AssetMgr, PreloadJS and asset collection loading
         * @param id {string} - id to cache the sprite sheet under
         * @param jsonData {any} - The JSON definition of the sprite sheet
         * @returns The list of frame IDs in the sprite sheet
         */
        public static addSpriteSheet( id: string, jsonData: any ): string[] {

            let frameList: string[] = [];

            let pixiTex = PIXI.BaseTexture.fromImage( jsonData.meta.image );
            PIXI.BaseTexture.removeFromCache( jsonData.meta.image );
            PIXI.BaseTexture.addToCache( pixiTex, id );

            let spriteSheet = new PIXI.Spritesheet( pixiTex, jsonData );
            spriteSheet.parse( ( tex ) => { } );

            for ( let frameId of Object.keys( spriteSheet.textures ) ) {
                frameList.push( frameId );
            }

            return frameList;
        }

        /**
         * Used by canvasRenderer adapter object to provide a Zen style generated/rendered texture
         * returns the canvasRenderer's internal texture as an ITexture
         * @param renderer {IRenderer} - The renderer which the texture comes from
         * @returns {ITexture} - The new PixiTexture or undefined if no renderer was provided
         */
        public static fromRenderer( renderer: IRenderer ): ITexture {

            if ( renderer ) {

                let tx = new PixiTexture();
                tx._pixiTexture = renderer.internalTexture as PIXI.Texture;
                return tx;
            } else {

                return undefined;
            }
        }

        /**
         *  Returns the width of the texture
         *  @returns {number}
         */
        public get width(): number {

            return this._pixiTexture.width;
        }

        /**
         * Sets the width of a texture
         * @param width {number} - The width of the texture to set
         */
        public set width( width: number ) {

            this._pixiTexture.width = width;
        }

        /**
         * Returns the height of the texture
         * @returns {number}
         */
        public get height(): number {

            return this._pixiTexture.height;
        }

        /**
         * Sets the height of the texture
         * @param height {number} - The height to set the texture to
         */
        public set height( height: number ) {

            this._pixiTexture.height = height;
        }

        /**
         * Returns the actual width of the source of this texture
         * @returns {number}
         */
        public get realWidth(): number {

            return this._pixiTexture.baseTexture.realWidth;
        }

        /**
         * Returns the actual height of the source of this texture
         * @returns {number}
         */
        public get realHeight(): number {

            return this._pixiTexture.baseTexture.realHeight;
        }

        /**
         * Returns whether the texture is loading or not
         * @returns {boolean}
         */
        public get isLoading(): boolean {

            return this._pixiTexture.baseTexture.isLoading;
        }

        /**
         * Returns whether the texture has loaded or not
         * @returns {boolean}
         */
        public get hasLoaded(): boolean {

            return this._pixiTexture.baseTexture.hasLoaded;
        }

        /**
         * Gets the wrap mode in the S direction.
         */
        public get wrapModeS(): WrapModes {

            // Pixi doesn't support different wrap modes in each direction,
            // but other adapters do. In this case, just return the one.
            return this.getWrapMode();
        }

        /**
         * Sets the wrap mode in the S direction.
         */
        public set wrapModeS( value: WrapModes ) {

            // Pixi doesn't support different wrap modes in each direction,
            // but other adapters do. In this case, just set the one.
            this.setWrapMode( value );
        }

        /**
         * Gets the wrap mode in the T direction.
         */
        public get wrapModeT(): WrapModes {

            // Pixi doesn't support different wrap modes in each direction,
            // but other adapters do. In this case, just return the one.
            return this.getWrapMode();
        }

        /**
         * Sets the wrap mode in the T direction.
         */
        public set wrapModeT( value: WrapModes ) {

            // Pixi doesn't support different wrap modes in each direction,
            // but other adapters do. In this case, just set the one.
            this.setWrapMode( value );
        }

        /**
         * Sets the wrap mode in both directions. NOTE: Pixi does not support different wrap modes in
         * each direction; therefore, they must match.
         * @param wrapModeS The wrap mode in the S direction.
         * @param wrapModeT The wrap mode in the T direction.
         */
        public setWrapModes( wrapModeS: WrapModes, wrapModeT: WrapModes ): void {

            if ( wrapModeS !== wrapModeT ) {
                throw new Error( "Pixi does not support different wrap modes in each direction; therefore, they must match." );
            }

            // Pixi doesn't support different wrap modes in each direction,
            // but other adapters do. In this case, just set the one.
            this.setWrapMode( wrapModeS );
        }

        /**
         * Returns the current wrapMode of the underlying base texture.
         */
        public get wrapMode(): Zen.WrapModes {
            if ( this._pixiTexture ) {
                return this._pixiTexture.baseTexture.wrapMode;
            }
            return undefined;
        }

        /**
         * Sets the current wrapMode of the underlying texture.
         */
        public set wrapMode( wMode: Zen.WrapModes ) {
            if ( this._pixiTexture ) {
                this._pixiTexture.baseTexture.wrapMode = wMode;
            }
        }

        /**
         * Update loop for texture
         */
        public update(): void {

            this._pixiTexture.update();
        }

        /**
         * Returns an HTML image element of the texture.
         * @returns {HTMLImageElement} - HTMLImageElement of the texture or undefined
         */
        public getHtmlImage(): HTMLImageElement {
            if ( this._pixiTexture && this._pixiTexture.baseTexture ) {
                return ( this._pixiTexture.baseTexture.source as HTMLImageElement );
            }
            return undefined;
        }

        /**
         * Destroys the texture
         */
        public destroy(): void {
            // $dbg=zenDiagnostics.log("Texture.destroy()");
            try {
                if ( this._pixiTexture !== undefined ) {
                    this._pixiTexture.destroy();
                    this._pixiTexture = undefined;
                }
            } catch ( e ) {
                zenDiagnostics.error( "Texture.destroy : " + e );
            }
        }

        /**
         *  Returns the internal texture
         *  @returns {any} - PIXI.Texture
         */
        public get internalData(): any {

            return this._pixiTexture;
        }

        /**
         * Sets the internal texture
         * @param texture {any} - sets the PIXI.Texture to use
         */
        public set internalData( texture: any ) {

            this._pixiTexture = texture;
        }

        /**
         * Gets the wrap mode from the underlying texture.
         */
        private getWrapMode(): WrapModes {
            switch ( this._pixiTexture.baseTexture.wrapMode ) {
                default:
                case 0:
                    return WrapModes.CLAMP;
                case 1:
                    return WrapModes.REPEAT;
                case 2:
                    return WrapModes.MIRRORED_REPEAT;
            }
        }

        /**
         * Gets the wrap mode from the underlying texture.
         */
        private setWrapMode( value: WrapModes ): void {
            let mode: number = 0;
            switch ( value ) {
                default:
                case WrapModes.CLAMP:
                    mode = 0;
                    break;
                case WrapModes.REPEAT:
                    mode = 1;
                    break;
                case WrapModes.MIRRORED_REPEAT:
                    mode = 2;
                    break;
            }
            this._pixiTexture.baseTexture.wrapMode = mode;
        }

    }
}