module Zen {

    /**
     * Represents a scroll bar handle, which is used to move the scrollbar.
     */
    export class UIPanelScrollbarHandle extends GameObject {
        private _scrollbar: UIPanelScrollbar;
        private _handleComponent: IComponent;
        private _isDragging: boolean = false;
        private _draggingMouse: IMouseEvent = null;
        private _dragOffset: number;
        private _dragStartPosition: number = 0;
        private _dragStartThreshold: number = 3;
        private _isDown: boolean = false;
        private _scrollConfig: UIPanelScrollbarInfo;

        /**
         * Creates a new scroll bar handle.
         * @param scrollbar The scrollbar to which this handle belongs.
         * @param scrollbarConfig The configuration for the scrollbar.
         */
        public constructor( scrollbar: UIPanelScrollbar, scrollbarConfig: UIPanelScrollbarInfo ) {
            super( new UIPanelScrollbarHandleConfig( scrollbar.name + "_handle" ) );

            this._scrollbar = scrollbar;
            this._scrollConfig = scrollbarConfig;
        }

        /**
         * Returns the size of this handle, appropriate for the direction (ex: height for vertical).
         */
        public get gripSize(): number {
            if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                return this._handleComponent.displayObject.height;
            } else {
                return this._handleComponent.displayObject.width;
            }
        }

        /**
         * Performs initialization and linking routines on this scrollbar handle.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            let handleTemplate = components[this._scrollConfig.handleComponent];
            if ( !Utilities.exists( handleTemplate ) ) {
                throw new Error( `Scrollbar handleComponent named '${this._scrollConfig.handleComponent}' was not found..` );
            }
            this._handleComponent = handleTemplate.clone();
            this.addComponent( this._handleComponent );

            super.initialize( components, behaviors );
        }

        /**
         * Performs preupdate procedures on this scrollbar handle.
         */
        public preupdate(): void {
            if ( Utilities.exists( this._handleComponent ) ) {
                let displayObject = this._handleComponent.displayObject;
                displayObject.bindInteractionEvent( "pointermove", this.onMouseMoveEvent, this );
                displayObject.bindInteractionEvent( "pointerupoutside", this.onUpEvent, this );
                displayObject.bindInteractionEvent( "pointerup", this.onUpEvent, this );
                displayObject.bindInteractionEvent( "pointerdown", this.onDownEvent, this );
            } else {
                zenDiagnostics.warn( "UiPanelScrollbarHandle - '" + this.name + "', Interacton events cannot not be added without a display object." );
            }
        }

