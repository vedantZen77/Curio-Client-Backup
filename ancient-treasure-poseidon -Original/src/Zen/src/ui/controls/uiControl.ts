/// <reference path="../../core/gameObject.ts" />

module Zen {

    /**
     * Serves as the base class for all UI controls.
     */
    export class UIControl extends GameObject {

        /**
         * The base of message codes broadcast when the UI control is changed from interactive to non interactive.
         * Add the UI control's name to the end.
         */
        public static readonly MESSAGE_ONINTERACTIVECHANGED = "UIControl:interactiveChanged:";

        /**
         * The base of message codes broadcast when a UI control is enabled/disabled.
         * Add the UI control's name to the end.
         */
        public static readonly MESSAGE_ONENABLEDCHANGED = "UIControl:onEnabledChanged:";

        /**
         * The base of message codes broadcast when a pointer enters a UI control hit area.
         * Add the UI control's name to the end.
         */
        public static readonly MESSAGE_ONOVER = "UIControl:onOver:";

        /**
         * The base of message codes broadcast when a pointer exits a UI control hit area.
         * Add the UI control's name to the end.
         */
        public static readonly MESSAGE_ONOUT = "UIControl:onOut:";

        /**
         * The base of message codes broadcast when UI control is pressed for a specific amount of time.
         * Add the UI control's name to the end.
         */
        public static readonly MESSAGE_ONLONGPRESS = "UIControl:onLongPress:";

        /**
         * Sending this message code will invalidate all UIControls that were previously down and ready
         * for an onUp message, prevent onClick from being fired.
         * This can be used to prevent gestures from accidentally firing button clicks
         */
        public static readonly MESSAGE_INTERRUPT_CLICK = "UIControl:interruptClick";

        /**
         * The base of message codes broadcast when the UI control is clicked.
         */
        public static readonly CLICKED: string = "UIControl::CLICKED";

        /**
         * UIControl enabled state.
         */
        public static readonly STATE_ENABLED: string = "enabled";

        /**
         * UIControl disabled state.
         */
        public static readonly STATE_DISABLED: string = "disabled";

        /**
         * UIControl over interaction state (cursor is over this control)
         */
        public static readonly INTERACTION_STATE_OVER: string = "over";

        /**
         * UIControl over interaction state (cursor or finger is pressed on this control)
         */
        public static readonly INTERACTION_STATE_DOWN: string = "down";

        private _interactive: boolean = false;
        private _hitAreaComponent: IComponent;
        private _hitAreaShape: string = HitAreaShape.RECTANGLE_HIT_AREA;
        private _hitAreaCornerRadius: number = 0;
        private _uiControlConfig: UIControlConfig;
        private _messages: Dictionary<string>;
        private _action: string = "";
        private _postMessages: MessagePackage[];
        private _postMessagesOver: MessagePackage[];
        private _postMessagesUp: MessagePackage[];
        private _postMessagesDown: MessagePackage[];
        private _postMessagesOut: MessagePackage[];
        private _postLongPressMessages: MessagePackage[];
        private _longPressEnabled: boolean = false;
        private _longPressThreshold: number = 0;
        private _totalLongPressTime: number = 0;
        private _uiParent: UIControl;
        private _stringId: string = null;
        private _flowWhenNotVisible: boolean = false;
        private _invalidateParent: boolean = true;
        private _autoCenterPivot: boolean = false;
        private _dragThreshold: number = 7;
        private _dragStartPosition: Vector2 = Vector2.zero;
        private _onGlobalMoveCallback: Function;
        private _onGlobalUpCallback: Function;

        /**
         * Whether children have been moved into the internal display container.
         */
        protected _childrenMovedToContent: boolean = false;

        /**
         * If this control is currently subscribed to the interrupt click event.
         */
        protected _isInterruptClickSubscribed: boolean = false;

        /**
         * Config-defined `displayComponents` are added to this child object rather than the control directly.  This allows for a
         * separation between general `components` and those that represent some display functionality for the control.  Additionally,
         * `displayComponents` have entity-specific associative names, which can be referenced through other configuration.
         */
        protected _display: UIDisplay;

        /**
         * Child `GameObject`s of this control are added to this child object rather than the control directly.  This simplifies the
         * implementation for a control since special-roled children are added dynamically to this control (such as `_display`).
         */
        protected _content: UIContent;

        /**
         * Flag set with certain operations so that the control `layout` method executes with the next `update`.
         */
        protected _isDirty: boolean = true;

        /**
         * Size of this control.
         */
        protected _size: Vector2;

        /**
         * Margin structure, which defines the adjacent spacing for this control relative to other sibling controls.
         */
        protected _margin: UIMargin = new UIMargin();

        /**
         * Dynamic child generated when this control is configured for interactivity.  The hit area defines the bounds of interaction.
         */
        protected _hitAreaObject: IDisplayObject;

        /**
         * Flag to store the state of an in-progress click interation so that 'up' events have no effect unless the associated 'down' event
         * originated on this control.
         */
        protected _isDown: boolean = false;

        /**
         * Flag to store whether or not the UI control is currently being hovered over.
         */
        protected _isOver: boolean = false;

        /**
         * Indicates whether this UI control should track its over state while it's disabled.
         */
        protected _trackOverWhileDisabled: boolean = true;

        /**
         * Absolute interaction position stored throughout drag interactions.  Used to measure drag distances.
         */
        protected _previousCursorPosition: Vector2 = Vector2.zero;

        /**
         * Size of the controls content, factoring in their positions.
         */
        protected _contentExtents: Vector2 = Vector2.one;

        /**
         * Tracks the activity of user interaction dragging.
         */
        protected _isDragging: boolean = false;

        /**
         * Stores the initial vector detected at the beginning of dragging.
         */
        protected _dragStartDirection: Vector2 = Vector2.zero;

        /**
         * Reference to some root parent that defines the absolute bounds of interaction events.
         */
        protected _viewPort: any;

        /**
         * Tracks the state of a held user interaction, for special functionality that occurs after a timed press hold.
         */
        protected _startLongPressTimer: boolean = false;

        /**
         * Indicates if this control handles drag events. Should only be used internally by controls which handle this.
         */
        protected _isDraggable: boolean = false;

        /**
         * Prevents up, and down mouse messages from propagation to the parent.
         */
        protected _stopPropagation: boolean = false;

