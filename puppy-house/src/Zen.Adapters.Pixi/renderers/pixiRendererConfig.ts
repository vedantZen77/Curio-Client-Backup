module Zen {

    /**
     * Indicates the type of pixi renderer to be used.
     */
    export enum PixiRendererType {

        /**
         * WebGL should be used.
         */
        WEBGL = "webgl",

        /**
         * Canvas2D API should be used.
         */
        CANVAS_2D = "2d",
    }

    /**
     * The configuration for a pixi renderer.
     */
    export class PixiRendererConfig implements IRendererConfig {

        /**
         * The name of this renderer.
         */
        public name: string;

        /**
         * The name of the HTML canvas element to be retrieved and used as the render target for this renderer.
         */
        public elementName: string;

        /**
         * Indicates whether this renderer contains a transparency buffer or not. Default: false
         */
        public transparent: boolean = false;

        /**
         * Indicates whether or not to perform anti-aliasing. Default: false
         */
        public antiAlias: boolean = false;

        /**
         * Indicates if the viewport used by this renderer will automatically resize with the window. Default: true
         */
        public autoResize: boolean = true;

        /**
         * Indicates if the viewport uses an on canvas xpandex style of scaling.  Over-rides all other positioning 
         * and scaling settings when set to true.  Causes the canvas to fill the entire window, and width and height
         * do not maintain any kind of ratio to each other.
         */
        public xpandex: boolean = false;

        /**
         * Indicates whether or not to preserve the buffers until manually cleared or overwritten. Default: false
         */
        public preserveDrawingBuffer: boolean = false;

        /**
         * If true indicates that the size, as set by width and height (or from canvas settings) are absolute and canvas
         * resizing to match screen space or logical game space should not occur. This is different than autoResize which
         * is a setting to indicate if the viewport should scale itself when the window size changes.
         * 
         * When this screen changes size, this renderer will scale relative to itself, not the game stage as a whole.
         * 
         * If you need a canvas renderer that is exactly 400 pixels wide and 600 long relative to the screen, for example,
         * You would set this to true (along with the width and height properties to the respective values and set isFullScreen to true).
         * If isFullScreen is set to true, then the canvas will be sized in screen unit pixels.
         * If isFullScreen is false, the canvas will be sized in logical game unit pixels.
         * Default: false
         */
        public isSizeAbsolute: boolean = false;

        /**
         * Indicates if this renderer should occupy the full screen. Typically used for UI. Default: false
         * This means each renderer scales up to fill the screen independently, rather than relative to the stage as a whole
         * When set to true, width and height stay relative to each other, but will fill the screen as best they can.
         */
        public isFullScreen: boolean = false;

        /**
         * The default width of this renderer.
         */
        public width: number;

        /**
         * The default height of this renderer.
         */
        public height: number;

        /**
         * Indicates the type of pixi renderer to be used. 
         * Default: PixiRendererType.WEBGL
         */
        public rendererType: PixiRendererType = PixiRendererType.WEBGL;

        /**
         * An optional list of PixiRenderTextureConfig shaped data objects. These are used to create
         * RenderTextures to be used by other displayable objects for rendering to or from.
         */
        public renderTextures: PixiRenderTextureConfig[] = [];

        /**
         * The background color to use on the canvas
         */
        public backgroundColor?: string = "#000000";

        /**
         * Populates this renderer's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( jsonConfiguration.name === undefined ) {
                throw new Error( "Renderer configuration requires a name." );
            }
            this.name = String( jsonConfiguration.name );

            if ( jsonConfiguration.type !== undefined ) {
                let type = String( jsonConfiguration.type ).toLowerCase();
                switch ( type ) {
                    case PixiRendererType.WEBGL:
                        this.rendererType = PixiRendererType.WEBGL;
                        break;
                    case PixiRendererType.CANVAS_2D:
                        this.rendererType = PixiRendererType.CANVAS_2D;
                        break;
                    default:
                        throw new Error( "Unsupported renderer type passed in configuration for renderer '" + this.name + "'. Type:'" + type + "'." );
                }
            }

            if ( jsonConfiguration.xpandex !== undefined ) {
                this.xpandex = Boolean( jsonConfiguration.xpandex );
            }

            if ( jsonConfiguration.elementName !== undefined ) {
                this.elementName = String( jsonConfiguration.elementName );
            }

            if ( jsonConfiguration.transparent !== undefined ) {
                this.transparent = Boolean( jsonConfiguration.transparent );
            }

            if ( jsonConfiguration.antiAlias !== undefined ) {
                this.antiAlias = Boolean( jsonConfiguration.antiAlias );
            }

            if ( jsonConfiguration.autoResize !== undefined ) {
                this.autoResize = Boolean( jsonConfiguration.autoResize );
            }

            if ( jsonConfiguration.preserveDrawingBuffer !== undefined ) {
                this.preserveDrawingBuffer = Boolean( jsonConfiguration.preserveDrawingBuffer );
            }

            if ( jsonConfiguration.width === undefined || jsonConfiguration.width === 0 ) {
                // Use game default if undefined or zero.
                this.width = Engine.game.gameConfig.defaultWidth;
            } else {
                this.width = Number( jsonConfiguration.width );
            }
            if ( jsonConfiguration.height === undefined || jsonConfiguration.height === 0 ) {
                // Use game default if undefined or zero.
                this.height = Engine.game.gameConfig.defaultHeight;
            } else {
                this.height = Number( jsonConfiguration.height );
            }

            if ( jsonConfiguration.isFullScreen !== undefined ) {
                this.isFullScreen = Boolean( jsonConfiguration.isFullScreen );
            }

            if ( jsonConfiguration.isSizeAbsolute !== undefined ) {
                this.isSizeAbsolute = Boolean( jsonConfiguration.isSizeAbsolute );
            }

            if ( jsonConfiguration.renderTextures && jsonConfiguration.renderTextures.length ) {
                let renderTextures = jsonConfiguration.renderTextures as PixiRenderTextureConfig[];
                for ( let r of renderTextures ) {
                    let renderTexture = new PixiRenderTextureConfig();
                    renderTexture.populateFromJson( r );
                    this.renderTextures.push( renderTexture );
                }
            }

            if ( jsonConfiguration.backgroundColor !== undefined ) {
                this.backgroundColor = jsonConfiguration.backgroundColor;
            }
       }
    }
}