/// <reference path="baseTextComponent.ts" />

module Zen {

    /**
     * Bitmap text component uses industry standard bitmap font definition files.
     * Use ShoeBox to create font file, http://renderhjs.net/shoebox/bitmapFont.htm.
     * Rename file extension to .xml, load font file using the asset manager.
     */
    export class BitmapTextComponent extends BaseTextComponent implements Fonts.IBoundTextField {
        private _tint: number;

        /**
         * The glyph map used by the bitmapped font
         */
        protected _glyphMapFilter: IGlyphMapEntry[];

        /**
         * Creates a bitmap text component class instance.
         * @param config The configuration for this component.
         */
        public constructor( config: BitmapTextComponentConfig ) {
            super( config );

            if ( Utilities.exists( config.glyphMapFilter ) ) {
                this._glyphMapFilter = config.glyphMapFilter;
            } else {
                this._glyphMapFilter = Engine.game.gameConfig.glyphMap;
            }

            if ( Utilities.exists( config.tint ) ) {
                this.setTint( config.tint );
            }
        }

        /**
         * The string representation of this type's name.
         */
        public get typeName(): string {
            return "BitmapText";
        }

        /**
         * Gets the tint color. Because of the creation of a new Color value
         * each time this is created, it should not be used for color cycling
         * effects. Use getTintNumber() instead for tint queries of the numerical
         * representation of the tint.
         * @returns Color
         */
        public get tint(): Color {
            if ( this._textElement !== undefined ) {
                return Color.fromNumber( ( this._textElement as IBitmapTextElement ).tint );
            } else {
                return Color.fromNumber( this._tint );
            }
        }

        /**
         * Sets the tint of the BitmapTextElement first stripping out any alpha
         * channel that may be present. Accepts colors in two formats:
         * number: 0xFFFFFF, or string: "#FFFFFF" or "#FFF"
         * @param value {number|string} the tint to apply to the text.
         */
        public set numericTint( value: number | string ) {
            this.setTint( value );
        }

        /**
         * The internal numerical representation of the tint. This is a fast
         * way to query the tint of this object without the overhead of Zen
         * Color creation. Useful for fast tint checks.
         * @returns number
         */
        public getTintNumber(): number {
            return this._tint;
        }

        /**
         * Sets the tint of the BitmapTextElement first stripping out any alpha
         * channel that may be present. Accepts colors in any of three formats:
         * number: 0xFFFFFF, string: "#FFFFFF" or "#FFF", Zen.Color: new Color( 255,255,255 )
         * @param value {number|string|Color} the tint to apply to the text.
         */
        public setTint( value: number | Color | string ) {
            let color: number;
            let maskedColor: number;

            if ( typeof value === "number" ) {
                color = value;
            } else {
                if ( typeof value === "string" ) {
                    let tmpColor = Color.fromString( value );
                    color = tmpColor.toNumber();
                } else {
                    color = ( value as Color ).toNumber();
                }
            }

            // Mask the alpha channel out of the color
            // tslint:disable-next-line: no-bitwise  
            maskedColor = color & 0xFFFFFF;

            if ( this._textElement !== undefined ) {
                let textElement: IBitmapTextElement = this._textElement as IBitmapTextElement;
                textElement.tint = maskedColor;
            }

            this._tint = maskedColor;
        }

        /**
         * This is a fast version of setTint that accepts only numbers
         * as a parameter. This allows for efficient tint application
         * each frame if needed for color cycling effects etc.
         * It does no checks or masking of values. 
         * @param value number
         */
        public setTintNumber( value: number ) {
            if ( this._textElement !== undefined ) {
                ( this._textElement as IBitmapTextElement ).tint = value;
            }
            this._tint = value;
        }

        /**
         * Sets the client area size and center offset.
         * @param areaWidth The new client area width.
         * @param areaHeight The new client area height.
         * @param hAlign The new horizontal alignment.
         * @param vAlign The new vertical alignment.
         */
        public setAreaAndOffset( areaWidth: number, areaHeight: number, hAlign?: HorizontalAlignment, vAlign?: VerticalAlignment ): void {
            this.clientAreaWidth = areaWidth;
            this.clientAreaHeight = areaHeight;

            if ( hAlign !== undefined ) {
                this.hAlign = hAlign;
            }

            if ( vAlign !== undefined ) {
                this.vAlign = vAlign;
            }

            this.doTextAlignment();
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            // NOTE: make sure you load the asset file (.json) before using this component.  If the bitmap asset file has not
            // been loaded, the font cannot be constructed.  As a future enhancement, we need a resource manager class.
            this._text = StringUtilities.sanitizeText( this._text, this._glyphMapFilter );
            let textElement: IBitmapTextElement = RenderManager.createAdapterObject<IBitmapTextElement>(
                AdapterObjectType.BITMAP_TEXT_ELEMENT, this._text, this._font, this._hAlign );

            this._textElement = textElement;
            this.setDisplayObject( textElement );

            // set specific adapter properties
            if ( this._tint !== undefined ) {
                ( textElement as IBitmapTextElement ).tint = this._tint;
            }

            if ( this._wordWrapWidth !== undefined ) {
                this._textElement.wordWrapWidth = this._wordWrapWidth;
            }

            this.doTextAlignment();
            super.load();
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._textElement !== undefined ) {
                    this.gameObject.container.removeChild( this._textElement );
                    this._textElement.destroy();
                    this._textElement = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): BitmapTextComponent {
            let cloneObj = new BitmapTextComponent( this._config as BitmapTextComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Handle application of a device-based override, usually due to orientation change.
         * @param deviceOverride The device override to be applied.
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( Utilities.exists( orientationConfig ) ) {
                if ( orientationConfig.tint !== undefined ) {
                    this.setTint( orientationConfig.tint );
                }
            }
        }
    }
}