        /**
         * Creates a new instance of a UIControl object.
         * @param config UIControl configuration.
         */
        public constructor( config: UIControlConfig ) {
            super( config );

            // Save params from config
            this._size = config.size ? config.size : Vector2.zero;
            this._size.addEventListener( this.onResized.bind( this ) );
            this._margin = config.margin ? config.margin : UIMargin.zero;
            this._interactive = config.interactive;
            this._action = config.action;
            this._postMessages = MessagePackage.fromJsonArray( config.postMessages, MessagePostType.POST_PRIORITY );
            this._postMessagesUp = MessagePackage.fromJsonArray( config.postMessagesUp, MessagePostType.POST_PRIORITY );
            this._postMessagesDown = MessagePackage.fromJsonArray( config.postMessagesDown, MessagePostType.POST_PRIORITY );
            this._postMessagesOver = MessagePackage.fromJsonArray( config.postMessagesOver, MessagePostType.POST_PRIORITY );
            this._postMessagesOut = MessagePackage.fromJsonArray( config.postMessagesOut, MessagePostType.POST_PRIORITY );
            this._postLongPressMessages = MessagePackage.fromJsonArray( config.postLongPressMessages, MessagePostType.POST_PRIORITY );
            this._longPressEnabled = config.longPressEnabled;
            this._longPressThreshold = config.longPressThreshold;
            this._stringId = config.stringId;
            this._flowWhenNotVisible = config.flowWhenNotVisible;
            this._invalidateParent = config.invalidateParent;
            this._autoCenterPivot = config.autoCenterPivot;
            this._trackOverWhileDisabled = config.trackOverWhileDisabled;
            this._stopPropagation = config.stopPropagation;

            // If rounding has been set up, change hit area from rectangle to rounded rectangle
            if ( Utilities.exists( config.hitAreaCornerRadius ) ) {
                this._hitAreaCornerRadius = config.hitAreaCornerRadius;
                this._hitAreaShape = HitAreaShape.ROUNDED_RECTANGLE_HIT_AREA;
            }

            // Set as not alive if explicitly stated in config
            if ( !config.isAlive ) {
                this.isAlive = config.isAlive;
            }

            // Copy component names over to the UIDisplay config
            let displayConfig: GameObjectConfig = new GameObjectConfig();
            displayConfig.name = this.name + "_display";
            for ( let displayComponentName in config.displayComponents ) {
                if ( config.displayComponents.hasOwnProperty( displayComponentName ) ) {
                    displayConfig.components.push( config.displayComponents[displayComponentName] );
                }
            }

            // Create display container. This game object contains any of our defined display components
            // that make up the "visual state(s)" of our ui control.
            this._display = new UIDisplay( displayConfig );

            // Create content container. To allow for easy margining of controls, without requiring
            // any calculations outside this class, we create a container game object at runtime that
            // we will hold our children inside of.
            let contentConfig: GameObjectConfig = new GameObjectConfig();
            contentConfig.name = this.name + "_content";
            this._content = new UIContent( contentConfig );

            // Save casted ref to config
            this._uiControlConfig = config as UIControlConfig;

            // Save local message names
            this._messages = {
                onEnabledChanged: UIControl.MESSAGE_ONENABLEDCHANGED + this.name,
                onInteractiveChanged: UIControl.MESSAGE_ONINTERACTIVECHANGED + this.name,
                onLongPress: UIControl.MESSAGE_ONLONGPRESS + this.name,
                onOut: UIControl.MESSAGE_ONOUT + this.name,
                onOver: UIControl.MESSAGE_ONOVER + this.name,
            };

            // Adjust for pivot if configured to do so.
            if ( this.autoCenterPivot ) {
                this.pivot = new Vector3( this.outerSize.width / 2, this.outerSize.height / 2, 0 );
                this.transform.position.x += this.pivot.x;
                this.transform.position.y += this.pivot.y;
            }

            let viewportId = Zen.DataManager.getValue<string>( Zen.Data.Engine.VIEWPORT_ID );

            if ( viewportId !== undefined ) {
                this._viewPort = document.getElementById( viewportId );
            }
            if ( !Utilities.exists( this._viewPort ) ) {
                this._viewPort = window;
            }

            // Subscribing to all fullscreen messages to inturrupt clicks when overlay or fullscreen changes
            this.subscribe( Zen.FullscreenMessage.OVERLAY_SHOWN, this.onInterruptClick.bind( this ) );
            this.subscribe( Zen.FullscreenMessage.OVERLAY_REMOVED, this.onInterruptClick.bind( this ) );
            this.subscribe( Zen.FullscreenMessage.EXITED, this.onInterruptClick.bind( this ) );
            this.subscribe( Zen.FullscreenMessage.ENTERED, this.onInterruptClick.bind( this ) );
            this.subscribe( SystemMessage.WINDOW_MOUSE_OUT, this.onWindowMouseOut.bind( this ) );
        }

        /**
         * Performs destruction routines on this control.
         */
        public destroy(): void {
            this.unload();

            // Created via constructor, so should always be present until destroy is called
            if ( this._display ) {
                this._display.destroy();
                this._display = undefined;
            }

            this.removeInteractionEvents();
            this.removeGlobalEvents();

            if ( this._size ) {
                this._size.destroy();
                this._size = undefined;
            }

            super.destroy();

            this._isInterruptClickSubscribed = false;
        }

        /**
         * Returns a boolean of a button's isDown property.
         */
        public get isDown(): boolean {
            return this._isDown;
        }

        /**
         * Returns a reference to our display container which contains all display components.
         */
        public get display(): UIDisplay {
            return this._display;
        }

        /**
         * Returns a reference to the hitAreaObject.
         */
        public get hitAreaObject(): IDisplayObject {
            return this._hitAreaObject;
        }

        /**
         * If this control is alive (active and visible).  Note that setting this will directly set
         * and modify the `isActive` and `isVisible` properties.
         */
        public get isAlive(): boolean {
            return this.isActive && this.isVisible;
        }
        public set isAlive( value: boolean ) {
            this.isActive = value;
            this.isVisible = value;
            this.invalidate();
        }

        /**
         * Size of this control.
         */
        public get size(): Vector2 {
            return this._size;
        }
        public set size( value: Vector2 ) {
            if ( value.x !== this.size.x || value.y !== this.size.y ) {
                this._size.setValues( value.x, value.y );
            }
        }

        /**
         * Returns the outer size of this control, which includes margin.
         */
        public get outerSize(): Vector2 {
            return new Vector2(
                this._size.width + this.margin.left + this.margin.right,
                this._size.height + this.margin.top + this.margin.bottom,
            );
        }

