module Zen {

    /**
     * Represents a video clip component.
     */
    export class VideoClipComponent extends BaseComponent {

        private _assetName: string;
        private _videoPath: string;
        private _videoClip: IVideoClip;
        private _autoPlay: boolean;
        private _defaultPlaybackRate: number = 1.0;
        private _loop: boolean = false;

        /**
         * Creates a new instance of a video clip component.
         * @param config The configuration for this component.
         */
        public constructor( config: VideoClipComponentConfig ) {
            super( config );

            this._assetName = config.assetName;
            let asset = AssetManager.getAsset( this._assetName );
            if ( asset ) {
                this._videoPath = asset.url;
            }

            this._autoPlay = config.autoPlay;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            if ( this._videoClip ) {
                this._videoClip.destroy();
                this._videoClip = undefined;
            }
            super.destroy();
        }

        /**
         * Gets the asset name of this component.
         */
        public get assetName(): string {
            return this._assetName;
        }

        /**
         * Gets whether this component is set yo play automatically.
         */
        public get autoPlay(): boolean {
            if ( this._isLoaded ) {
                this._autoPlay = this.getHTMLVideoElement().autoplay;
            }
            return this._autoPlay;
        }

        /**
         * Gets whether this component is set yo play automatically.
         * @param value Whether this component is set yo play automatically.
         */
        public set autoPlay( value: boolean ) {
            this._autoPlay = value;
            if ( this._isLoaded ) {
                this.getHTMLVideoElement().autoplay = value;
            }
        }

        /**
         * Sets a callback which is executed when the video completes.
         * @param value The callback to be set.
         */
        public set onComplete( value: () => void ) {
            if ( this._videoClip ) {
                this._videoClip.onComplete = value;
            }
        }

        /**
         * Gets the video clip reference from this component.
         */
        public get clip(): IVideoClip {
            return this._videoClip;
        }

        /**
         * Returns a TimeRanges object that indicates the ranges of the media source that the browser has bufferend (if any)
         * at the moment the buffered property is accessed (read only)
         */
        public get buffered(): TimeRanges {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.buffered;
            } else {
                return undefined;
            }
        }

        /**
         * Returns a string with the absolute URL of the chosen media resource. (read only)
         */
        public get currentSrc(): string {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.currentSrc;
            } else {
                return undefined;
            }
        }

        /**
         * Retrieves the elapsed time in seconds from the current video frame from the beginning of the video.
         */
        public get currentTime(): number {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.currentTime;
            } else {
                return null;
            }
        }

        /**
         * Positions the video playback frame to the frame a specified number of seconds into the video
         * @param value: floating point number in seconds of time
         */
        public set currentTime( value: number ) {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                elem.currentTime = value;
            } else {
                zenDiagnostics.error( "Attempt to set the current time in an undefined HTMLVideoElement." );
            }
        }

        /**
         * Gets a number indicating the default playback rate for the media.
         */
        public get defaultPlaybackRate(): number {
            if ( this.isLoaded ) {
                this._defaultPlaybackRate = this.getHTMLVideoElement().defaultPlaybackRate;
            }

            return this._defaultPlaybackRate;
        }

        /**
         * Sets a number indicating the default playback rate for the media.
         * @param value The floating point playback rate.
         */
        public set defaultPlaybackRate( value: number ) {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined && this.isLoaded ) {
                elem.defaultPlaybackRate = value;
                this._defaultPlaybackRate = value;
            } else {
                this._defaultPlaybackRate = value; // for load processing
            }
        }

        /**
         * Returns a floating point number indicating the length of the media in seconds, or 0 if no media data is available.
         */
        public get duration(): number {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.duration;
            } else {
                return 0;
            }
        }

        /**
         * Returns a Boolean that indicates whether the media element has finished playing.
         * Returns null if the HTMLVideoElement doesn't exist
         */
        public get ended(): boolean {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.ended;
            } else {
                return null;
            }
        }

        /**
         * Sets a value indicating if this video should loop.
         */
        public get loop(): boolean {
            if ( this._isLoaded ) {
                this._loop = this.getHTMLVideoElement().loop;
            }
            return this._loop;
        }

        /**
         * Sets a value indicating if this video should loop.
         * @param boolean Set to true to cause video to loops playback once played.
         */
        public set loop( value: boolean ) {
            this._loop = value;
            if ( this._isLoaded ) {
                this.getHTMLVideoElement().loop = value;
            }
        }

        /**
         * Indicates if the video is currently paused.
         */
        public get paused(): boolean {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.paused;
            } else {
                return false;
            }
        }

        /**
         * Returns an unsigned long number containing the intrinsic height of the resource in CSS pixels,
         * taking into account the dimensions, aspect ratio, clean aperture, resolution, and so forth,
         * as defined for the format used by the resource. If the element's ready state is HAVE_NOTHING,
         * the value is 0. (read only)
         */
        public get videoHeight(): number {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.videoHeight;
            } else {
                return 0;
            }
        }

        /**
         * Returns an unsigned long number containing the intrinsic width of the resource in CSS pixels,
         * taking into account the dimensions, aspect ratio, clean aperture, resolution, and so forth,
         * as defined for the format used by the resource. If the element's ready state is HAVE_NOTHING,
         * the value is 0. (read only)
         */
        public get videoWidth(): number {
            let elem: HTMLVideoElement = this.getHTMLVideoElement();
            if ( elem !== undefined ) {
                return elem.videoWidth;
            } else {
                return 0;
            }
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this._isLoaded ) {
                this._videoClip = RenderManager.createAdapterObject<IVideoClip>( AdapterObjectType.VIDEO_CLIP, this._videoPath );
                this.setDisplayObject( this._videoClip );

                this.getHTMLVideoElement().defaultPlaybackRate = this._defaultPlaybackRate;
                this.getHTMLVideoElement().loop = this._loop;

                super.load();

                this.getHTMLVideoElement().autoplay = this._autoPlay;

                // if ( this._autoPlay ) {
                //     this.play();
                // }
            }
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._videoClip !== undefined ) {
                    this.stop();
                    this.gameObject.container.removeChild( this._videoClip );
                    this._videoClip.destroy();
                    this._videoClip = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): VideoClipComponent {
            let cloneObj = new VideoClipComponent( this._config as VideoClipComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Sets visibility for this video clip. This also sets isVisible, but optionally plays at the same time.
         * @param visible Indicates if this video clip should be visible.
         * @param play Indicates if this clip should play unpon becoming visible.
         */
        public setVisibility( vis: boolean, play: boolean ): void {
            this.isVisible = vis;
            if ( play && vis ) {
                this.play();
            }
        }

        /**
         * Performs update routines on this component.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {

            // NOTE: This was here already. Not sure why load would be called every update. Disabling for now.
            // if ( !this.isLoaded ) {
            //     this.load();
            // }
        }

        /**
         * Returns the HTMLVideoElement used by this component.
         */
        public getHTMLVideoElement(): HTMLVideoElement {
            return this._videoClip.getHTMLVideoElement();
        }

        /**
         * Stops this video.
         */
        public stop(): void {
            if ( this.isLoaded ) {
                this.getHTMLVideoElement().pause();
            }
        }

        /**
         * Plays this video.
         */
        public play(): void {
            if ( this.isLoaded ) {
                this.getHTMLVideoElement().play();
            }
        }
    }
}