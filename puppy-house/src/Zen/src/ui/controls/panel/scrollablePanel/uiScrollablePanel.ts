/// <reference path="../../uiControl.ts" />
/// <reference path="uiPanelScrollbarInfo.ts" />

module Zen {

    /**
     * A specialized UI panel which also supports scrolling its contents.
     */
    export class UIScrollablePanel extends UIPanel {

        private _contentRatio: Vector2 = Vector2.one;
        private _scrollInertia: Vector2 = Vector2.zero;
        private _scrollInertiaMultiplier: number = 1;
        private _scrollInertiaDecay: number = 0.5;
        private _scrollbarConfig: UIPanelScrollbarInfo;

        // Trackers for orientation updates to scrolling.
        private _scrollDirty: boolean = false;
        private _scrollDirtySkipFrames: number = 0;

        // Holds the values of scroll percentages on orientation change to be updated in a future frame.
        private _previousScrolledPercentV: number = 0;
        private _previousScrolledPercentH: number = 0;

        /**
         * Dynamic child added to the control to wrap the `_content` child and manage scroll clipping and positioning.
         */
        protected _scrollContainer: UIScrollContainer;

        /**
         * Dynamic child added to the control to house any horizontal and vertical scrollbars.
         */
        protected _funcDisplay: UIFunctionalDisplay;

        /**
         * Clipping object for the scroll region, allowing the UI control itself to still 
         * have a separate one assigned per normal.
         */
        protected _scrollClip: IClippingObject;

        /**
         * Special hit area applied to scroll regions.  Used to define custom dimensions than what a `_hitAreaObject` would have.
         */
        protected _contentHitArea: IDisplayObject;

        /**
         * Cache of the scroll clipping area dimensions, which is used to update the actual clipping area for the scroll region.
         */
        protected _scrollClipRect: Rectangle;

        /**
         * Current position of the scrollable content in the vertical direction.
         */
        protected _scrolledPercentV: number = 0;

        /**
         * Current position of the scrollable content in the horizontal direction.
         */
        protected _scrolledPercentH: number = 0;

        /**
         * Percentage to adjust the scrollbars for each tick of mousewheel activity.
         */
        protected _scrollTickAmount: number = 0.1;

        /**
         * Whether to react to mousewheel activity when the mouse is within the bounds of this control (`true`) or globally (`false`).
         */
        protected _scrollWheelShouldBoundsCheck: boolean = true;

        /**
         * The graphical scrollbar which represents the vertical scroll position and allows user interaction.
         */
        protected _vScrollbar: UIPanelScrollbar;

        /**
         * The graphical scrollbar which represents the horizontal scroll position and allows user interaction.
         */
        protected _hScrollbar: UIPanelScrollbar;

        /**
         * Constructs a new instance of a UI Panel control.
         * @param config The configuration for this panel.
         */
        public constructor( config: UIPanelConfig ) {
            super( config );

            // Only create scrollbars if the control actually needs scrollbars one way or another
            if ( ( this._layoutInformation.scrollbars !== undefined ) || this.scrollingAllowed() ) {
                this._scrollClipRect = new Rectangle();

                // Always create a clipping area, in case the layoutInformation changes dynamically to scroll or clip.
                this._scrollClipRect.size.setValues( this.size.width, this.size.height, 0 );
                this._scrollClip = RenderManager.getRenderer().getClippingObject( this._scrollClipRect );

                if ( this._layoutInformation.scrollbars !== undefined ) {
                    this._scrollbarConfig = this._layoutInformation.scrollbars;
                } else {
                    this._scrollbarConfig = UIPanelScrollbarInfo.default;
                }
            }
        }

        /**
         * Unloads resources held by this object.
         */
        public destroy(): void {
            super.destroy();

            // Created via constructor, so should always be present until destroy is called
            if ( this._funcDisplay ) {
                this._funcDisplay.destroy();
                this._funcDisplay = undefined;
            }

            if ( this._scrollContainer ) {
                this._scrollContainer.destroy();
                this._scrollContainer = undefined;
            }
        }

        /**
         * Returns a copy of the content ratio of this panel. The content ratio is the ratio
         * of this panels size to the size of the content.
         */
        public get contentRatio(): Vector2 {
            return this._contentRatio.clone();
        }