        /**
         * Returns the content container game object of this ui control.
         */
        public get content(): IGameObject {
            return this._content;
        }

        /**
         * Returns the margin of this control.
         */
        public get margin(): UIMargin {
            return this._margin;
        }

        /**
         * If the cursor is over this control.
         */
        public get isOver(): boolean {
            return this._isOver;
        }

        /**
         * Returns the position of the left edge on the x axis.
         */
        public get leftEdge(): number {
            return this.transform.position.x;
        }

        /**
         * Returns the position of the right edge on the x axis.
         */
        public get rightEdge(): number {
            return this.transform.position.x + this.size.width;
        }

        /**
         * Returns the position of the top edge on the y axis.
         */
        public get topEdge(): number {
            return this.transform.position.y;
        }

        /**
         * Returns the position of the bottom edge on the y axis.
         */
        public get bottomEdge(): number {
            return this.transform.position.y + this.size.height;
        }

        /**
         * Flag to enable this object to react to user interactions.
         */
        public get interactive(): boolean {
            return this._interactive;
        }
        public set interactive( value: boolean ) {
            this._interactive = Boolean( value );

            if ( value ) {

                if ( this.isLoaded ) {
                    // Create hit area (if it doesn't already exist)
                    this.createHitArea();
                }

                // Unbind any existing interaction events before re-registering them.
                if ( Utilities.exists( this._hitAreaObject ) ) {
                    this._hitAreaObject.unbindAllInteractionEvents();
                }

                this.addInteractionEvents();

                // over state changes may have been swallowed while in a disabled state
                // need to resync when control is re-enabled
                this.syncTransitionStateWithDataState();

            } else {
                this.removeInteractionEvents();
                this.removeGlobalEvents();

                // If a hit area is defined, keep it subscribed to out and over messages so the isOver flag's
                // state can be kept accurate even while disabled.
                if ( Utilities.exists( this._hitAreaObject ) && this._trackOverWhileDisabled ) {
                    this._hitAreaObject.bindInteractionEvent( "mouseout", this.onOut, this );
                    this._hitAreaObject.bindInteractionEvent( "mouseover", this.onOver, this );
                }
            }

            Zen.Message.postPriority( this._messages.onInteractiveChanged, { interactive: value } );
        }

        /**
         * Returns the action of this control. An action is a string that will be sent
         * as a message parcel when this control is clicked, allowing outside observers to
         * listen for generic actions instead of having knowledge of the control or its name.
         */
        public get action(): string {
            return this._action;
        }

        public set action( code: string ) {
            this._action = code;
        }

        /**
         * Id of the key for localized text, if one exists.
         */
        public get stringId(): string {
            return this._stringId;
        }
        public set stringId( value: string ) {
            this._stringId = value;
        }

        /**
         * Returns the parent control of this parent.
         */
        public get uiParent(): UIControl {
            return this._uiParent;
        }

        /**
         * Returns true if this control will still be accounted for during flow operations,
         * even when its isVisible property is set to false.
         */
        public get flowWhenNotVisible(): boolean {
            return this._flowWhenNotVisible;
        }

        /**
         * Returns the content extents for flowed items in this panel.
         */
        public get contentExtents(): Vector2 {
            return this._contentExtents;
        }

        /**
         * Whether or not to adjust for this UI control's pivot after flowing it.
         */
        public get autoCenterPivot(): boolean {
            return this._autoCenterPivot;
        }
        public set autoCenterPivot( value: boolean ) {
            this._autoCenterPivot = value;
        }

        /**
         * Whether or not long press is enabled
         */
        public get longPressEnabled(): boolean {
            return this._longPressEnabled;
        }
        public set longPressEnabled( value: boolean ) {
            this._longPressEnabled = value;
        }

        /**
         * Long press time in ms before firing onLongPress
         */
        public get longPressThreshold(): number {
            return this._longPressThreshold;
        }
        public set longPressThreshold( value: number ) {
            this._longPressThreshold = value;
        }

