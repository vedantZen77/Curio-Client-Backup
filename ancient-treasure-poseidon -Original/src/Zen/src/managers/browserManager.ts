/// <reference path="../signals/baseSignal.ts" />

module Zen {

    /**
     * A collection of browser-specific messages.
     */
    export enum BrowserManagerMessage {

        /**
         * Used for window resize events.
         */
        WINDOW_SIZE_CHANGED_INTERNAL = "WINDOW_SIZE_CHANGED_INTERNAL",
    }

    /**
     * Manages browser-specific behaviour.
     * TODO: This class needs attention. It is carried over from the BaseGame split, but needs to be revisited for simplification
     * and code standards at a later time.
     */
    export class BrowserManager {

        /**
         * Posted when the orientation changes with the parcel as the new orientation.
         */
        public static readonly MESSAGE_ORIENTATION_CHANGED: string = "OrientationChanged";

        /**
         * The signal which is emitted from when an orientation change occurs.
         * The emitted value will be the new orientation.
         */
        public static readonly ORIENTATION_CHANGED_SIGNAL: BaseSignal = new BaseSignal();

        /**
         * Whether pointer events (pointermove, pointerup, pointerdown) are supported
         */
        public static readonly SUPPORTS_POINTER_EVENTS: boolean = ( !!( ( window as any ).PointerEvent ) );

        private static _windowResizePending: boolean;
        private static _resizeAccumulator: number;
        private static _prevInnerHeight: number;
        private static _prevInnerWidth: number;
        private static _resetScrollOnResize: boolean;

        private static _currentDeviceOrientation: Orientation;

        /**
         * Private constructor ensures singleton pattern.
         */
        private constructor() {
        }

        /**
         * Configures this browser manager from the provided JSON configuration.
         * @param jsonConfiguration
         */
        public static populateFromJson( jsonConfiguration: any ): void {
            BrowserManager._resetScrollOnResize = Boolean( BrowserManager.getPropertyOrDefault( jsonConfiguration, "resetScrollOnResize", true ) );
        }

        /**
         * Performs initialization routines on this browser manager.
         */
        public static initialize(): void {

            BrowserManager._resizeAccumulator = 0.0; // start off with no accumulated timing
            BrowserManager._prevInnerHeight = window.innerHeight;
            BrowserManager._prevInnerWidth = window.innerWidth;

            MessagePublisher.subscribe( BrowserManagerMessage.WINDOW_SIZE_CHANGED_INTERNAL, BrowserManager.onMessage );
            if (
                ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) &&
                ( DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS )
            ) {
                MessagePublisher.subscribe( SystemMessage.WINDOW_SIZE_CHANGED, BrowserManager.onResetScroll );

                window.addEventListener( "pagehide", BrowserManager.visibilityChangedDelayed );
                window.addEventListener( "pageshow", BrowserManager.visibilityChangedDelayed );
            } else {
                window.addEventListener( "pagehide", BrowserManager.visibilityChanged );
                window.addEventListener( "pageshow", BrowserManager.visibilityChanged );
            }

            // Window events.
            window.addEventListener( "resize", BrowserManager.windowSizeChanged );
            document.addEventListener( "visibilitychange", BrowserManager.visibilityChanged, false );
            window.addEventListener( "keydown", BrowserManager.windowKeyDown );
            window.addEventListener( "keyup", BrowserManager.windowKeyUp );
            window.addEventListener( "keypress", BrowserManager.windowKeypress );
            window.addEventListener( "error", BrowserManager.windowError );
            window.addEventListener( "unload", BrowserManager.windowUnload );
            window.addEventListener( "wheel", BrowserManager.windowMouseWheel );
            window.addEventListener( "mousedown", BrowserManager.windowMouseDown );
            window.addEventListener( "touchstart", BrowserManager.windowMouseDown );
            window.addEventListener( "mouseup", BrowserManager.windowMouseUp );
            window.addEventListener( "touchend", BrowserManager.windowMouseUp );
            window.addEventListener( "mouseout", BrowserManager.windowMouseOut );
            window.addEventListener( "blur", BrowserManager.windowBlur );
            window.addEventListener( "focus", BrowserManager.windowFocus );
        }