        /**
         * Horizontal scroll percent.
         */
        public get scrolledPercentH(): number {
            return this._scrolledPercentH;
        }

        /**
         * Vertical scroll percent.
         */
        public get scrolledPercentV(): number {
            return this._scrolledPercentV;
        }

        /**
         * Performs initialization and linking routines on this panel.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Create a container for additional, functional display items, such as scroll bars.
            let funcDisplayConfig = new GameObjectConfig();
            funcDisplayConfig.name = this.name + "_funcDisplay";
            this._funcDisplay = new UIFunctionalDisplay( funcDisplayConfig );

            // Create a wrapper for content to potentially apply clipping to.
            let scrollContainerConfig = new UIControlConfig();
            scrollContainerConfig.name = this.name + "_scrollContainer";
            this._scrollContainer = new UIScrollContainer( scrollContainerConfig );

            if ( this.scrollingAllowed() ) {

                if ( this._scrollbarConfig !== undefined ) {
                    // Vertical scrollbar
                    this._vScrollbar = new UIPanelScrollbar( this, UIPanelScrollbarDirection.VERTICAL, this._scrollbarConfig );
                    this._vScrollbar.isVisible = false;
                    this._funcDisplay.addChild( this._vScrollbar );

                    // Horizontal scrollbar
                    this._hScrollbar = new UIPanelScrollbar( this, UIPanelScrollbarDirection.HORIZONTAL, this._scrollbarConfig );
                    this._hScrollbar.isVisible = false;
                    this._funcDisplay.addChild( this._hScrollbar );

                    if ( this._layoutInformation.overflowXMode === UIOverflowMode.SCROLL_NO_BARS ) {
                        this._hScrollbar.isVisible = false;
                        this._hScrollbar.disable();
                    }

                    if ( this._layoutInformation.overflowYMode === UIOverflowMode.SCROLL_NO_BARS ) {
                        this._vScrollbar.isVisible = false;
                        this._vScrollbar.disable();
                    }
                }

                // Mark this control as draggable if scrolling is allowed so dragging over it scrolls it.
                this._isDraggable = true;

                this.subscribe( SystemMessage.MOUSE_WHEEL, this.onMessage.bind( this ) );

            }

            super.initialize( components, behaviors );
            this._funcDisplay.initialize( components, behaviors );
        }

        /**
         * Performs pre-update routines on this control.
         */
        public preupdate(): void {
            super.preupdate();

            if ( this._isPreupdatePending ) {
                return;
            }

            // Attach clipping area if appropriate.
            if ( this.shouldClip() ) {
                this._scrollContainer.container.setClippingObject( this._scrollClip );
            }

            // Add some more interactions.
            if ( this.scrollingAllowed() ) {
                this._contentHitArea = this.createContentHitArea( this.display.container );

                // Bind input events.
                this.addContentInteractionEvents();
            }
        }

        /**
         * Call after _contentHitAreaComponent has changed size to update the _contentHitAreaObject to match
         * the given position and size
         * @param position The position of the content hit area.
         * @param size The size of the content hit area.
         */
        public updateContentHitArea( position: Vector3, size: Vector3 ): void {

            // Use the dimensions of our source hit area display component as our hit area's size
            if ( Utilities.exists( this._contentHitArea ) ) {
                this._contentHitArea.hitArea = new RectangleHitArea( position, size );
            }
        }