        /**
         * Gets a display component by the configured name ("enabled", "disabled", etc), not the component name itself.
         */
        public getDisplayComponent( configuredName: string ): IComponent {
            let componentName = this._uiControlConfig.displayComponents[configuredName];

            // If named component is missing then avoid recursive search
            if ( componentName === undefined ) {
                return undefined;
            }
            return this._display.getComponentByName( componentName );
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UIControl {
            let clone = new UIControl( this._config as UIControlConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            // Initialize display and content containers
            this._display.initialize( components, behaviors );
            this._content.initialize( components, behaviors );
        }

        /**
         * Performs loading routines on this game object. A loaded game object has its components ready for rendering.
         * The engine loads game objects automatically when a level is loaded.
         * NOTE: It is preferred NOT to load/unload game objects directly by game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public load(): void {
            if ( this.isLoaded ) {
                return;
            }
            super.load();
            if ( this._isLoadPending ) {
                return;
            }
            this.dependenciesLoaded();
        }

        /**
         * Performs unloading routines on this game object. An unloaded game object releases rendering or other resources.
         * The engine unloads game objects automatically when a level is unloaded.
         * NOTE: It is prepefered NOT to load/unload game objects directly by game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public unload(): void {
            if ( this.isLoaded ) {

                // Display and Content should always be present if the object is loaded
                this._display.unload();
                this.removeChild( this._display );

                super.unload();
            }
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            if ( !this._isLoaded ) {
                this._isPreupdatePending = true;
                return;
            }

            // Handle interactive control
            if ( this._interactive ) {

                // Create hit area
                this.createHitArea();

                // Bind interaction events
                this.addInteractionEvents();
            }

            // Set initial state (enabled/disabled)
            this.syncTransitionStateWithDataState();

            // Update the children and behaviors after this has been updated
            super.preupdate();
        }

        /**
         * Call after _hitAreaComponent has changed size to update the _hitAreaObject to match
         */
        public updateHitArea(): void {

            // Use the dimensions of our source hit area display component as our hit area's size
            if ( Utilities.exists( this._hitAreaObject ) ) {

                // Use the properties of the hitAreaComponent if it is configured.
                if ( Zen.Utilities.exists( this._hitAreaComponent ) ) {

                    // Account for anchor
                    let hitAreaComponentDisplayObj = this._hitAreaComponent.displayObject;
                    let anchor = hitAreaComponentDisplayObj.anchor;
                    this._hitAreaObject.anchor = anchor;
                    let offsetX = hitAreaComponentDisplayObj.width * anchor.x;
                    let offsetY = hitAreaComponentDisplayObj.height * anchor.y;

                    // Create hit area boundary, accounting for source position and pivot
                    let position = hitAreaComponentDisplayObj.transform.position;
                    let hitArea: IHitArea = new RectangleHitArea(
                        new Vector3( position.x - offsetX, position.y - offsetY, 0 ),
                        new Vector3( hitAreaComponentDisplayObj.width, hitAreaComponentDisplayObj.height, 0 ),
                    );

                    // Set hit area
                    this._hitAreaObject.hitArea = hitArea;
                } else if ( this._uiControlConfig.hitAreaBounds ) {
                    this._hitAreaObject.width = this._uiControlConfig.hitAreaBounds.size.x;
                    this._hitAreaObject.height = this._uiControlConfig.hitAreaBounds.size.y;

                    let position = this._uiControlConfig.hitAreaBounds.position;
                    let size = this._uiControlConfig.hitAreaBounds.size;

                    let cornerRadius = this._hitAreaCornerRadius * this.transform.scale.x;
                    this._hitAreaObject.hitArea = this.newHitArea( position, size, cornerRadius );
                } else {
                    this._hitAreaObject.width = this.size.width;
                    this._hitAreaObject.height = this.size.height;

                    let position = new Vector3( 0, 0, 0 );
                    let size = new Vector3( this.size.width, this.size.height, 0 );
                    let cornerRadius = this._hitAreaCornerRadius * this.transform.scale.x;
                    this._hitAreaObject.hitArea = this.newHitArea( position, size, cornerRadius );
                }
            } else {
                this.removeGlobalEvents();
            }
        }

        /**
         * Called every frame, updating this game object and all its components. Recursively updates
         * child objects as well.
         * @param dt The delta time since the last frame in seconds.
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( !this._isLoaded ) {
                return;
            }

            // If dirty, re-layout this control.
            if ( this._isDirty ) {
                this.layout();
                this._isDirty = false;
            }

            this.updateLongPressTime( dt );
        }

        /**
         * Invalidates this control, marking it as dirty.
         */
        public invalidate(): void {
            if ( this.isVisible ) {
                this._isDirty = true;
            }
        }

        /**
         * Adds a game object as a child to this game object. Game objects and components should
         * typically be added in the level load() method. Game object names must be unique.
         * @param object The game object to add to this game object.
         */
        public addChild( object: IGameObject ): void {
            if ( !( object instanceof UIControl ) ) {
                throw new Error( "GameObject " + object.name + " must be a UIControl to be added to parent " + this.name );
            }

            object._uiParent = this;

            if ( this._childrenMovedToContent ) {
                this._content.addChild( object );
            } else {
                super.addChild( object );
            }

            this.invalidate();
        }

        /**
         * Returns a custom hit area object based on the parameters provided
         * @position {Vector3} - the transform position of the hit area
         * @size {Vector3} - the size (width and height) of the hit area
         * @cornerRadius {number} - the radius of the rounded corners (RoundedRectangleHitArea only)
         */
        public newHitArea( position: Vector3, size: Vector3, cornerRadius: number = 0 ): IHitArea {
            let hitArea: IHitArea;
            switch ( this._hitAreaShape ) {
                case Zen.HitAreaShape.RECTANGLE_HIT_AREA: {
                    hitArea = new RectangleHitArea( position, size );
                    break;
                }
                case Zen.HitAreaShape.ROUNDED_RECTANGLE_HIT_AREA: {
                    hitArea = new RoundedRectangleHitArea( position, size, cornerRadius );
                    break;
                }
            }
            return hitArea;
        }

        /**
         * Routine to layout this control. Gets called when this control is dirty.
         */
        public layout(): void {
            if ( this.isVisibleInTree() ) {
                this.layoutWhenVisible();
            }
        }

        /**
         * Handle orientation change.
         * @param orientationConfig
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( orientationConfig !== undefined ) {

                if ( Utilities.exists( orientationConfig.size ) ) {
                    this.size.width = orientationConfig.size.width;
                    this.size.height = orientationConfig.size.height;
                }

                if ( Utilities.exists( orientationConfig.margin ) ) {
                    if ( Utilities.exists( orientationConfig.margin.top ) ) {
                        this.margin.top = orientationConfig.margin.top;
                    }
                    if ( Utilities.exists( orientationConfig.margin.right ) ) {
                        this.margin.right = orientationConfig.margin.right;
                    }
                    if ( Utilities.exists( orientationConfig.margin.bottom ) ) {
                        this.margin.bottom = orientationConfig.margin.bottom;
                    }
                    if ( Utilities.exists( orientationConfig.margin.left ) ) {
                        this.margin.left = orientationConfig.margin.left;
                    }
                }

                // Update layout in case scale was changed
                this.layout();

                if ( Utilities.exists( orientationConfig.isVisible ) ) {
                    this.isVisible = orientationConfig.isVisible;
                }
            }

            this.updateHitArea();
            this.onInterruptClick();
        }

        /**
         * Calling this interrupts a click or long press for this uiControl
         */
        public processInterruptClick(): void {
            this._isDown = false;
            this._totalLongPressTime = 0;
            this._startLongPressTimer = false;
            this.syncTransitionStateWithDataState();
        }

        /**
         * Interaction event processing: mouseup, touchend
         */
        public processUp( source: string, event?: Event ): void {
            if ( this._isDown ) {
                this._isDown = false;
                this._totalLongPressTime = 0;
                this._startLongPressTimer = false;

                // Global mouse/pointer events are only relevant when isDown is set
                this.removeGlobalEvents();

                // This control is being dragged by mouse/touch
                if ( this._isDragging ) {
                    this.stopDrag( event as IMouseEvent );
                } else {
                    this.syncTransitionStateWithDataState();

                    // Only fire the click event if dragging was not happening previously. Recursively check up
                    // the chain to see if a drag has occurred.
                    if ( !this.ancestorDragged() ) {
                        this.processClick( source, event );
                    }
                }
            } else {
                this._isDragging = false;
                this.syncTransitionStateWithDataState();
            }

            // Post configured messages with the built UI event as the default parcel.
            Zen.Message.postPackages( this._postMessagesUp, event );

            // User control subclasses may require this to post custom messages when this event occurs
            this.postUpMessages( event );

            // Bubble up the event.
            if ( Utilities.exists( this.uiParent ) && !this._stopPropagation ) {
                this.uiParent.processUp( source, event );
            }

            // Set the event to stop propagation if
            // configured.
            if ( this._stopPropagation ) {
                event.stopPropagation();
            }
        }

        /**
         * Interaction event: Fires when onUp is fired after onDown has been fired
         * unless an interrupt message has been picked up in the meantime or unless
         * this control was previously being dragged over.  There is no onClick because
         * the browser click event is ignored in favor of our interuptable form.
         */
        public processClick( source: string, event?: Event ): void {

            // Post control action, if one exists for this control.
            if ( Utilities.exists( this._action ) ) {
                Message.postPriority( this._action, this );
            }

            // Post configured message packages with the user data as the default parcel.
            Message.postPackages( this._postMessages, this.userData );

            this.postClickMessages();
        }

        /**
         * Interaction event processing: mousedown, touchstart, keydown
         */
        public processDown( source: string, event?: Event ): void {
            this._isDown = true;
            this._isDragging = false;
            this._totalLongPressTime = 0;
            this._startLongPressTimer = true;
            this.syncTransitionStateWithDataState();

            // While isDown is set the control should listen for global mouse/pointer events
            this.addGlobalEvents();

            // Track drag if event includes position data (from mouse)
            let mouseEvent = ( event as IMouseEvent );
            if ( mouseEvent && mouseEvent.data && mouseEvent.data.global ) {
                if ( Zen.Utilities.exists( mouseEvent.data.global.x ) ) {
                    const uiEvent = new UIMouseEvent( this.zenId, mouseEvent, "onDown" );

                    // Scale the mouse coordinates by the world transform to account for the canvas scaling.
                    const worldTransform = this.getWorldTransform();
                    const scaledPosition = uiEvent.position.clone().multiply( worldTransform.scale.toVector2() );

                    // Begin tracking a potential mouse drag.
                    this._previousCursorPosition.setValues( scaledPosition.x, scaledPosition.y );
                    this._dragStartPosition.setValues( scaledPosition.x, scaledPosition.y );
                }
            }

            // Bubble up the event if there is a parent, and
            // stopPropagation is false.
            if ( Utilities.exists( this.uiParent ) && !this._stopPropagation ) {
                this.uiParent.processDown( source, event );
            }

            // Post configured messages with the built UI event as the default parcel.
            Zen.Message.postPackages( this._postMessagesDown, event );

            // User control subclasses may require this to post custom messages when this event occurs
            this.postDownMessages( event );

            // Set the event to stop propagation if
            // configured.
            if ( this._stopPropagation ) {
                event.stopPropagation();
            }
        }

        /**
         * Posts messages this UI control type should post in onUp. Use in derived classes.
         */
        protected postUpMessages( event?: Event ): void { }

        /**
         * Posts messages this UI control type should post in onDown.  Use in derived classes.
         */
        protected postDownMessages( event?: Event ): void { }

        /**
         * Dynamically construct the various children that handle specific roles of a UI control.
         * This happens after any necessary dependencies are ready.
         */
        protected dependenciesLoaded(): void {

            // Load our display and content game objects
            this._display.load();
            this._content.load();

            // Move configured children into our content container
            while ( this.children.length > 0 ) {
                let child = this.children[0];
                this.removeChild( child );
                this._content.addChild( child );
            }

            // Add our content game object to this control (avoid UIControl.addChild conditonal)
            this.internalAddChild( this._display );
            this._display.addChild( this._content );

            // Flag as children being moved into content
            this._childrenMovedToContent = true;

            // Ensure the layout draws on first update
            this.invalidate();
        }

        /**
         * Control layout functionality that only occurs when the control is visible in the display hierarchy.
         */
        protected layoutWhenVisible(): void {

            // Offset our display container by our margin
            this._display.transform.position.setValues( this.margin.left, this.margin.top, 0 );

            // Offset our hit area by our margin
            if ( Utilities.exists( this._hitAreaObject ) ) {
                this._hitAreaObject.transform.position.setValues(
                    this._hitAreaObject.pivot.x + this.margin.left,
                    this._hitAreaObject.pivot.y + this.margin.top, 0 );
            }

            // Update the content extents.
            this.updateHitArea();
            this.calculateContentExtents();

            // Layout our containers
            this._display.layout();
            this._content.layout();
        }

        /**
         * Sets the state of this control based on the value of all state-affecting data.
         */
        protected syncTransitionStateWithDataState(): void {
            this.triggerTransitionBehaviors( UIControl.STATE_ENABLED );
        }

        /**
         * Triggers any attached behaviors on this control of type UIControlTransitionBehavior.
         * @param userData
         */
        protected triggerTransitionBehaviors( userData: any ): void {
            if ( this.behaviors ) {
                for ( const behavior of this.behaviors ) {
                    if ( behavior instanceof UIControlTransitionBehavior ) {
                        behavior.trigger( userData );
                    }
                }
            }
        }

        /**
         * Returns false if this control is not visible within the scene graph.
         */
        protected isVisibleInTree(): boolean {
            let control: UIControl = this;
            while ( control instanceof UIControl ) {
                if ( control.isVisible === false ) {
                    return false;
                }
                control = control.uiParent;
            }

            return true;
        }

        /**
         *  Calling this will prevent onClick from firing onUp by setting _isDown back to false
         *  This can be called on all clickable UIControls via a postPriority to UIControl.MESSAGE_INTERRUPT_CLICK
         *  This can be used with gestures to prevent misclicks
         */
        protected onInterruptClick( parcel?: any ): boolean {
            this.processInterruptClick();
            return true;
        }

        /**
         * Called when this control has its visibility toggled.
         */
        protected onVisibilityChanged(): void {
            super.onVisibilityChanged();

            if ( this.isVisible ) {
                this.invalidate();
            }

            if ( this._uiParent !== undefined && this._invalidateParent ) {
                this._uiParent.invalidate();
            }
        }

        /**
         * Called when this control has been resized.
         * @param code value change code
         * @param oldValue old vector value
         * @param newValue new vector value
         */
        protected onResized( code: number, oldValue: any, newValue: any ): void {

            this.updateHitArea();
            this.invalidate();
        }

        /**
         * GameObject event: enabled/disabled
         */
        protected onEnabledChanged(): void {
            super.onEnabledChanged();

            this.interactive = this.isEnabled;

            this.syncTransitionStateWithDataState();

            // When re-enabling into the hover state, post the over messages so other elements can react properly.
            if ( this.interactive && this.isOver ) {
                Zen.Message.postPriority( this._messages.onOver );

                const mouseEvent = new UIMouseEvent( this.zenId, undefined, "onOver" );
                // Safeguard this because it's theoretically possible "getWorldTransform" is not available.
                try {
                    const worldTransform = this.getWorldTransform();
                    mouseEvent.position = new Zen.Vector2( worldTransform.position.x, worldTransform.position.y );
                } catch {
                    mouseEvent.position = new Zen.Vector2( this.transform.position.x, this.transform.position.y );
                }
                Zen.Message.postPackages( this._postMessagesOver, mouseEvent );
            }

            Zen.Message.postPriority( this._messages.onEnabledChanged, { zenId: this.zenId, enabled: this.isEnabled } );
        }

        /**
         * Called when the mouse pointer leaves the window
         */
        protected onWindowMouseOut(): boolean {
            if ( this._isDown ) {
                this._isDown = false;

                // Global mouse/pointer events are only relevant when isDown is set
                this.removeGlobalEvents();
            }

            return true;
        }

        /**
         * Interaction event: mouseout
         */
        protected onOut( event: IMouseEvent ): void {
            this._isOver = false;

            // If this was triggered while not interactive, just use it to keep the internal
            // isOver flag updated and bail out immediately.
            if ( !this.interactive ) {
                return;
            }

            this.syncTransitionStateWithDataState();

            // Build the UI event and post the default out message with it.
            const uiEvent = new UIMouseEvent( this.zenId, event, "onOut" );
            Zen.Message.postPriority( this._messages.onOut, uiEvent );

            // Post configured messages with the built UI event as the default parcel.
            Zen.Message.postPackages( this._postMessagesOut, uiEvent );
            this.postOutMessages( uiEvent );
        }

        /**
         * Posts messages this UI control type should post in onOut.
         */
        protected postOutMessages( uiEvent: UIMouseEvent ): void { }

        /**
         * Interaction event: mouseover
         */
        protected onOver( event: IMouseEvent ): void {
            this._isOver = true;

            // If this was triggered while not interactive, just use it to keep the internal
            // isOver flag updated and bail out immediately.
            if ( !this.interactive ) {
                return;
            }

            this.syncTransitionStateWithDataState();

            const uiEvent = new UIMouseEvent( this.zenId, event, "onOver" );
            Zen.Message.postPriority( this._messages.onOver, uiEvent );

            // Post configured messages with the built UI event as the default parcel.
            Zen.Message.postPackages( this._postMessagesOver, uiEvent );
            this.postOverMessages( uiEvent );
        }

        /**
         * Returns if this or any control up the chain is currently being dragged.
         */
        protected ancestorDragged(): boolean {
            if ( this._isDragging ) {
                return true;
            }

            if ( Utilities.exists( this.uiParent ) ) {
                return this.uiParent.ancestorDragged();
            }

            return false;
        }

        /**
         * Posts messages this UI control type should post in onOver.
         */
        protected postOverMessages( uiEvent: UIMouseEvent ): void { }

        /**
         * Interaction event: mousedown, touchstart
         */
        protected onDown( event: IMouseEvent ): void {
            const uiEvent = new UIMouseEvent( this.zenId, event, "onDown" );
            const touches: TouchList = ( uiEvent.originalEvent as TouchEvent ).touches;
            if ( Utilities.exists( touches ) ) {

                if ( touches.length > 1 ) {
                    return;
                }
            }

            this.processDown( Zen.InputSource.MOUSE_TOUCH, event );
        }

        /**
         * Interaction event: mouseup, touchend
         */
        protected onUp( event: IMouseEvent ): void {
            this.processUp( Zen.InputSource.MOUSE_TOUCH, event );
        }

        /**
         * Interaction event: pointerupoutside
         */
        protected onUpOutside( event: IMouseEvent ): void {
            this.processUpOutside( event );
        }

        /**
         * Interaction event processing: pointerupoutside
         */
        protected processUpOutside( event: Event ): void {
            if ( this._isDown ) {
                this._isDown = false;
                this._totalLongPressTime = 0;

                // Global mouse/pointer events are only relevant when isDown is set
                this.removeGlobalEvents();

                if ( this._isDragging ) {
                    this.stopDrag( event as IMouseEvent );
                } else {
                    this.syncTransitionStateWithDataState();
                }
            } else {
                this._isDragging = false;
                this.syncTransitionStateWithDataState();
            }
        }

        /**
         * The mousemove/touchmove event handler.
         * @param event The mouse event.
         */
        protected onPointerMove( event: IMouseEvent ): void {
            this.processPointerMove( event );
        }

        /**
         * The mousemove/touchmove event handler processing.
         * @param event The mouse event.
         */
        protected processPointerMove( event: IMouseEvent ): void {
            const uiEvent = new UIMouseEvent( this.zenId, event, "onPointerMove" );

            if ( uiEvent.position !== undefined ) {
                if ( this._isDown ) {

                    // Scale the mouse coordinates by the world transform to account for the canvas scaling.
                    const worldTransform = this.getWorldTransform();
                    const scaledPosition = uiEvent.position.clone().multiply( worldTransform.scale.toVector2() );

                    // If the mouse has been dragged beyond threshold, activate dragging mode.
                    if ( this._isDraggable ) {
                        if ( !this._isDragging ) {

                            let xDragDist = Math.abs( scaledPosition.x - this._dragStartPosition.x );
                            let yDragDist = Math.abs( scaledPosition.y - this._dragStartPosition.y );
                            let threshold = this._dragThreshold * ( Math.max( worldTransform.scale.x, worldTransform.scale.y ) );

                            if ( xDragDist >= threshold || yDragDist >= threshold ) {
                                this._dragStartDirection.setValues( xDragDist, yDragDist );
                                this.startDrag( event );
                            }
                        } else {
                            this.onDrag( event );
                        }
                    }

                    this._previousCursorPosition.setValues( scaledPosition.x, scaledPosition.y );
                } else if ( this._isDragging ) {
                    this.stopDrag( event );
                }
            }

            this.postMoveMessages( uiEvent );

            // Bubble the event up to the parent.
            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.onPointerMove( event );
            }
        }

        /**
         * Posts messages this UI control type should post in onPointerMove.
         */
        protected postMoveMessages( uiEvent: UIMouseEvent ): void { }

        /**
         * Starts dragging on this control, setting internal flags and firing onDragStart.
         * This should be called from children bubbling the onDragStart up.
         * @param event The mouse event.
         */
        protected startDrag( event: IMouseEvent ): void {
            this._isDragging = true;
            this._isDown = true;
            this.syncTransitionStateWithDataState();

            // While isDown is set the control should listen for global mouse/pointer events
            this.addGlobalEvents();

            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.startDrag( event );
            }
            this.onDragStart( event );
        }

