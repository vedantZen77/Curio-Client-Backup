module Zen {

    /**
     * Allows for the creation of text
     */
    export class PixiSystemTextElement extends BaseDisplayObject implements ISystemTextElement {

        // Text padding that will be applied to all system fonts. 
        // Add this to all styles to prevent the cropping of special characters, e.g., Hindi characters
        private static readonly TEXT_PADDING = 20;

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
         * Creates a new system text element.
         * @param text - The text of the text element.
         * @param font - The font used for the text element.
         * @param fill - The fill color used for the text element.
         * @param hAlign - The horizontal alignment of the text element.
         * @param style - The style definition (based on PIXI's TextStyle class)
         */
        public constructor( text: string, font: string, fill: FillType, hAlign: HorizontalAlignment, style: any ) {
            if ( style === undefined ) {
                style = { font, fill, align: hAlign };
                style = PixiSystemTextElement.correctFontDefinition( style );
            }

            // Adding padding so we don't crop special characters, e.g., Hindi characters
            style.padding = PixiSystemTextElement.TEXT_PADDING;

            let pixiText = new PIXI.Text( text, style );

            super( pixiText );

            this._internalText = pixiText;
            this._text = text;
            this._font = font;
            this._hAlign = hAlign;
            this._properties = style;
        }

        /**
         * Destroys this text element.
         */
        public destroy(): void {
            try {
                // _internalText is made in constructor
                if ( this._internalText !== undefined ) {
                    this._internalText.destroy( true );
                    this._internalText = undefined;
                }
                
                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "Unhandled exception destroying textElement " + e );
            }
        }

        /**
         * Returns the color fill for the text element.
         */
        public get fill(): FillType {
            return ( this._internalText as PIXI.Text ).style.fill;
        }

        /**
         * Sets the fill for the text element.
         * @param value The fill color for the text element.
         */
        public set fill( value: FillType ) {
            let pixiText = this._internalText as PIXI.Text;
            if ( pixiText.style.fill !== value ) {
                pixiText.style.fill = value;
                pixiText.dirty = true;
            }
        }

        /**
         * Gets the style for this text element.
         */
        public get style(): any {
            return this._properties;
        }

        /**
         * Sets the style for this text element.
         * @param txtStyle any PIXI.TextStyle comaptible object.
         */
        public set style( txtStyle: any ) {

            // Adding padding so we don't crop special characters, e.g., Hindi characters
            txtStyle.padding = PixiSystemTextElement.TEXT_PADDING;

            ( this._internalText as PIXI.Text ).style = txtStyle as PIXI.TextStyle;
            this._properties = txtStyle;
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
         * Create a new TextElement based on properties (the legacy attributes)
         * @param text The text of the text element.
         * @param font The font used for the text element.
         * @param fill The fill color used for the text element.
         * @param align The horizontal alignment of the text element.
         */
        public static createFromProperties( text: string, font: string, fill: FillType, hAlign: HorizontalAlignment ): PixiSystemTextElement {
            return new PixiSystemTextElement( text, font, fill, hAlign, undefined );
        }

        /**
         * Create a new TextElement based on a style definition.
         * @param text - The text of the text element.
         * @param style - The style definition (based on PIXI's TextStyle class).
         */
        public static createFromStyle( text: string, style: any ): PixiSystemTextElement {
            return new PixiSystemTextElement( text, undefined, undefined, undefined, style );
        }

        /**
         * Corrects the font definitions.
         * @param props Any properties necessary for changing the font definitions
         */
        public static correctFontDefinition( props: any ): any {
            let newProps: any = {};
            for ( let propertyName of Object.keys( props ) ) {
                newProps[propertyName] = props[propertyName];
            }

            // Future releases of PIXI will require this, or else they'll throw an error.
            if ( newProps.font ) {
                newProps.fontStyle = "normal";
                newProps.fontVariant = "normal";

                let fontParts: string[] = newProps.font.split( " " );
                for ( let fontPart of fontParts ) {
                    if ( fontPart.indexOf( "px" ) !== -1 ) {
                        newProps.fontSize = parseInt( fontPart.replace( "px", "" ), 10 );
                    } else {
                        if ( fontPart === "bold" ) {
                            newProps.fontWeight = "bold";
                        } else if ( fontPart === "italic" ) {
                            newProps.fontStyle = "italic";
                        } else if ( fontPart === "oblique" ) {
                            newProps.fontStyle = "oblique";
                        } else if ( fontPart === "small-caps" ) {
                            newProps.fontVariant = "small-caps";
                        }
                    }
                }

                // Adding padding so we don't crop special characters, e.g., Hindi characters
                newProps.padding = PixiSystemTextElement.TEXT_PADDING;

                newProps.fontFamily = fontParts[fontParts.length - 1];

                delete newProps.font;
            }

            return newProps;
        }

        /**
         * Returns the size of the text.
         * @param text The text to be written.
         * @param props Properties used to define the text element.
         */
        public static getTextSize( text: string, props: any ): number[] {
            props = PixiSystemTextElement.correctFontDefinition( props );
            let txtObj: PIXI.Text = new PIXI.Text( text, props );
            let results = [txtObj.width, txtObj.height];
            txtObj.destroy( true );
            return results;
        }

        /**
         * Executed when the text setter on this element is called.
         */
        protected onTextSet(): void {
            ( this._internalText as PIXI.Text ).text = this._text;
        }

        /**
         * Executed when the font setter on this element is called.
         */
        protected onFontSet(): void {
            let pixiText = this._internalText as PIXI.Text;

            // Handle deprecation of font from PIXI.TextStyle in PIXI 4.0
            if ( "fontFamily" in pixiText.style && "fontSize" in pixiText.style && "fontStyle" in pixiText.style &&
                "fontVariant" in pixiText.style && "fontWeight" in pixiText.style ) {

                let props: any = pixiText.style as any;
                props.fontStyle = "normal";
                props.fontVariant = "normal";

                let fontParts: string[] = this._font.split( " " );
                for ( let i = 0; i < fontParts.length - 2; i++ ) {
                    if ( fontParts[i] === "bold" ) {
                        props.fontWeight = "bold";
                    } else if ( fontParts[i] === "italic" ) {
                        props.fontStyle = "italic";
                    } else if ( fontParts[i] === "oblique" ) {
                        props.fontStyle = "oblique";
                    } else if ( fontParts[i] === "small-caps" ) {
                        props.fontVariant = "small-caps";
                    }
                }

                props.fontSize = parseInt( fontParts[fontParts.length - 2].replace( "px", "" ), 10 );
                props.fontFamily = fontParts[fontParts.length - 1];

                // Adding padding so we don't crop special characters, e.g., Hindi characters
                props.padding = PixiSystemTextElement.TEXT_PADDING;

                pixiText.style = props as PIXI.TextStyle;
            }
            pixiText.dirty = true;
        }

        /**
         * Executed when the align setter on this element is called.
         */
        protected onAlignSet(): void {
            let pixiText = this._internalText as PIXI.Text;
            if ( pixiText.style.align !== this._hAlign ) {
                pixiText.style.align = this._hAlign;
                pixiText.dirty = true;
            }
        }

        /**
         * Executed when the wordWrapWidth setter on this element is called.
         */
        protected onWordWrapWidthSet(): void {
            let pixiText = this._internalText as PIXI.Text;
            pixiText.style.wordWrap = ( this._wordWrapWidth !== undefined );
            pixiText.style.wordWrapWidth = this._wordWrapWidth;
        }

        /**
         * Executed when the anchor setter on this element is called.
         */
        protected onAnchorSet(): void {
            let pixiText = this._internalText as PIXI.Text;
            pixiText.anchor.set( this._anchor.x, this._anchor.y );
        }
    }
}