        /**
         * Performs update procedures on this panel.
         * @param dt The delta time in seconds since the last frame.
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( !this._isLoaded || this._isDown ) {
                return;
            }

            // Update scrolling clip area
            if ( this.isVisible ) {
                this.updateClipRect();
            }

            // Perform scrolling updates if need be. This flag is only set on an orientation change.
            if ( this._scrollDirty ) {

                // Make sure to skip a frame.
                this._scrollDirtySkipFrames++;
                if ( this._scrollDirtySkipFrames > 1 ) {

                    // Perform the scrolling recalculation and reset the flags.
                    this.calculateContentExtents();
                    this.updateClipRect();
                    this.setScrollHorizontal( this._previousScrolledPercentH );
                    this.setScrollVertical( this._previousScrolledPercentV );

                    this._scrollDirtySkipFrames = 0;
                    this._scrollDirty = false;
                }

                // Return early, as none of the scroll inertia stuff below should be done until the orientation changes have taken place.
                return;
            }

            // If scrolling is allowed and if there is no inertia, process. Do not apply inertia if currently being dragged.
            if ( !this._isDragging && this.scrollingAllowed() && !this._scrollInertia.equals( Vector2.zero ) ) {

                // If inertia is really small, clamp it down to 0.
                if ( Math.abs( this._scrollInertia.x ) <= 1 ) {
                    this._scrollInertia.x = 0;
                }

                if ( Math.abs( this._scrollInertia.y ) <= 1 ) {
                    this._scrollInertia.y = 0;
                }

                // TODO: translate inertia into scroll percentage.
                // Get the difference between the window and the content in both directions.
                let diff = this.contentExtents.clone().subtract( this.size );

                // Get the percentage change by mouseDelta / diff
                let percentChange = Vector2.zero;

                // Prevent divide by zero.
                if ( diff.x !== 0 ) {
                    percentChange.setX( this._scrollInertia.x / diff.x );
                }
                if ( diff.y !== 0 ) {
                    percentChange.setY( this._scrollInertia.y / diff.y );
                }

                // Subtract because this motion requires the opposite scrolling effect to occur.
                this._scrolledPercentH -= percentChange.x;
                this._scrolledPercentV -= percentChange.y;

                // TODO: Figure out the primary scroll direction based on the drag start direction.
                this.setScrollVertical( this._scrolledPercentV );
                this.setScrollHorizontal( this._scrolledPercentH );

                // Decay inertia. TODO: Might want to use tweens for this.

                if ( this._scrollInertia.x !== 0 ) {
                    this._scrollInertia.x += ( this._scrollInertia.x > 0 ) ? -this._scrollInertiaDecay : this._scrollInertiaDecay;
                }

                if ( this._scrollInertia.y !== 0 ) {
                    this._scrollInertia.y += ( this._scrollInertia.y > 0 ) ? -this._scrollInertiaDecay : this._scrollInertiaDecay;
                }
            }

            if ( !this._scrollInertia.equals( Vector2.zero ) ) {
                let parcel: IUIScrollUpdate = { name: this.name, percentH: this._scrolledPercentH, percentV: this._scrolledPercentV };
                Message.post( UIMessage.SCROLL_UPDATE, parcel );
            }
        }

        /**
         * Performs unloading routines on this game object. An unloaded game object releases rendering or other resources.
         * The engine unloads game objects automatically when a level is unloaded.
         * NOTE: It is prepefered NOT to load/unload game objects directly by game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public unload(): void {
            if ( this.isLoaded ) {
                this._scrollContainer.unload();
                this.removeChild( this._scrollContainer );

                this._funcDisplay.unload();
                this.removeChild( this._funcDisplay );

                super.unload();
            }
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UIScrollablePanel {
            let clone = new UIScrollablePanel( this._config as UIScrollablePanelConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Sets the vertical scroll percentage of this panel.
         * @param percent The percentage to scroll vertically [0-1].
         * @param cancelInertia Optionally cancels inertia. Default: false
         */
        public setScrollHorizontal( percent: number, cancelInertia: boolean = false ): void {
            if ( cancelInertia ) {
                this._scrollInertia.setValues( 0, 0 );
            }

            this._scrolledPercentH = NumberUtilities.clamp( percent, 0.0, 1.0 );

            // Determine the vertical offset based on the content ratio.
            let contentSize = this._contentExtents.x + this.layoutInformation.padding.left; // + this.layoutInformation.padding.right;
            let panelScrollAreaSize = contentSize - this.size.width;

            let offset = panelScrollAreaSize * this._scrolledPercentH;
            this.content.transform.position.x = -offset;

            // Update handle position.
            if ( this._hScrollbar ) {
                this._hScrollbar.setScrollPercent( this._scrolledPercentH );
            }

            // Post scroll update
            let parcel: IUIScrollUpdate = { name: this.name, percentH: this._scrolledPercentH, percentV: this._scrolledPercentV };
            Message.post( UIMessage.SCROLL_UPDATE, parcel );
        }