        /**
         * Performs update routines on this browser manager.
         * @param dt
         */
        public static update( dt: number ): void {

            // Aid render frame testing
            if ( BrowserManager._windowResizePending ) {
                BrowserManager._windowResizePending = false;
                BrowserManager.doWindowResize();
            }

            // Accumulator for firing off a resize every _resizePollTime seconds
            BrowserManager._resizeAccumulator += dt;

            // In seconds (set to 1.5 usually) // NOTE: removed gameConfig.refreshPollTime, will investigate if this whole block can be removed.
            if ( BrowserManager._resizeAccumulator >= 1.5 ) {

                // Check for a difference in current and last inner dimensions. Only force a resize if reported values are different/
                if (
                    ( BrowserManager._prevInnerHeight !== window.innerHeight ) ||
                    ( BrowserManager._prevInnerWidth !== window.innerWidth )
                ) {
                    BrowserManager._resizeAccumulator = 0.0; // reset the timing accumulator

                    if (
                        ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) &&
                        ( DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS ) &&
                        ( Math.abs( window.innerHeight - BrowserManager._prevInnerHeight ) <= window.devicePixelRatio )
                    ) {
                        // Don't do anything!
                    } else {
                        // do a resize by setting the sizes changed flag
                        BrowserManager.onWindowResize();
                        if ( BrowserManager._resetScrollOnResize ) {
                            window.scroll( 0, 0 ); // scroll back to the 0,0 position in case the keyboard is/was open and safari got all confused
                        }
                    }
                }
            }
        }

        /** Handles a resume. */
        public static resume(): void {

            // sometimes (ipad mini mainly) does not properly scale after unlocking
            BrowserManager._resizeAccumulator = 0.0; // reset the timing accumulator

            BrowserManager.onWindowResize();

            if ( BrowserManager._resetScrollOnResize ) {
                window.scroll( 0, 0 ); // scroll back to the 0,0 position in case the keyboard is/was open and safari got all confused
            }
        }

        /**
         * Internal browser event handler.
         */
        public static onWindowResize(): void {
            BrowserManager._windowResizePending = true;

            // TODO: gameConfig.refreshPollTime was removed. Investigate removing this.
            BrowserManager._resizeAccumulator = /*this.gameConfig.refreshPollTime*/ 1.5 - 0.001;
        }

        /**
         * Internal browser event handler.
         */
        public static onOrientationChanged() {

            // zenDiagnostics.info("BaseGame::onOrientationChanged() reported width: " + window.innerWidth +
            //     ", height: " + window.innerHeight + ", orientation: " + window.orientation);

            if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.DESKTOP ) {
                BrowserManager.ORIENTATION_CHANGED_SIGNAL.emit( Zen.BasicDeviceType.DESKTOP );
                Zen.Message.postPriority( this.MESSAGE_ORIENTATION_CHANGED, "desktop" );
                Zen.Message.postPriority( this.MESSAGE_ORIENTATION_CHANGED + ":" + "desktop" );
            } else {

                try {
                    if ( DeviceCapabilities.detectedBrowser !== Browser.INTERNET_EXPLODER ) {
                        // This is to correct the improper reporting of innerWidth and innerHeight when browser tabs are present in iOS.
                        window.dispatchEvent( new Event( "resize" ) );
                    }
                } catch ( e ) {
                    zenDiagnostics.error( "...BaseGame::onOrientationChanged() ERROR: " + e );
                }

                let deviceInfo = DeviceCapabilities.getDeviceInformation();
                this._currentDeviceOrientation = deviceInfo.orientation;
                BrowserManager.ORIENTATION_CHANGED_SIGNAL.emit( deviceInfo.orientation );

                Zen.Message.postPriority( this.MESSAGE_ORIENTATION_CHANGED, deviceInfo.orientation );
                Zen.Message.postPriority( this.MESSAGE_ORIENTATION_CHANGED + ":" + deviceInfo.orientation );
            }
        }

        /**
         * Internal message handler.
         * @param msg - Message instance
         *
         * @desc This class utilizes a central message handler, having it's subscription callbacks to
         *       onMessage to route processing of the various messages to appropriate methods (or objects).
         *       The base class onMessage will attempt to find a handler of the form "on"+msg.Code method to handle
         *       message processing if the code is not processed within a case or specific if
         */
        public static onMessage( msg: IMessage ): boolean {

            switch ( msg.code ) {
                case BrowserManagerMessage.WINDOW_SIZE_CHANGED_INTERNAL: {
                    BrowserManager.onWindowResize();
                    return true;
                }
            }

            return false;
        }

        /**
         * Refreshes the scroll position of the page
         * @param delay Delay before refreshing scroll, in ms
         */
        public static refreshScroll( delay?: number ) {
            if ( delay !== undefined ) {
                // Set the scroll back to normal after a delay. This allows the fullscreen to fully activate first, so we don't get the jittery scroll fighting.
                // We wouldn't really need this, but elements added by V can be scrolled away rather than being fixed,
                // so you can push elements off screen and not get them back.
                setTimeout( () => {
                    window.scrollTo( 0, 0 );
                    document.body.scrollTop = 0;
                    document.body.scrollLeft = 0;
                }, delay );
            } else {
                window.scrollTo( 0, 0 );
                document.body.scrollTop = 0;
                document.body.scrollLeft = 0;
            }
        }

        private static getPropertyOrDefault( jsonConfiguration: any, propertyName: string, defaultValue: any ): any {

            // Check overrides for current browser first
            let overrides = jsonConfiguration.browserSettings.overrides;
            if ( overrides !== undefined && overrides[DeviceCapabilities.detectedBrowser] !== undefined ) {
                if ( overrides[DeviceCapabilities.detectedBrowser][propertyName] !== undefined ) {
                    return overrides[DeviceCapabilities.detectedBrowser][propertyName];
                }
            }

            // If no override exists, try to get that property if it exists.
            if ( jsonConfiguration.browserSettings[propertyName] !== undefined ) {
                return jsonConfiguration.browserSettings[propertyName];
            }

            // Return the default in the case neither are found.
            return defaultValue;
        }

        /**
         * This is to reposition any screen containers after a window reposition. For example, reposition the UI container
         * on a full screen canvas.
         */
        private static repositionScreenElements(): void {
        }

        /**
         * Handles how the default canvases should be resized. ("game" and "ui")
         * In this case, game canvas is sized to maximum that can retain
         * the correct aspect ratio and the ui canvas is always the full inner
         * dimensions of the window.
         */
        private static doWindowResize(): void {
            let deviceInfo = DeviceCapabilities.getDeviceInformation();
            let newOrientation = deviceInfo.orientation;
            if ( newOrientation !== this._currentDeviceOrientation ) {
                BrowserManager.onOrientationChanged();
            }

            BrowserManager._prevInnerHeight = window.innerHeight;
            BrowserManager._prevInnerWidth = window.innerWidth;
            let didResize: boolean = RenderManager.resize( window.innerWidth, window.innerHeight );

            if ( BrowserManager._resetScrollOnResize ) {

                // doWindowResize will be called in the update cycle at most once per frame and likely after any corrective
                // scrolling so we scroll again if need be just in case a browser got freaky between things.
                window.scroll( 0, 0 ); // scroll back to the 0,0 position in case the keyboard is/was open and safari got all confused
            }

            // notify game about this resize event we have processed
            let dims: number[] = [screen.width, screen.height, window.innerWidth, window.innerHeight];
            if ( DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS ) {
                // iOS/webkit does not like changing html elements (canvas) here, we wait until the next frame.
                // this is why we send this message with normal priority.
                // Otherwise, immediate resizing results in a smoother orientation transition.
                Message.post( SystemMessage.WINDOW_SIZE_CHANGED, dims );
            } else {
                // fine for desktop and android.  The immediate resizing results in a smoother orientation transition.
                // this is why we send this message with high priority (broadcast), so it gets processed right now.
                Message.postPriority( SystemMessage.WINDOW_SIZE_CHANGED, dims );
            }

            // Only go through these motions if something actually moved, because this could
            // be potentially expensive...
            if ( didResize ) {
                BrowserManager.repositionScreenElements();

                // Also cause the CSS to do a reposition so things don't get misaligned on orientation change. Particularly
                // likely for CSS animation
                document.body.style.display = "none";
                document.body.style.display = "block";
            }

            // In V's case, you can't resize the body; you have to resize the actual viewport.
            let viewport: any;
            let viewportId = Zen.DataManager.getValue<string>( Zen.Data.Engine.VIEWPORT_ID );
            if ( viewportId !== undefined ) {
                viewport = document.getElementById( viewportId );
            }

            if ( viewport && Zen.Engine.game.gameConfig && !Zen.Engine.game.gameConfig.useExternalScaler ) {
                let dpr = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
                let newHeight = Math.max( window.innerHeight / dpr, window.innerHeight );
                let newWidth = Math.max( window.innerWidth / dpr, window.innerWidth );

                viewport.style.position = "relative";
                viewport.style.height = newHeight + "px";
                viewport.style.width = newWidth + "px";
            }
        }

        /**
         * Global js window unload handler
         */
        private static windowUnload(): void {
            try {
                Engine.stop();
            } catch ( e ) {
                zenDiagnostics.warn( "Window Unload failed." + e );
            }
        }

        /**
         * Global js window resize handler
         */
        private static windowSizeChanged(): void {

            // zenDiagnostics.info("main windowSizeChanged() Screen w:" + screen.width + " x h:" + screen.height +
            //     ", Window w:" + window.innerWidth + " x h:" + window.innerHeight);

            let dimensions: number[] = [screen.width, screen.height, window.innerWidth, window.innerHeight];

            Message.postPriority( BrowserManagerMessage.WINDOW_SIZE_CHANGED_INTERNAL, dimensions );
        }

        /**
         * Global js window visibility changed handler.
         */
        private static visibilityChangedDelayed(): void {
            window.setTimeout( BrowserManager.visibilityChanged, 500 );
        }

        /**
         * Global js window visibility changed handler.
         */
        private static visibilityChanged(): void {
            if ( document.hidden ) {
                Engine.pause();
            } else {
                Engine.resume();

                if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                    window.setTimeout( BrowserManager.windowSizeChanged, 500 );
                }
            }
        }

        /**
         * Global js window blur handler
         * @param e
         */
        private static windowBlur( e ): void {
            Message.postPriority( SystemMessage.WINDOW_BLUR, e );
        }

        /**
         * Global js window focus handler
         * @param e
         */
        private static windowFocus( e ): void {
            Message.postPriority( SystemMessage.WINDOW_FOCUS, e );
        }

        /**
         * Global js window key press handler
         * @param e
         */
        private static windowKeypress( e ): void {
            Message.postPriority( SystemMessage.KEY_PRESS, e );
        }

        /**
         * Global js window key up handler
         * @param e
         */
        private static windowKeyUp( e ): void {
            Message.postPriority( SystemMessage.KEY_UP, e );
        }

        /**
         * Global js window key down handler
         * @param e
         */
        private static windowKeyDown( e ): void {
            Message.postPriority( SystemMessage.KEY_DOWN, e );
        }

        /**
         * Global js window error handler
         * @param e
         */
        private static windowError( e ): void {
            let error = "main windowError()\n";
            for ( let item of Object.keys( e ) ) {
                error = error + String( item ) + ": " + String( e[item] + "\n " );
            }
            zenDiagnostics.error( error );
        }

        /**
         * Global js window mouse down handler
         * @param e
         */
        private static windowMouseDown( e ): void {
            Message.postPriority( SystemMessage.WINDOW_MOUSE_DOWN, e );
        }

        /**
         * Global js window mouse up handler
         * @param e
         */
        private static windowMouseUp( e ): void {
            Message.postPriority( SystemMessage.WINDOW_MOUSE_UP, e );
        }

        /**
         * Global js window mouse out handler
         * @param e
         */
        private static windowMouseOut( e ): void {
            Message.postPriority( SystemMessage.WINDOW_MOUSE_OUT, e );
        }

        /**
         * Global js window mouse wheel handler
         * @param e The mouse wheel event.
         */
        private static windowMouseWheel( e: WheelEvent ): void {
            Message.postPriority( SystemMessage.MOUSE_WHEEL, e );
        }

        private static onResetScroll( msg: IMessage ): boolean {
            window.scrollTo( 0, 0 );
            window.setTimeout( () => window.scrollTo( 0, 1 ), 1000 );
            return true;
        }
    }
}