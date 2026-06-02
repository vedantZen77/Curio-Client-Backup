
module Zen {

    /**
     * Standard text component, uses built-in system fonts.
     */
    export class SystemTextComponent extends BaseTextComponent {
        private _fill: FillType;
        private _style: any;

        /**
         * System text does not use a glyph map, so default it to an empty array
         */
        protected readonly _glyphMapFilter: IGlyphMapEntry[] = [];

        /**
         * Constructs an instance of a text component.
         * @param config The configuration for this component.
         */
        public constructor( config: SystemTextComponentConfig ) {
            super( config );

            this._fill = config.fill;
            this._style = config.style;

            this.doTextAlignment();
        }

        /**
         * Gets the font fill property.
         */
        public get fill(): FillType {
            if ( this._textElement !== undefined ) {
                return ( this._textElement as ISystemTextElement ).fill;
            } else {
                return this._fill;
            }
        }

        /**
         * Sets the font fill property.
         */
        public set fill( value: FillType ) {
            if ( this._textElement !== undefined ) {
                ( this._textElement as ISystemTextElement ).fill = value;
            } else {
                this._fill = value;
            }
        }

        /**
         * Gets the style of this text component.
         */
        public get style(): any {
            if ( this.isLoaded ) {
                return ( this._textElement as ISystemTextElement ).style;
            } else {
                return this._style;
            }
        }

        /**
         * Sets the style of this text component.
         * @param txtStyle Text style compatible object
         */
        public set style( txtStyle: any ) {
            if ( this.isLoaded ) {
                ( this._textElement as ISystemTextElement ).style = txtStyle;
            }
            this._style = txtStyle;
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {

            // Setup a config object to pass through for creation of the element.
            let elementConfig: ISystemTextElementConfig = {
                text: this.text
            };

            if ( this._style !== undefined ) {
                elementConfig.style = this._style;
                elementConfig.font = undefined;
                elementConfig.fill = undefined;
                elementConfig.hAlign = undefined;
                // this._textElement = RenderManager.getRenderer().systemTextFromStyle( this._text, this._style );
            } else {
                elementConfig.font = this._font;
                elementConfig.fill = this._fill;
                elementConfig.hAlign = this._hAlign;
                elementConfig.style = undefined;
                // this._textElement = RenderManager.getRenderer().systemTextFromProperties( this._text, this._font, this._fill, this._hAlign );
            }

            // Ask the adapter for the element.
            this._textElement = RenderManager.createAdapterObject<ISystemTextElement>( AdapterObjectType.SYSTEM_TEXT_ELEMENT, elementConfig );

            if ( this._wordWrapWidth !== undefined ) {
                this._textElement.wordWrapWidth = this._wordWrapWidth;
            }

            this.setDisplayObject( this._textElement );
            super.load();
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): SystemTextComponent {
            let cloneObj = new SystemTextComponent( this._config as SystemTextComponentConfig );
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
                if ( orientationConfig.fill !== undefined ) {
                    this.fill = orientationConfig.fill;
                }
                if ( orientationConfig.style !== undefined ) {
                    Zen.ObjectUtilities.deepMerge( this.style, orientationConfig.style, false );
                }
            }
        }
    }
}