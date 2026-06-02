module Zen {

    /**
     * This is necessary to emulate the font loading functionality that exists within Pixi
     */
    // tslint:disable
    declare namespace createjs {
        const DataUtils: any;
    }
    // tslint:enable

    /**
     * Bitmap text adapter
     */
    export class PixiBitmapTextElement extends BaseDisplayObject implements IBitmapTextElement {

        /** Internal text object. */
        private _internalText: PIXI.Container;

        /** Properties. */
        private _properties: any;

        /** The text. */
        private _text: string;

        /** The font. */
        private _font: string;

        /** The horizontal alignment. */
        private _hAlign: HorizontalAlignment;

        /** The word wrap width. */
        private _wordWrapWidth: number;

        /**
         * Creates a new bitmap text element.
         * @param text The tint of the BitmapText object.
         * @param font The font descriptor of the BitmapText object.
         * @param hAlign The horizontal alignment of the BitmapText object.
         */
        public constructor( text: string, font: string, hAlign: HorizontalAlignment ) {
            let pixiText = new PIXI.extras.BitmapText( text, { font, align: hAlign } );
            super( pixiText );

            this._internalText = pixiText;
            this._text = text;
            this._font = font;
            this._hAlign = hAlign;
        }

        /**
         * Destroys this text element
         */
        public destroy(): void {
            try {
                // Destroy the internal text.
                if ( this._internalText !== undefined ) {
                    this._internalText.destroy();
                    this._internalText = undefined;
                }
            } catch ( e ) {
                zenDiagnostics.error( "Unhandled exception destroying bitmapTextElement " + e );
            }
            super.destroy();
        }

        /**
         * Returns the tint used for the text element as a Zen Color
         * @returns number
         */
        public get tint(): number {
            let color: number = ( this._internalText as PIXI.extras.BitmapText ).tint;
            return color;
        }

        /**
         * Sets the tint used for the text element
         * @param value - The Zen Color the text should be tinted to
         */
        public set tint( value: number ) {
            let internalText = this._internalText as PIXI.extras.BitmapText;
            internalText.tint = value;
            internalText.dirty = true;
        }

        /**
         * Returns the text width used for the text element.
         */
        public get textWidth(): number {
            let internalText = this._internalText as PIXI.extras.BitmapText;
            return internalText.textWidth;
        }

        /**
         * Sets the text width used for the text element
         * @param value - The text width used for the text element
         */
        public set textWidth( value: number ) {
            let internalText = this._internalText as PIXI.extras.BitmapText;
            internalText.textWidth = value;
            internalText.dirty = true;
        }

        /**
         * Returns the text height used for the text element
         */
        public get textHeight(): number {
            let internalText = this._internalText as PIXI.extras.BitmapText;
            return internalText.textHeight;
        }

        /**
         * Sets the text height used for the text element
         * @param value - The text height used for the text element
         */
        public set textHeight( value: number ) {
            let internalText = this._internalText as PIXI.extras.BitmapText;
            internalText.textHeight = value;
            internalText.dirty = true;
        }

        /**
         * Returns the text of this text element.
         */
        public get text(): string {
            return this._text;
        }

        /**
         * Sets the text of the this element.
         * @param value The text of this text element.
         */
        public set text( value: string ) {
            this._text = value;
            this.onTextSet();
        }

        /**
         *  Returns the font used for this text element.
         */
        public get font(): string {
            return this._font;
        }

        /**
         * Sets the font used for this text element.
         * @param value The font used for this text element.
         */
        public set font( value: string ) {
            this._font = value;
            this.onFontSet();
        }

        /**
         * Returns the horizontal alignment of this text element.
         */
        public get hAlign(): HorizontalAlignment {
            return this._hAlign;
        }

        /**
         *  Sets the horizontal alignment of this text element.
         *  @param value The horizontal alignment of this text element.
         */
        public set hAlign( value: HorizontalAlignment ) {
            this._hAlign = value;
            this.onAlignSet();
        }

        /**
         * Returns the width at which the words wrap.
         */
        public get wordWrapWidth(): number {
            return this._wordWrapWidth;
        }

        /**
         * Sets the width at which the words wrap.
         * @param value The width at which the words wrap.
         */
        public set wordWrapWidth( value: number ) {
            this._wordWrapWidth = value;
            this.onWordWrapWidthSet();
        }

        /**
         * Gets the anchor point of the display object.
         * @param value - The anchor point of the display object
         */
        public get anchor(): Zen.Vector3 {

            // This is necessary even though a getter is defined in DisplayObject
            // because if we do not define a getter in the class and a setter is defined
            // TypeScript will make the getter "undefined" rather than fall to the base
            // class. See: https://github.com/Microsoft/TypeScript/issues/13432
            return this._anchor;
        }

        /**
         * Sets the anchor point of the display object
         * @param value - The anchor point of the display object
         */
        public set anchor( value: Zen.Vector3 ) {
            this._anchor = value;
            this.onAnchorSet();
        }

        /**
         *  Returns the dimensions of the text element
         */
        public get dimensions(): Zen.Vector2 {
            return new Zen.Vector2( this._internalText.width, this._internalText.height );
        }

        /**
         * Returns the properties of this text element.
         */
        public get properties(): any {
            return this._properties;
        }

        /**
         * Returns the text element adapter object.
         */
        public get internalData(): any {
            return this._internalText;
        }

        /**
         * Executed when the text setter on this element is called.
         */
        protected onTextSet(): void {
            let pixiText = this._internalText as PIXI.extras.BitmapText;
            pixiText.text = this._text;
            pixiText.dirty = true;
        }

        /**
         * Executed when the font setter on this element is called.
         */
        protected onFontSet(): void {
            let pixiText = this._internalText as PIXI.extras.BitmapText;
            pixiText.font = this._font;
        }

        /**
         * Executed when the align setter on this element is called.
         */
        protected onAlignSet(): void {
            let pixiText = this._internalText as PIXI.extras.BitmapText;
            if ( pixiText.align !== this._hAlign ) {
                pixiText.align = this._hAlign;
                pixiText.dirty = true;
            }
        }

        /**
         * Executed when the wordWrapWidth setter on this element is called.
         */
        protected onWordWrapWidthSet(): void {
            let pixiText = this._internalText as PIXI.extras.BitmapText;
            pixiText.maxWidth = this._wordWrapWidth;
        }

        /**
         * Executed when the anchor setter on this element is called.
         */
        protected onAnchorSet(): void {
            let pixiText = this._internalText as PIXI.extras.BitmapText;
            ( pixiText.anchor as PIXI.Point ).set( this._anchor.x, this._anchor.y );
        }

        /**
         * Loads a bitmapped font using the given data.
         * @param key The asset key.
         * @param fontXml The asset data.
         * @returns The asset for the bitmap font
         */
        public static loadBitmapFont( key: string, fontXml: string ): Zen.Asset {
            let asset = new Asset( undefined, key, AssetType.BITMAP_FONT );

            // Texture *must* be PNG
            const imagePath = key.replace( ".xml", ".png" );
            const imageName = AssetManager.getIdFromPath( imagePath );

            // WARNING: for this to work, the font bitmap must already be loaded!
            //          Ensure that the font bitmap comes before the font XML within the asset config
            //
            // NOTE: It's worth noting that adding the texture as a data URL actually
            //       doesn't work; it *must* be a texture asset referenced by filename from
            //       within the texture cache
            const textureMap: any = {};
            textureMap[imagePath] = PIXI.utils.TextureCache[imageName];

            const xmlDoc: XMLDocument = createjs.DataUtils.parseXML( fontXml );

            PIXI.extras.BitmapText.registerFont( xmlDoc, textureMap );

            asset.assetData = fontXml;
            return asset;
        }
    }
}