        /**
         * Stops dragging on this control, setting internal flags and firing onDragStop.
         * This should be called from children bubbling the onDragStop up.
         * @param event The mouse event.
         */
        protected stopDrag( event: IMouseEvent ): void {
            this._isDragging = false;
            this._isDown = false;
            this._totalLongPressTime = 0;
            this.syncTransitionStateWithDataState();

            // Global mouse/pointer events are only relevant when isDown is set
            this.removeGlobalEvents();

            // Reset the tracking positions for the next drag event.
            this._previousCursorPosition.setValues( 0, 0 );
            this._dragStartPosition.setValues( 0, 0 );
            this._dragStartDirection.setValues( 0, 0 );

            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.stopDrag( event );
            }
            this.onDragStop( event );
        }

        /**
         * Fires when dragging begins. If an inheriting class should absorb this event and *not*
         * bubble up to the parent control, super.onDragStart should not be called from it. If this is
         * the case, this.postDragStartMessages() should be called from the inheriting class.
         * @param event The mouse event.
         */
        protected onDragStart( event: IMouseEvent ): void {
            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.onDragStart( event );
            }

            this.postDragStartMessages();
        }

        /**
         * Posts messages this UI control type should post in onDragStart.
         */
        protected postDragStartMessages(): void { }

        /**
         * Fires on every pointer move while this control is being dragged. If an inheriting class should absorb this event and *not*
         * bubble up to the parent control, super.onDragStart should not be called from it. If this is
         * the case, this.postDragMessages() should be called from the inheriting class.
         * @param event The mouse event.
         */
        protected onDrag( event: IMouseEvent ): void {
            const uiEvent = new UIMouseEvent( this.zenId, event, "onDrag" );

            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.onDrag( event );
            }

            this.postDragMessages( uiEvent );
        }

        /**
         * Posts messages this UI control type should post in onDrag.
         */
        protected postDragMessages( uiEvent: UIMouseEvent ): void { }

        /**
         * Fires when dragging stops. If an inheriting class should absorb this event and *not*
         * bubble up to the parent control, super.onDragStart should not be called from it. If this is
         * the case, this.postDragStopMessages() should be called from the inheriting class.
         * @param event The mouse event.
         */
        protected onDragStop( event: IMouseEvent ): void {
            const uiEvent = new UIMouseEvent( this.zenId, event, "onDragStop" );

            if ( Utilities.exists( this.uiParent ) ) {
                this.uiParent.onDragStop( event );
            }

            this.postDragStopMessages( uiEvent );
        }

        /**
         * Posts messages this UI control type should post in onDragStop.
         */
        protected postDragStopMessages( uiEvent: UIMouseEvent ): void { }

        /**
         * Posts messages this UI control type should post when clicked.
         */
        protected postClickMessages(): void {

            // Post generic CLICKED message
            Message.postPriority( UIControl.CLICKED, this._action );
        }

        /**
         * Accumulates elapsed time of a held 'press' when the control is configured for a long press, and triggers the long press
         * functionality after the configured amount of time.
         * @param dt The delta time since the last frame in seconds.
         */
        protected updateLongPressTime( dt: number ): void {
            if ( this._longPressThreshold > 0 && this._longPressEnabled && this._startLongPressTimer ) {

                this._totalLongPressTime += dt;

                if ( this._totalLongPressTime >= this._longPressThreshold ) {
                    this.onInterruptClick();
                    this.onLongPress();
                }
            }
        }

        /**
         * Interaction Event: Fires if long press is enabled and long press total time is greater or equal to
         * long press threshold
         */
        protected onLongPress(): void {

            // Post the default long press message with the user data parcel.
            Zen.Message.postPriority( this._messages.onLongPress, this.userData );

            // Post configured message packages with the user data as the default parcel.
            Message.postPackages( this._postLongPressMessages, this.userData );

            this.postLongPressMessages();
        }

        /**
         * Posts messages this UI control type should post when pressed for a specific amount of time
         */
        protected postLongPressMessages(): void {

            // Post control action, if one exists for this control
            Message.postPriority( UIControl.MESSAGE_ONLONGPRESS, this.action );
        }

        /**
         * Adds a game object as a child to this game object.  This is internal only so that derived classes can add children
         * without being limited to a derived form of `UIControl`.
         * @param object The game object to add to this game object.
         */
        protected internalAddChild( object: IGameObject ): void {
            super.addChild( object );
        }

        /**
         * Calculates the extents of all contents within this control.
         * If there are no children, [1,1] is set to avoid divide by zero issues.
         */
        protected calculateContentExtents(): void {

            // Starting these at 1 to prevent divide by zero.
            let childrenExtentsX: number = 1;
            let childrenExtentsY: number = 1;
            let uiChildren: UIControl[] = [];

            // Only track our controls which are alive
            for ( let control of this.content.children as UIControl[] ) {
                if ( control instanceof UIControl && ( control.isVisible || control.flowWhenNotVisible ) ) {
                    uiChildren.push( control );
                }
            }

            if ( uiChildren.length === 0 ) {

                // If there are no children, return [1,1] to avoid divide by zero.
                this._contentExtents = Vector2.one;
            }

            for ( let currentChild of uiChildren ) {
                childrenExtentsX = Math.max( childrenExtentsX, currentChild.rightEdge );
                childrenExtentsY = Math.max( childrenExtentsY, currentChild.bottomEdge );
            }

            this._contentExtents.setValues( childrenExtentsX, childrenExtentsY );
        }

        /**
         * Creates a hit area on this UIControl, if it doesn't already exist.
         */
        protected createHitArea(): void {
            if ( Utilities.exists( this._hitAreaObject ) ) {
                return;
            }

            // Create the object that will have events binded to it
            this._hitAreaObject = RenderManager.getRenderer().getContainer(); // InteractiveContainerObject();
            this._hitAreaObject.name = this.name + "_hit";
            this._container.addChildAt( this._hitAreaObject, 0 );

            // Check if a hit source display component was specified. If it was, we will use its bounds as the hit area,
            // otherwise we will use the control's size.
            if ( Utilities.exists( this._uiControlConfig.hitSourceDisplayComponent ) ) {
                this._hitAreaComponent = this._display.getComponentByName( this._uiControlConfig.hitSourceDisplayComponent );
            }

            // Set hit area
            this.updateHitArea();

            // Subtract the top-left margin to calculate the pivot local to the hit area
            // TODO: proper implementation of pivot/margin z-axis.
            this._hitAreaObject.pivot = new Vector3( this.pivot.x - this.margin.left, this.pivot.y - this.margin.top, 0 );
            this._hitAreaObject.transform.position.setValues( this.pivot.x, this.pivot.y, 0 );
        }

        /**
         * Adds mouse and touch interaction events.
         */
        protected addInteractionEvents(): void {
            if ( Utilities.exists( this._hitAreaObject ) ) {
                this._hitAreaObject.bindInteractionEvent( "mouseout", this.onOut, this );
                this._hitAreaObject.bindInteractionEvent( "mouseover", this.onOver, this );
                this._hitAreaObject.bindInteractionEvent( "mousedown", this.onDown, this );
                this._hitAreaObject.bindInteractionEvent( "touchstart", this.onDown, this );
                this._hitAreaObject.bindInteractionEvent( "mouseup", this.onUp, this );
                this._hitAreaObject.bindInteractionEvent( "touchend", this.onUp, this );
                this._hitAreaObject.bindInteractionEvent( "pointermove", this.onPointerMove, this );
                this._hitAreaObject.bindInteractionEvent( "pointerupoutside", this.onUpOutside, this );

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
            if ( Utilities.exists( this._hitAreaObject ) ) {
                this._hitAreaObject.unbindAllInteractionEvents();
            }
        }

        /**
         * Register for global move and pointer up events
         */
        protected addGlobalEvents(): void {
            if (
                this._interactive &&
                ( this.hitAreaObject !== undefined ) &&
                ( this.hitAreaObject.hitArea !== undefined )
            ) {
                if ( this._onGlobalMoveCallback === undefined ) {
                    this._onGlobalMoveCallback = this.onGlobalMove.bind( this );

                    if ( BrowserManager.SUPPORTS_POINTER_EVENTS || this._longPressEnabled ) {
                        this._viewPort.addEventListener( "pointermove", this._onGlobalMoveCallback, true );
                    }

                    if ( !BrowserManager.SUPPORTS_POINTER_EVENTS || this._longPressEnabled ) {
                        this._viewPort.addEventListener( "mousemove", this._onGlobalMoveCallback, true );
                        this._viewPort.addEventListener( "touchmove", this._onGlobalMoveCallback, true );
                    }
                }

                if ( this._onGlobalUpCallback === undefined ) {
                    this._onGlobalUpCallback = this.onGlobalUp.bind( this );

                    // Account for a pixijs bug. The 'pointerupoutside' event not being fired when uiControl is
                    // inside of a clipping mask and the pointer is pressed, then moved outside of clipping area, and then released.
                    if ( BrowserManager.SUPPORTS_POINTER_EVENTS ) {
                        this._viewPort.addEventListener( "pointerup", this._onGlobalUpCallback, true );
                    } else {
                        this._viewPort.addEventListener( "mouseup", this._onGlobalUpCallback, true );
                        this._viewPort.addEventListener( "touchend", this._onGlobalUpCallback, true );
                    }
                }
            } else {
                this.removeGlobalEvents();
            }
        }

        /**
         * Unregister from global move and pointer up events
         */
        protected removeGlobalEvents(): void {
            if ( this._onGlobalMoveCallback !== undefined ) {
                if ( BrowserManager.SUPPORTS_POINTER_EVENTS || this._longPressEnabled ) {
                    this._viewPort.removeEventListener( "pointermove", this._onGlobalMoveCallback, true );
                }

                if ( !BrowserManager.SUPPORTS_POINTER_EVENTS || this._longPressEnabled ) {
                    this._viewPort.removeEventListener( "mousemove", this._onGlobalMoveCallback, true );
                    this._viewPort.removeEventListener( "touchmove", this._onGlobalMoveCallback, true );
                }
                this._onGlobalMoveCallback = undefined;
            }
            if ( this._onGlobalUpCallback !== undefined ) {
                if ( BrowserManager.SUPPORTS_POINTER_EVENTS ) {
                    this._viewPort.removeEventListener( "pointerup", this._onGlobalUpCallback, true );
                } else {
                    this._viewPort.removeEventListener( "mouseup", this._onGlobalUpCallback, true );
                    this._viewPort.removeEventListener( "touchend", this._onGlobalUpCallback, true );
                }
                this._onGlobalUpCallback = undefined;
            }
        }

        /**
         * On pointer move callback. If uiControl isDown and pointer is outside the hit area, reset long press timer
         * @param event Pointer/Mouse/Touch event
         */
        protected onGlobalMove( event: any ): void {

            // Early return
            if ( !this._isDown || this.hitAreaObject === undefined || this.hitAreaObject.hitArea === undefined && this._longPressEnabled ) {
                this.removeGlobalEvents();
                return;
            }

            let globalX: number = event.clientX;
            let globalY: number = event.clientY;

            if ( event.type === "touchmove" ) {
                globalX = event.touches[0].pageX;
                globalY = event.touches[0].pageY;
            }

            // Position in browser space
            const browserPos: Vector3 = this.getBrowserTransform().position;
            const worldScale: Vector3 = this.getWorldTransform().scale;
            let hitArea = this._hitAreaObject.hitArea as Zen.RectangleHitArea;

            // Scale hit area
            let scaledX = worldScale.x * hitArea.size.x;
            let scaledY = worldScale.y * hitArea.size.y;

            const browerSize: Vector3 = new Vector3( scaledX, scaledY, 1 );

            let broswerHitArea = new Zen.RectangleHitArea( browserPos, browerSize );

            if ( !broswerHitArea.contains( globalX, globalY ) ) {
                this._startLongPressTimer = false;
                this._totalLongPressTime = 0;
            } else {
                this._startLongPressTimer = true;
            }
        }

        /**
         * Pointer up callback. If uiControl isDown and pointer is outside the hit area, trigger onUpOutside
         * @param event Pointer/Mouse/Touch event
         */
        private onGlobalUp( event: any ): void {

            // Early return
            if ( !this._isDown || this.hitAreaObject === undefined || this.hitAreaObject.hitArea === undefined ) {
                this.removeGlobalEvents();
                return;
            }

            // Return on touch end events
            if ( event.type === "touchend" ) {
                return;
            }
        }
    }
}