        /**
         * Sets the vertical scroll percentage of this panel.
         * @param percent The percentage to scroll vertically [0-1].
         * @param cancelInertia Optionally cancels inertia. Default: false
         */
        public setScrollVertical( percent: number, cancelInertia: boolean = false ): void {
            if ( cancelInertia ) {
                this._scrollInertia.setValues( 0, 0 );
            }

            this._scrolledPercentV = NumberUtilities.clamp( percent, 0.0, 1.0 );

            // Determine the vertical offset based on the content ratio.
            let contentSize = this._contentExtents.y + this.layoutInformation.padding.bottom; // + this.layoutInformation.padding.top;
            let panelScrollAreaSize = contentSize - this.size.height;

            let offset = panelScrollAreaSize * this._scrolledPercentV;
            this.content.transform.position.y = -offset;

            // Update handle position.
            if ( this._vScrollbar ) {
                this._vScrollbar.setScrollPercent( this._scrolledPercentV );
            }

            // Post scroll update
            let parcel: IUIScrollUpdate = { name: this.name, percentH: this._scrolledPercentH, percentV: this._scrolledPercentV };
            Message.post( UIMessage.SCROLL_UPDATE, parcel );
        }

        /**
         * The message handler override for this control.
         * @param message The message to be handled.
         */
        public onMessage( message: IMessage ): boolean {
            switch ( message.code ) {
                case SystemMessage.MOUSE_WHEEL:

                    // Only process this if there is a message parcel which is a WheelEvent.
                    if ( Utilities.exists( message.parcel ) && message.parcel instanceof WheelEvent ) {
                        let shouldScroll: boolean = true;
                        if ( this._scrollWheelShouldBoundsCheck ) {
                            shouldScroll = this.checkWheelEventInBounds( message.parcel );
                        }

                        if ( shouldScroll ) {

                            // NOTE: Only care about vertical scrolling from the mouse wheel.
                            let delta: number = message.parcel.deltaY;
                            if ( delta !== 0.0 ) {

                                // Clamp the wheel delta to some sane values, as browsers report this differently.
                                delta = NumberUtilities.clamp( delta, -1.0, 1.0 );
                                this.onMouseWheelEvent( delta );
                            }
                        }
                    }
                    return true;
                case BrowserManagerMessage.WINDOW_SIZE_CHANGED_INTERNAL:

                    // When the window is resize, the clipping area must be recalculated accordingly.
                    this.updateClipRect();

                    // NOTE: purposely not returning here because other things might need to handle this broadcast message.
                    break;
            }

            return super.onMessage( message );
        }

        /**
         * Handle orientation change. NOTE: This object must have deviceOverrides configured for this to be called.
         * @param deviceOverride
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( orientationConfig !== undefined ) {

                // Only perform this check for objects which can scroll.
                if ( this.scrollableX( this.contentExtents.x, this.size.width ) || this.scrollableY( this.contentExtents.y, this.size.height ) ) {

                    // This has to be deferred until the next frame, as all size/position updates will not be complete until then.
                    // Save off the scroll percents and flag scrolling as needing an update.
                    this._previousScrolledPercentH = this._scrolledPercentH;
                    this._previousScrolledPercentV = this._scrolledPercentV;
                    this._scrollDirty = true;
                }
            }
        }

        /**
         * Creates a hit area on this UIControl.
         * Intended for use by derived classes.
         */
        protected createContentHitArea( container: IContainerObject ): IDisplayObject {

            // Create the object that will have events binded to it
            let hitAreaObject = RenderManager.getRenderer().getContainer(); // new InteractiveContainerObject();
            hitAreaObject.name = this.name + "_hit";
            container.addChild( hitAreaObject );
            let hitArea: IHitArea = new RectangleHitArea(
                new Vector3( 0, 0, 0 ),
                new Vector3( this.size.width, this.size.height, 0 ),
            );

            // Set hit area
            hitAreaObject.hitArea = hitArea;
            hitAreaObject.width = this.size.width;
            hitAreaObject.height = this.size.height;
            return hitAreaObject;
        }