        /**
         * Performs update procedures on this panel.
         * @param dt The delta time in seconds since the last frame.
         */
        public update( dt: number ): void {

            // If the user is dragging the mouse and there is an active Mouse Event, the bar will continue to scroll until it is released
            if ( this._isDragging && this._draggingMouse ) {
                if ( !this._isDown ) {
                    this._isDragging = false;
                }

                // If this control is re-entered and still marked as dragging, but no buttons are pressed,
                // the drag state should end and this should abort.
                if ( this._draggingMouse.data.originalEvent instanceof MouseEvent ) {
                    if ( this._draggingMouse.data.originalEvent.buttons === 0 ) {
                        this._isDragging = false;
                        return;
                    }
                }

                let trackSize = this._scrollbar.trackSize;
                let cursorPosition: number;
                let worldScale = this._scrollbar.getWorldTransform().scale;
                if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                    cursorPosition = this._draggingMouse.data.global.y / worldScale.y;
                } else {
                    cursorPosition = this._draggingMouse.data.global.x / worldScale.x;
                }

                // Calculate the percentage based on where the cursor position is within the overall bar.
                let diff = trackSize - this.gripSize;
                let percent = ( cursorPosition - this._dragOffset ) / diff;

                // Keep in bounds
                percent = NumberUtilities.clamp( percent, 0.0, 1.0 );

                // Update panel with position.
                if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                    this._scrollbar.panel.setScrollVertical( percent, true );
                } else {
                    this._scrollbar.panel.setScrollHorizontal( percent, true );
                }
            }
        }

        /**
         * Resizes this handle to the appropriate length for the content and track size.
         * @param contentRatio The content ratio to use for resizing.
         * @param trackSize The total track size of the scrollbar.
         */
        public resize( contentRatio: number, trackSize: number ): void {

            let pos: Vector3;
            let width: number;
            let height: number;
            let x: number;
            let y: number;

            let useStaticSize = this._scrollConfig.handleLength !== undefined;
            let handleSize: number;
            if ( useStaticSize ) {

                // In this case, keep the same size as defined in config. However, the rest of the below calculations
                // are still needed in order to determine correct positioning.
                handleSize = this._scrollConfig.handleLength;
            } else {

                // Resize grip handle 
                handleSize = Math.max( trackSize * contentRatio, this._scrollConfig.minHandleLength );
            }

            // If the hit area height is undefined, calculate it dynamically. Otherwise, use the one defined.
            let useStaticHitSize = this._scrollConfig.hitAreaHeight !== undefined;

            let handleComponentDisplayObject = this._handleComponent.displayObject;
            if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                handleComponentDisplayObject.height = handleSize;
                handleComponentDisplayObject.width = this._scrollConfig.handleWidth;

                // Offset by a negative amount to increase grab space
                x = 0 - ( handleComponentDisplayObject.width / 2 ) - ( this._scrollConfig.hitAreaWidth / 2 );
                y = useStaticHitSize ? ( handleSize / 2 ) - ( this._scrollConfig.hitAreaHeight / 2 ) : 0;

                width = handleComponentDisplayObject.width + this._scrollConfig.hitAreaWidth;
                height = useStaticHitSize ? handleSize + this._scrollConfig.hitAreaHeight : handleSize;
            } else {
                handleComponentDisplayObject.width = handleSize;
                handleComponentDisplayObject.height = this._scrollConfig.handleWidth;

                // Offset by a negative amount to increase grab space
                x = useStaticHitSize ? ( handleComponentDisplayObject.width / 2 ) - ( this._scrollConfig.hitAreaWidth / 2 ) : 0;
                y = 0 - ( handleSize / 2 ) - ( this._scrollConfig.hitAreaWidth / 2 );

                width = useStaticHitSize ? this._scrollConfig.hitAreaHeight : handleComponentDisplayObject.width;
                height = handleSize + this._scrollConfig.hitAreaWidth;
            }

            pos = new Vector3( x, y, 0 );
            this._handleComponent.displayObject.hitArea = new RectangleHitArea( pos, new Vector3( width, height, 0 ) );
        }

        /**
         * Event: Mouse moved in browser window. Updates the position of everything in the scrollgroup
         * @param event
         */
        public onMouseMoveEvent( event: IMouseEvent ): void {
            let worldScale = this._scrollbar.getWorldTransform().scale;
            let cursorPosition: number;

            if ( !this._isDragging ) {
                if ( this._isDown ) {

                    // Start tracking for dragging.
                    if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                        cursorPosition = event.data.global.y * worldScale.y;
                    } else {
                        cursorPosition = event.data.global.x * worldScale.x;
                    }

                    let delta = Math.abs( this._dragStartPosition - cursorPosition );
                    if ( delta > this._dragStartThreshold ) {
                        this._isDragging = true;
                        this._draggingMouse = event;
                    }
                }
            }
        }

        /**
         * Interaction event triggered by the pressing of the mouse or touch.
         */
        protected onDownEvent( event: IMouseEvent ): void {
            this._isDown = true;

            let worldScale = this._scrollbar.getWorldTransform().scale;
            let clickPos: number;
            if ( this._scrollbar.direction === UIPanelScrollbarDirection.VERTICAL ) {
                clickPos = event.data.global.y / worldScale.y;
                this._dragOffset = clickPos - this.transform.position.y;
            } else {
                clickPos = event.data.global.x / worldScale.x;
                this._dragOffset = clickPos - this.transform.position.x;
            }

            this._dragStartPosition = clickPos;
        }

        /**
         * Interaction event triggered by the releasing of the mouse or touch.
         */
        protected onUpEvent( event: IMouseEvent ): void {
            this._isDown = false;
            this._isDragging = false;
            this._dragStartPosition = 0;
            this._dragOffset = 0;
        }
    }
}