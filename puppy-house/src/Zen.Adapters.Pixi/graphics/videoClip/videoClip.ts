module Zen {

    /**
     * Represents a video clip. Uses HTMLVideoElement as its video source.
     */
    export class PixiVideoClip extends BaseDisplayObject implements IVideoClip {

        private _internalTexture: PIXI.Texture;
        private _internalSprite: PIXI.Sprite;
        private _frameIds: string[];
        private _filtrArea: Rectangle;

        /**
         * Creates a new instance of a video clip.
         * @param path The path to the video clip file.
         */
        public constructor( path: string ) {
            let texture = PIXI.Texture.fromVideo( path );
            let videoSprite = new PIXI.Sprite( texture );

            super( videoSprite );

            this._internalTexture = texture;
            this._internalSprite = videoSprite;
        }

        /**
         * Releases resources held by this object.
         * This subclass is derived from DisplayObject and generates the PIXI.container object passed to constructor, so it
         * calls this.unloadInternalFilters(); before calling destroy on the PIXI.container object or calling super.destroy()
         */
        public destroy(): void {
            try {
                this.stop();
                this.unloadInternalFilters();

                // _internalSprite is made in constructor
                if ( this._internalSprite !== undefined ) {
                    this._internalSprite.destroy( true );
                    this._internalSprite = undefined;
                }

                this._internalTexture = undefined;
                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "VideoClip.destroy() exception: " + e );
            }
        }

        /**
         * Sets the callback to be executed when this video clip completes playback.
         * @param value The callback to be executed when this video clip completes playback.
         */
        public set onComplete( value: () => void ) {
            try {
                let elem = ( this._internalSprite.texture.baseTexture.source as HTMLVideoElement );
                if ( elem !== undefined ) {
                    elem.removeEventListener( "ended", undefined, undefined );
                    if ( value !== undefined ) {
                        elem.addEventListener( "ended", value );
                    }
                }
            } catch ( e ) {
                zenDiagnostics.error( e );
            }
        }

        /**
         * Begins playback of this video clip.
         */
        public play(): void {
            ( this._internalSprite.texture.baseTexture.source as HTMLVideoElement ).play();
        }

        /**
         * Stops playback of this video clip.
         */
        public stop(): void {
            ( this._internalSprite.texture.baseTexture.source as HTMLVideoElement ).pause();
        }

        /**
         * Performs update routines on this video clip.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
            if ( this._internalTexture !== null ) {
                this._internalTexture.update();
            }
        }

        /**
         * Retrieves the underlying HTML video source element for this video clip.
         */
        public getHTMLVideoElement(): HTMLVideoElement {
            return this._internalTexture.baseTexture.source as HTMLVideoElement;
        }
    }
}