        /**
         * Adds interaction events for the content hit area, if it exists.
         * Intended for use by derived classes.
         */
        protected addContentInteractionEvents(): void {
            if ( Utilities.exists( this._contentHitArea ) ) {
                this._contentHitArea.bindInteractionEvent( "mouseout", this.onOut, this );
                this._contentHitArea.bindInteractionEvent( "mouseover", this.onOver, this );
                this._contentHitArea.bindInteractionEvent( "mousedown", this.onDown, this );
                this._contentHitArea.bindInteractionEvent( "touchstart", this.onDown, this );
                this._contentHitArea.bindInteractionEvent( "mouseup", this.onUp, this );
                this._contentHitArea.bindInteractionEvent( "touchend", this.onUp, this );
                this._contentHitArea.bindInteractionEvent( "pointermove", this.onPointerMove, this );
                this._contentHitArea.bindInteractionEvent( "pointerupoutside", this.onUp, this );

                if ( !this._isInterruptClickSubscribed ) {
                    // Subscribe to click interrupts
                    this.subscribe( UIControl.MESSAGE_INTERRUPT_CLICK, this.onInterruptClick.bind( this ) );
                    this._isInterruptClickSubscribed = true;
                }
            }
        }

        /**
         * Removes mouse and touch interaction events.
         */
        protected removeInteractionEvents(): void {
            super.removeInteractionEvents();

            if ( Utilities.exists( this._contentHitArea ) ) {
                this._contentHitArea.unbindAllInteractionEvents();
            }
        }

        /**
         * Dynamically construct the various children that handle specific roles of a UI control.
         * This happens after any necessary dependencies are ready.
         */
        protected dependenciesLoaded(): void {

            // Load our display and content game objects
            this._display.load();

            this._funcDisplay.load();
            this._scrollContainer.load();
            this._content.load();

            // Move configured children into our content container
            while ( this.children.length > 0 ) {
                let child = this.children[0];
                this.removeChild( child );
                this._content.addChild( child );
            }

            // Add our content game object to this control (avoid UIControl.addChild conditonal)
            this.internalAddChild( this._display );

            // Add the scroll container (avoid UIControl.addChild conditonal)
            this.internalAddChild( this._scrollContainer );
            this._scrollContainer.addChild( this._content );

            // Functional display added last so it appears on top (avoid UIControl.addChild conditonal)
            this.internalAddChild( this._funcDisplay );

            // Flag as children being moved into content
            this._childrenMovedToContent = true;

            // Ensure the layout draws on first update
            this.invalidate();
        }

        /**
         * Control layout functionality that only occurs when the control is visible in the display hierarchy.
         */
        protected layoutWhenVisible(): void {
            super.layoutWhenVisible();

            // Offset our functional display container by our margin
            this._funcDisplay.transform.position.setValues( this.margin.left, this.margin.top, 0 );

            // Offset our content container by our margin.
            this._scrollContainer.transform.position.setValues( this.margin.left, this.margin.top, 0 );

            // Update the clipping area.
            this.updateClipRect();

            // Update the scrolling controls if scrolling is allowed.
            if ( this.scrollingAllowed() ) {
                this.updateScroll();

                if ( this._scrollbarConfig === undefined ) {
                    this.updateContentHitArea( Vector3.zero, Vector3.fromVector2( this.size.clone() ) );
                } else {
                    // Update content hit area size and take into account the scroll bar size.
                    this.updateContentHitArea(
                        Vector3.zero,
                        Vector3.fromVector2( this.size.clone().subtract( new Vector2( this._scrollbarConfig.width, this._scrollbarConfig.width ) ) ) );
                }

                // Reset scroll position if the new size exceeds our content extents
                if ( this.size.width >= this.contentExtents.width ) {
                    this.setScrollHorizontal( 0, true );
                }
                if ( this.size.height >= this.contentExtents.height ) {
                    this.setScrollVertical( 0, true );
                }
            }
        }

        /**
         * Override for pointer down functionality which also stops inertia.
         * @param event The mouse event.
         */
        protected onDown( event: IMouseEvent ): void {
            super.onDown( event );

            // Stop any inertia when pressed down on.
            this._scrollInertia.setValues( 0, 0 );
        }

