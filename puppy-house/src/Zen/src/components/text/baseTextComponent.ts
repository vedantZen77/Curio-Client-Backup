module Zen {

    /**
     * A base class for text components.
     */
    export abstract class BaseTextComponent extends BaseComponent {

        /**
         * The actual raw text which is currently being displayed.
         */
        protected _text: string;

        /**
         * The font being display by the text element.
         */
        protected _font: string;

        /**
         * The current horizontal alignment setting of the text element.
         */
        protected _hAlign: HorizontalAlignment;

        /**
         * The current vertical alignment setting of the text element.
         */
        protected _vAlign: VerticalAlignment;

        /**
         * The max width in pixels that a line of text should reach before wrapping to a new line.
         */
        protected _wordWrapWidth: number;

        /**
         * The internal text element which is being displayed..
         */
        protected _textElement: ITextElement;

        /**
         * Used for sanitizing the text by replacing certain characters with those from the glyph map.
         */
        protected abstract readonly _glyphMapFilter: IGlyphMapEntry[];

        /**
         * Gets/Sets the bounding client area to align the text against.  Only set before load().
         */
        public clientAreaWidth: number;

        /**
         * Gets/Sets the bounding client area to align the text against.  Only set before load().
         */
        public clientAreaHeight: number;

        /**
         * Creates a base text component class instance.
         * @param config The configuration for this component.
         */
        public constructor( config: BaseTextComponentConfig ) {
            super( config );
            this.clientAreaWidth = config.clientAreaWidth;
            this.clientAreaHeight = config.clientAreaHeight;

            this._text = config.text;
            this._font = config.font;
            this._hAlign = config.hAlign;
            this._vAlign = config.vAlign;
            this._wordWrapWidth = config.wordWrapWidth;
        }

        /**
         * Cleans up the text component references.
         */
        public destroy(): void {
            this._textElement = undefined;
            super.destroy();
        }

        /**
         * Gets the text string value.
         */
        public get text(): string {
            if ( this._textElement !== undefined ) {
                return this._textElement.text;
            } else {
                return this._text;
            }
        }

        /**
         * Sets the text string value.
         * @param value The text to be set.
         */
        public set text( value: string ) {
            value = StringUtilities.sanitizeText( value, this._glyphMapFilter );
            this._text = value;
            if ( this._textElement !== undefined ) {
                if ( this._textElement.text !== value ) {
                    this._textElement.text = value;
                    this.doTextAlignment();
                }
            }
        }

        /**
         * Gets the font name.
         */
        public get font(): string {
            if ( this._textElement !== undefined ) {
                return this._textElement.font;
            } else {
                return this._font;
            }
        }

        /**
         * Sets the font name.
         * @param value The font to be set.
         */
        public set font( value: string ) {
            if ( this._textElement !== undefined ) {
                this._textElement.font = value;
            } else {
                this._font = value;
            }
        }

        /**
         * Gets the horizontal alignment.
         */
        public get hAlign(): HorizontalAlignment {
            if ( this._textElement !== undefined ) {
                return this._textElement.hAlign;
            } else {
                return this._hAlign;
            }
        }

        /**
         * Sets the horizontal alignment.
         * @param value The text alignment.
         */
        public set hAlign( value: HorizontalAlignment ) {
            if ( this._textElement !== undefined ) {
                this._textElement.hAlign = value;
            } else {
                this._hAlign = value;
            }

            this.doTextAlignment();
        }

        /**
         * Gets the vertical alignment.
         */
        public get vAlign(): VerticalAlignment {
            return this._vAlign;
        }

        /**
         * Sets the vertical alignment.
         * @param value The text alignment.
         */
        public set vAlign( value: VerticalAlignment ) {
            this._vAlign = value;
            this.doTextAlignment();
        }

        /**
         * Gets the maximum text width.
         */
        public get wordWrapWidth(): number {
            if ( this._textElement !== undefined ) {
                return this._textElement.wordWrapWidth;
            } else {
                return this._wordWrapWidth;
            }
        }

        /**
         * Sets the maximum text width.
         * @param value The maximum text width.
         */
        public set wordWrapWidth( value: number ) {
            if ( this._textElement !== undefined ) {
                this._textElement.wordWrapWidth = value;
            } else {
                this._wordWrapWidth = value;
            }
        }

        /**
         * Gets dimensions/bounds for this text component.
         */
        public get dimensions(): Zen.Vector2 {
            if ( this._textElement ) {
                return this._textElement.dimensions;
            }
            return undefined;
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
         * Forcibly do a text alignment before updating to ensure the results of any load changes are reflected.
         */
        public preupdate(): void {
            this.doTextAlignment();
            super.preupdate();
        }

        /**
         * Handle application of a device-based override, usually due to orientation change.
         * @param deviceOverride The device override to be applied.
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( Utilities.exists( orientationConfig ) ) {
                const fieldsToCheck = ["text", "font", "hAlign", "vAlign", "wordWrapWidth", "clientAreaWidth", "clientAreaHeight"];
                for ( const field of fieldsToCheck ) {
                    if ( orientationConfig[field] !== undefined ) {
                        this[field] = orientationConfig[field];
                    }
                }

                this.doTextAlignment();
            }
        }

        /**
         * Updates the anchor of the text element based on alignment settings and scale based on client area settings.
         */
        protected doTextAlignment() {

            if ( Utilities.exists( this._textElement ) ) {

                // Update anchor based on alignment settings.
                let config = this._config as IComponentConfig;
                let anchorX: number = ( ( config.anchor !== undefined ) ? config.anchor.x : 0.0 );
                let anchorY: number = ( ( config.anchor !== undefined ) ? config.anchor.y : 0.0 );

                switch ( this._hAlign ) {
                    case HorizontalAlignment.CENTER:
                        anchorX = 0.5;
                        break;
                    default:
                    case HorizontalAlignment.LEFT:
                        anchorX = 0.0;
                        break;
                    case HorizontalAlignment.RIGHT:
                        anchorX = 1.0;
                        break;
                }
                switch ( this._vAlign ) {
                    case VerticalAlignment.MIDDLE:
                        anchorY = 0.5;
                        break;
                    default:
                    case VerticalAlignment.TOP:
                        anchorY = 0.0;
                        break;
                    case VerticalAlignment.BOTTOM:
                        anchorY = 1.0;
                        break;
                }
                this._displayObject.anchor = new Zen.Vector3( anchorX, anchorY, 0 );

                // Calculate a new scale to fit the text to client area bounds.
                const currentXScale = this._displayObject.transform.scale.x;
                const currentYScale = this._displayObject.transform.scale.y;
                // Preserve current scale as default (instead of resetting to 1)
                let newXScale = currentXScale;
                let newYScale = currentYScale;
                const textWidth = this._textElement.width;
                const textHeight = this._textElement.height;

                // The current text size is post-multiplication from the current scale, so the ratio to bring that size into the size bounds must be 
                // applied to the current scale.
                // Scale text up or down to fit the width.
                if ( this.clientAreaWidth && ( textWidth > 0 ) ) {
                    newXScale = ( this.clientAreaWidth / textWidth ) * currentXScale;
                }

                // Scale text up or down to fit the height.
                if ( this.clientAreaHeight && ( textHeight > 0 ) ) {
                    newYScale = ( this.clientAreaHeight / textHeight ) * currentYScale;
                }

                // If both clientArea constraints are set, use uniform scaling (maintain aspect ratio)
                // Otherwise, preserve independent X and Y scales
                if ( this.clientAreaWidth && this.clientAreaHeight ) {
                    let newScale = Math.min( newXScale, newYScale );
                    this._displayObject.transform.scale.setValues( newScale, newScale, newScale );
                } else {
                    // Preserve independent X and Y scales
                    this._displayObject.transform.scale.setValues( newXScale, newYScale, 1 );
                }
            }
        }
    }
}