        /**
         * Override of the onDrag logic for this control, which allows the control to be scrolled if configured to do so.
         * If not configured to scroll, this event will bubble up as per normal. Otherwise, this event stops at this control.
         * @param event The mouse event.
         */
        protected onDrag( event: IMouseEvent ): void {

            // If scrolling is not allowed on this object, skip the event, but bubble it up to the parent.
            if ( !this.scrollingAllowed() ) {
                super.onDrag( event );
                return;
            }

            // If this control is re-entered and still marked as dragging, but no buttons are pressed,
            // the drag state should end and this should abort.
            if ( event.data.originalEvent instanceof MouseEvent ) {
                if ( event.data.originalEvent.buttons === 0 ) {
                    this.stopDrag( event );
                    return;
                }
            }

            // Scale the mouse coordinates by the browser transform to account for the canvas scaling.
            const worldTransform = this.getWorldTransform();

            let eventPos = new Vector2( event.data.global.x, event.data.global.y );
            let worldScale = worldTransform.scale.toVector2();
            let scaledPosition = eventPos.multiply( worldScale );

            if ( this._previousCursorPosition.equals( Vector2.zero ) ) {
                this._previousCursorPosition.setValues( scaledPosition.x, scaledPosition.y );
            }

            // Obtain how far the mouse has moved since the last event. If it has not moved, boot out.
            let mouseDelta = scaledPosition.clone().subtract( this._previousCursorPosition );
            if ( mouseDelta.equals( Vector2.zero ) ) {
                return;
            }

            // Get the difference between the window and the content in both directions.
            let diff = this.contentExtents.clone().subtract( this.size );

            let scaleOffset = new Vector2( 1.0 / worldScale.x, 1.0 / worldScale.y );
            let scaledDelta = mouseDelta.clone().multiply( scaleOffset );

            // Subtract because this motion requires the opposite scrolling effect to occur.
            if ( this.scrollableX( this.contentExtents.x, this.size.width ) ) {
                this._scrolledPercentH -= scaledDelta.x / diff.x;
                this._scrollInertia.setX( scaledDelta.x * this._scrollInertiaMultiplier );
                this.setScrollHorizontal( this._scrolledPercentH );
            }

            if ( this.scrollableY( this.contentExtents.y, this.size.height ) ) {
                this._scrolledPercentV -= scaledDelta.y / diff.y;
                this._scrollInertia.setY( scaledDelta.y * this._scrollInertiaMultiplier );
                this.setScrollVertical( this._scrolledPercentV );
            }

            // Update previous cursor position.
            this._previousCursorPosition.setValues( scaledPosition.x, scaledPosition.y );

            // Post scroll update
            let parcel: IUIScrollUpdate = { name: this.name, percentH: this._scrolledPercentH, percentV: this._scrolledPercentV };
            Message.post( UIMessage.SCROLL_UPDATE, parcel );

            // NOTE: Purposely not calling super here so this event does not bubble up.
        }

        /**
         * Indicates if scrolling is allowed for this control based on overflow settings.
         * @returns boolean if we are allowed to scroll
         */
        protected scrollingAllowed(): boolean {

            let mode = this._layoutInformation.overflowMode;
            if ( this._layoutInformation.overflowXMode !== this._layoutInformation.overflowMode ) {
                mode = this._layoutInformation.overflowXMode;
            }
            if ( mode === UIOverflowMode.SCROLL || mode === UIOverflowMode.AUTO || mode === UIOverflowMode.SCROLL_NO_BARS ) {
                return true;
            }
            if ( this._layoutInformation.overflowYMode !== this._layoutInformation.overflowMode ) {
                mode = this._layoutInformation.overflowYMode;
            }
            if ( mode === UIOverflowMode.SCROLL || mode === UIOverflowMode.AUTO || mode === UIOverflowMode.SCROLL_NO_BARS ) {
                return true;
            }

            return false;
        }

        /**
         * Updates the clipping area if need be. Also ensures that one is attached if need be and vice-versa.
         */
        private updateClipRect(): void {

            if ( this._scrollContainer && this._scrollClipRect ) {
                let currentClip = this._scrollContainer.container.getClippingObject();

                // If the mode is appropriate, update the clip rect. Otherwise, make sure it is detached.
                if ( this.shouldClip() ) {

                    let scale: Zen.Vector3 = Vector3.one;
                    if ( this.level !== undefined ) {
                        scale = Zen.RenderManager.getRenderer().stage.transform.scale;
                    }

                    this._scrollClipRect.position.setValues(
                        ( this.getWorldTransform().position.x + this.margin.left ) * scale.x,
                        ( this.getWorldTransform().position.y + this.margin.top ) * scale.y, 0 );

                    this._scrollClipRect.size.setValues(
                        ( this.size.width * this.getWorldTransform().scale.x ),
                        ( this.size.height * this.getWorldTransform().scale.y ), 0 );

                    this._scrollClip.mask = this._scrollClipRect;

                    // If no clipping area is attached, add it.
                    if ( currentClip === undefined ) {
                        this._scrollContainer.container.setClippingObject( this._scrollClip );
                    }
                } else {

                    // If a clipping area is attached, remove it.
                    if ( currentClip !== undefined ) {
                        this._scrollContainer.container.setClippingObject( undefined );
                    }
                }
            }
        }

        /**
         * Indicates if this panel should clip overflow.
         */
        private shouldClip(): boolean {
            return this._layoutInformation.overflowMode === UIOverflowMode.CLIP ||
                this._layoutInformation.overflowMode === UIOverflowMode.AUTO ||
                this._layoutInformation.overflowMode === UIOverflowMode.SCROLL ||
                this._layoutInformation.overflowMode === UIOverflowMode.SCROLL_NO_BARS ||
                this._layoutInformation.overflowXMode === UIOverflowMode.CLIP ||
                this._layoutInformation.overflowXMode === UIOverflowMode.AUTO ||
                this._layoutInformation.overflowXMode === UIOverflowMode.SCROLL ||
                this._layoutInformation.overflowXMode === UIOverflowMode.SCROLL_NO_BARS ||
                this._layoutInformation.overflowYMode === UIOverflowMode.CLIP ||
                this._layoutInformation.overflowYMode === UIOverflowMode.AUTO ||
                this._layoutInformation.overflowYMode === UIOverflowMode.SCROLL ||
                this._layoutInformation.overflowYMode === UIOverflowMode.SCROLL_NO_BARS;
        }

        /**
         * Performs necessary updates to all scrolling-related elements.
         */
        private updateScroll(): void {

            // The content size proprotional to the panel size.
            let panelWidth = this.size.width === 0 ? 1 : this.size.width;
            let panelHeight = this.size.height === 0 ? 1 : this.size.height;
            this._contentRatio.setValues( panelWidth / this._contentExtents.x, panelHeight / this._contentExtents.y );

            let canScrollX = this.scrollableX( this._contentExtents.x, panelWidth );
            let canScrollY = this.scrollableY( this._contentExtents.y, panelHeight );
            let bothVisible: boolean = canScrollX && canScrollY;

            if ( this._hScrollbar ) {
                this._hScrollbar.updateDimensions( this.contentRatio, bothVisible );

                // Adjust for x-axis scrollability.
                if ( canScrollX ) {
                    if ( this._layoutInformation.overflowXMode === UIOverflowMode.SCROLL_NO_BARS ) {
                        this._hScrollbar.isVisible = false;
                        this._hScrollbar.disable();
                    } else {
                        this._hScrollbar.isVisible = true;
                        this._hScrollbar.enable();
                    }
                } else {

                    // If set to SCROLL leave it shown, but disabled. Otherwise hide it.
                    if ( this._layoutInformation.overflowXMode !== UIOverflowMode.SCROLL ) {
                        this._hScrollbar.isVisible = false;
                    }
                    this._hScrollbar.disable();
                }
            }

            if ( this._vScrollbar ) {
                this._vScrollbar.updateDimensions( this.contentRatio, bothVisible );

                // Adjust for x-axis scrollability.
                if ( canScrollY ) {
                    if ( this._layoutInformation.overflowYMode === UIOverflowMode.SCROLL_NO_BARS ) {
                        this._vScrollbar.isVisible = false;
                        this._vScrollbar.disable();
                    } else {
                        this._vScrollbar.isVisible = true;
                        this._hScrollbar.enable();
                    }
                } else {

                    // If set to SCROLL leave it shown, but disabled. Otherwise hide it.
                    if ( this._layoutInformation.overflowYMode !== UIOverflowMode.SCROLL ) {
                        this._vScrollbar.isVisible = false;
                    }
                    this._vScrollbar.disable();
                }
            }
        }

        /**
         * Indicates if this panel is scrollable on the X-axis.
         * @param childWidth The width of all child content.
         * @param containerWidth The width of the display area.
         */
        private scrollableX( childWidth: number, containerWidth: number ): boolean {
            let mode = this._layoutInformation.overflowMode;
            if ( this._layoutInformation.overflowXMode !== this._layoutInformation.overflowMode ) {
                mode = this._layoutInformation.overflowXMode;
            }
            return this.isScrollable( mode, childWidth, containerWidth );
        }

        /**
         * Indicates if this panel is scrollable on the Y-axis.
         * @param childHeight The height of all child content.
         * @param containerHeight The height of the display area.
         */
        private scrollableY( childHeight: number, containerHeight: number ): boolean {
            let mode = this._layoutInformation.overflowMode;
            if ( this._layoutInformation.overflowYMode !== this._layoutInformation.overflowMode ) {
                mode = this._layoutInformation.overflowYMode;
            }
            return this.isScrollable( mode, childHeight, containerHeight );
        }

        /**
         * Indicates if scrolling can occur for the given dimensions and mode.
         * @param mode The overflow mode to check.
         * @param childExtent The extent of the child content size.
         * @param containerExtent The extent of the container size.
         */
        private isScrollable( mode: UIOverflowMode, childExtent: number, containerExtent: number ): boolean {
            if ( mode === UIOverflowMode.SCROLL || mode === UIOverflowMode.AUTO || mode === UIOverflowMode.SCROLL_NO_BARS ) {
                if ( childExtent > containerExtent ) {
                    return true;
                }
            }

            return false;
        }

        /**
         * Performs a scroll tick by the given amount. This function clamps total scroll percent.
         * @param amount The amount to tick.
         */
        private scrollTick( amount: number ): void {
            if ( this.scrollableY( this._contentExtents.y, this._size.height ) ) {
                this._scrolledPercentV += amount;
                this._scrolledPercentV = NumberUtilities.clamp( this._scrolledPercentV, 0.0, 1.0 );
                this.setScrollVertical( this._scrolledPercentV, true );
            } else {

                // Cover the case of horizontal scrolling if it's the only scrollbar active
                if ( this.scrollableX( this._contentExtents.x, this._size.width ) ) {
                    this._scrolledPercentH += amount;
                    this._scrolledPercentH = NumberUtilities.clamp( this._scrolledPercentH, 0.0, 1.0 );
                    this.setScrollHorizontal( this._scrolledPercentH, true );
                }
            }
        }

        /**
         * The handler for the mouse wheel event.
         * @param delta The mouse wheel delta amount.
         */
        private onMouseWheelEvent( delta: number ): void {
            if ( delta < 0 ) {

                // Up
                this.scrollTick( -this._scrollTickAmount );
            } else {

                // Down
                this.scrollTick( this._scrollTickAmount );
            }
        }

        /**
         * Indicates if the given event occurred within the bounds of this panel.
         * @param event The event to be checked.
         */
        private checkWheelEventInBounds( event: WheelEvent ): boolean {

            // Get global transforms for this panel for comparing against the scroll event.
            const worldTransform = this.getWorldTransform();
            const browserTransform = this.getBrowserTransform();

            // Need to know the overall scaled size for building up an overall rect for comparison.
            const scaledWidth = this.size.width * worldTransform.scale.x;
            const scaledHeight = this.size.height * worldTransform.scale.y;

            // Build up the sides of the proverbial rectangle for comparing against the wheel event.
            const left = browserTransform.position.x;
            const right = browserTransform.position.x + scaledWidth;
            const top = browserTransform.position.y;
            const bottom = browserTransform.position.y + scaledHeight;

            return ( event.x >= left ) && ( event.x <= right ) && ( event.y >= top ) && ( event.y <= bottom );
        }
    }
}