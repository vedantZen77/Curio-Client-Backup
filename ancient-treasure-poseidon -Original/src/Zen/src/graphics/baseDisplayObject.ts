module Zen {

    /**
     * The base display object class from which all display objects should inherit.
     * Specifically, renderer-specific adapter objects should inherit this class.
     */
    export abstract class BaseDisplayObject implements IDisplayObject {

        /**
         * The internal adapter object. Marked as any here, as the inheriting type should
         * be aware of the internal type of this object, but not the core engine.
         */
        protected _internal: any;

        /** 
         * Used to determine if this object created the internal object.
         * This is only true if an internal object was passed in the constructor.
         */
        protected _internalIsOwned: boolean = false;

        /**
         * Indicates if this object should render or not.
         */
        protected _isVisible: boolean = true;

        /**
         * The width of this component in canvas pixels
         */
        protected _width: number;

        /**
         * The height of the component in canvas pixels.
         */
        protected _height: number;

        /**
         * The overal opacity of this component 0 = transparent 1 = fully opaque.
         */
        protected _alpha: number;

        /**
         * the pivot point (in pixels) used by this component.
         */
        protected _pivot: Zen.Vector3 = Vector3.zero;

        /**
         * The anchor point of this display object.
         */
        protected _anchor: Zen.Vector3 = Vector3.zero;

        /**
         * A reference to this components transform object.
         */
        protected _transform: Zen.Transform;

        /**
         * The blend mode.
         */
        protected _blendMode: number;

        /** The hit area. */
        protected _hitArea: IHitArea;

        /** The clipping object. */
        protected _clippingObject: IClippingObject;

        /** The sprite mask. */
        protected _spriteMask: ISprite | ITilingSprite;

        /** The filters. */
        protected _filters: IFilter[];

        /** The filter area. */
        protected _filterArea: IShape;

        /** The renderer. */
        protected _renderer: IRenderer;

        /** Indicates if this object is interactive. Interactivity is opt-in by the owning object. */
        protected _interactive: boolean = false;

        /** Deferred interaction events of this object if they are added before the internal object is set up. */
        protected _deferredInteractiveEvents: DataTypes.BoundInteractionEventDef[] = [];

        /** Whether the textures are to be auto-destroyed or not. Default: false TODO: Move this */
        public autoDestroyTextures: boolean = false;

        /**
         * Creates a new instance of a base display object.
         * @param internalAdapterObject An optional internal adapter object to be used for this object. If used,
         * the inheriting class should also destroy said object.
         */
        public constructor( internalAdapterObject?: any ) {

            this._transform = new Zen.Transform();
            this._transform.position.addEventListener( this.onPositionChanged.bind( this ) );
            this._transform.rotation.addEventListener( this.onRotationChanged.bind( this ) );
            this._transform.scale.addEventListener( this.onScaleChanged.bind( this ) );

            if ( !Zen.Utilities.exists( internalAdapterObject ) ) {
                internalAdapterObject = RenderManager.createAdapterObject<any>( AdapterObjectType.INTERNAL_DISPLAY_OBJECT );
                this._internalIsOwned = true;
            } else {
                this._internal = internalAdapterObject;
            }

            // NOTE: If this does exist, the inheriting class should assign it accordingly.
            if ( !Utilities.exists( internalAdapterObject ) ) {
                this._internalIsOwned = true;
            }
        }

        /**
         * Sets the name of this display object
         * @param name The name of this display object
         */
        public set name( name: string ) {
            this._internal.name = name;
        }

        /**
         * Returns the name of this display object
         */
        public get name(): string {
            return this._internal.name;
        }

        /**
         * The adapter level object used by this object for display within a renderer.
         */
        public get internalData(): any {
            return this._internal;
        }

        /**
         * Gets if this object is visibile. True means the object will be rendered to screen and 
         * therefore is "visible". Note objects can be technically visible and transparent at the
         * same time.
         */
        public get isVisible(): boolean {
            return Utilities.exists( this._internal ) ? this._internal.visible : this._isVisible;
        }

        /**
         * Sets if this object is visibile. True means the object will be rendered to screen and 
         * therefore is "visible". Note objects can be technically visible and transparent at the
         * same time.
         */
        public set isVisible( value: boolean ) {
            this._isVisible = value;
            if ( Utilities.exists( this._internal ) ) {
                this._internal.visible = value;
            } else {
                this._isVisible = value;
            }
        }

        /**
         * Gets the alpha value of this component (range: 0.0-1.0);
         */
        public get alpha(): number {
            return Utilities.exists( this._internal ) ? this._internal.alpha : this._alpha;
        }

        /**
         * Sets the alpha value of this component (range: 0.0-1.0);
         * @param alpha The alpha value.
         */
        public set alpha( value: number ) {
            this._alpha = value;
            if ( Utilities.exists( this._internal ) ) {
                this._internal.alpha = value;
            } else {
                this._alpha = value;
            }
        }

        /**
         * Gets The blend mode for this component. Default: NORMAL
         */
        public get blendMode(): number {
            return Utilities.exists( this._internal ) ? this._internal.blendMode : this._blendMode;
        }

        /**
         * Sets The blend mode for this component.
         * @param value The blend mode to be set.
         */
        public set blendMode( value: number ) {
            this._blendMode = value;
            if ( Utilities.exists( this._internal ) ) {
                this._internal.blendMode = value;
            }
        }

        /**
         * Gets the pivot of the display object's internal adapter container.
         * @returns The current pivot of the display object.
         */
        public get pivot(): Vector3 {
            return Utilities.exists( this._internal ) ?
                new Vector3( this._internal.pivot.x, this._internal.pivot.y, 0 ) :
                this._pivot;
        }

        /**
         * Sets the pivot of the display object's internal adapter container.
         */
        public set pivot( newPivot: Vector3 ) {
            this._pivot.copyFrom( newPivot );
            if ( Utilities.exists( this._internal ) && Utilities.exists( this._internal.pivot ) ) {
                this._internal.pivot.set( newPivot.x, newPivot.y );
            }
        }

        /**
         * Gets the transform of this display object.
         * @returns This display object's current transform.
         */
        public get transform(): Zen.Transform {
            return this._transform;
        }

        /**
         * Sets the transform of this display object.
         */
        public set transform( newTransform: Transform ) {

            this._transform = newTransform;
            if ( !Utilities.exists( this._transform ) ) {
                return;
            }

            // If currently a skew transform, unset the listener first.
            if ( this._transform instanceof SkewTransform ) {
                ( this.transform as SkewTransform ).skew.addEventListener( undefined );
            }

            // After updating the transform, if a skew transform, apply the listener.
            if ( this._transform instanceof SkewTransform ) {
                ( this.transform as SkewTransform ).skew.addEventListener( this.onSkewChanged.bind( this ) );
            }

            this._transform.position.addEventListener( this.onPositionChanged.bind( this ) );
            this._transform.rotation.addEventListener( this.onRotationChanged.bind( this ) );
            this._transform.scale.addEventListener( this.onScaleChanged.bind( this ) );
        }

        /**
         * Returns the width of the display object.
         */
        public get width(): number {
            return Utilities.exists( this._internal ) ? this._internal.width : this._width;
        }

        /**
         * Sets the width of the display object.
         * @param value The width of the display object.
         */
        public set width( value: number ) {
            let changed = value !== this._width;
            this._width = value;

            this.onWidthSet();

            if ( changed ) {
                this.onWidthChanged();
            }

            if ( Utilities.exists( this._internal ) ) {
                this._internal.width = this._width;
            }
        }

        /**
         * Returns the height of the display object.
         */
        public get height(): number {
            return Utilities.exists( this._internal ) ? this._internal.height : this._height;
        }

        /**
         * Sets the height of the display object.
         * @param value The height of the display object.
         */
        public set height( value: number ) {
            let changed = value !== this._height;
            this._height = value;

            this.onHeightSet();

            if ( changed ) {
                this.onHeightChanged();
            }

            if ( Utilities.exists( this._internal ) ) {
                this._internal.height = this._height;
            }
        }

        /**
         * Gets the anchor point of this component.
         * x: 0-1 centers horizontally, y: 0-1 centers vertically.
         */
        public get anchor(): Zen.Vector3 {
            return Utilities.exists( this._internal ) ? this._internal.anchor : this.anchor;
        }

        /**
         * Sets the anchor point of this component.
         * x: 0-1 centers horizontally, y: 0-1 centers vertically.
         * @param value The anchor point of this component.
         */
        public set anchor( value: Zen.Vector3 ) {
            this._anchor.copyFrom( value );
            if ( Utilities.exists( this._internal ) ) {
                this._internal.anchor = value;
            }
        }

        /**
         * Returns the display object's hit area.
         */
        public get hitArea(): IHitArea {
            if ( Utilities.exists( this._internal ) ) {
                return this._internal.hitArea;
            } else {
                return this._hitArea;
            }
        }

        /**
         * Sets the hit area of the display object.
         * @param value The hit area of the display object.
         */
        public set hitArea( value: IHitArea ) {
            this._hitArea = value;
            if ( Utilities.exists( this._internal ) ) {
                this._internal.hitArea = value;
            }
        }

        /**
         * Returns whether the display object is interactive or not.
         */
        public get interactive(): boolean {
            if ( Utilities.exists( this._internal ) ) {
                return this._internal.interactive;
            } else {
                return this._interactive;
            }
        }

        /**
         * Returns whether the display object is interactive or not.
         */
        public set interactive( value: boolean ) {
            this._internal.interactive = value;
        }

        /**
         * Returns the renderer which will render this object
         */
        public get renderer(): IRenderer {
            return this._renderer;
        }

        /**
         * Sets the renderer which will render this object
         * @param renderer The renderer
         */
        public set renderer( renderer: IRenderer ) {
            this._renderer = renderer;
        }

        /**
         * Performs destruction routines on this object and releases any appropriate resources held by it.
         */
        public destroy(): void {

            // Remove interaction
            if ( Utilities.exists( this._internal ) ) {
                this.unbindAllInteractionEvents();
            }

            // In this case the object is owned here since it was created here; it should be destroyed.
            if ( this._internalIsOwned ) {
                this.unloadInternalFilters();
                this._internal.destroy();
            }
            this._internal = undefined;
            this._hitArea = undefined;
            this._clippingObject = undefined;
            this._spriteMask = undefined;
            this._filterArea = undefined;
            if ( this._filters !== undefined ) {
                for ( let filter of this._filters ) {
                    filter.destroy();
                }
                this._filters = undefined;
            }

            // Make sure to destroy the transform if it exists so any listeners
            // are destroyed as well.
            if ( Utilities.exists( this._transform ) ) {
                this.transform.destroy();
                this.transform = undefined;
            }

            // The rendermanager will handle calling destroy() on this renderer
            this._renderer = undefined;

            this._anchor = undefined;
        }

        /**
         * Returns a Rectangle describing the local bounds of the rendered object.
         */
        public getLocalBounds(): Rectangle {
            return this.getAdapterBounds();
        }

        /**
         * Updates the values of the transform of the object ensuring the underlying 
         * adapter object is updated with the current transform values.
         */
        public updateTransform(): void {
            if ( this._internal !== undefined ) {
                this._internal.updateTransform();
            }
        }

        /**
         * Resets this objects's transform to default values.
         * @param createNew Indicates if a new transform should be created as part of this reset. Default: true
         */
        public resetTransform( createNew: boolean = true ): void {
            if ( createNew ) {
                this._transform.destroy();
                this._transform = new Transform();
            }

            // These are additional event listeners which trigger this._isDirty when changed.
            this._transform.position.addEventListener( this.onPositionChanged.bind( this ) );
            this._transform.rotation.addEventListener( this.onRotationChanged.bind( this ) );
            this._transform.scale.addEventListener( this.onScaleChanged.bind( this ) );
            if ( this._transform instanceof SkewTransform ) {
                ( this._transform as SkewTransform ).skew.addEventListener( this.onSkewChanged.bind( this ) );
            }
            if ( this._transform instanceof AlphaTransform ) {
                ( this._transform as AlphaTransform ).setEventListener( this.onTransformAlphaChanged.bind( this ) );
            }
        }

        /**
         * Returns the transform of the object relative to world coordinates rather than local coords.
         */
        public getWorldTransform(): Transform {
            let wt: Zen.Transform = new Zen.Transform();

            let ma = this._internal.worldTransform;
            if ( ma === undefined ) {
                ma = this._internal.parent?.worldTransform;
            }

            wt.position.setValues( ma.tx, ma.ty, 0 );
            wt.scale.setValues(
                ( new Zen.Vector3( ma.a, ma.b, 0 ) ).length(),
                ( new Zen.Vector3( ma.c, ma.d, 0 ) ).length(),
                1 );

            return wt;
        }

        /**
         * Returns the transform of the object relative to the browser window pixels.
         */
        public getBrowserTransform(): Transform {
            let browserTransform: Zen.Transform = new Zen.Transform();
            browserTransform.position.copyFrom( this.getWorldTransform().position );

            if ( this.renderer !== undefined ) {
                browserTransform.position.add( this.renderer.browserPosition );
            }

            return browserTransform;
        }

        /**
         * Sets the clipping object for this object using the IClippingObject provided.
         * @param value The IClippingObject to be used.
         */
        public setClippingObject( value: IClippingObject ): void {
            this._clippingObject = value;
            if ( Utilities.exists( value ) && Utilities.exists( value.internalData ) ) {
                this._internal.mask = value.internalData;
            } else {
                this._internal.mask = undefined;
            }
        }

        /**
         * Returns the IClippingObject (if any) used for clipping this object.
         */
        public getClippingObject(): IClippingObject {
            return this._clippingObject;
        }

        /**
         * Returns the sprite mask for the display object. Note that this may not
         * be supported by all renderers.
         */
        public getSpriteMask(): ISprite {
            return this._spriteMask;
        }

        /**
         * Sets the sprite mask for the display object. Note that this may not
         * be supported by all renderers.
         * @param value The sprite mask to be used.
         */
        public setSpriteMask( value: ISprite ): void {
            this._spriteMask = value;
            if ( value && value.internalData ) {
                this._internal.mask = value.internalData;
            } else {
                this._internal.mask = undefined;
            }
        }

        /**
         * Gets the list of existing filters (read only).
         */
        public getFilters(): Zen.IFilter[] {
            return this._filters;
        }

        /**
         * Sets or resets the list of active filters.
         * @param value The array of elements to be passed into the new list.
         */
        public setFilters( value: Zen.IFilter[] ): void {

            // remove any existing filter we may have
            if ( this._filters !== undefined ) {
                if ( this._filters.length > 0 ) {
                    for ( let filter of this._filters ) {
                        filter = undefined;
                    }
                    this._filters.length = 0;
                    this._filters = undefined;
                }
            }

            // save new filter list
            this._filters = value.slice( 0 );

            // create new filters adapter list
            let adapterFilters: any[];
            if ( this._filters !== undefined ) {
                adapterFilters = new Array<any>();
                for ( let filter of this._filters ) {
                    let fltr = filter.internalData;
                    if ( fltr !== undefined ) {
                        adapterFilters.push( fltr );
                    } else {
                        zenDiagnostics.error( "Internal error; filter reference is undefined!" );
                    }
                }
            }

            // set new filter adapters list (may be undefined at this point)
            this._internal.filters = adapterFilters;
        }

        /**
         * Copies common properties from the given display object to this display object.
         * @param other The display object to copy from.
         */
        public copyFrom( other: IDisplayObject ): void {
            this._width = other.width;
            this._height = other.height;
            this._alpha = other.alpha;
            this._isVisible = other.isVisible;
            this._pivot.copyFrom( other.pivot );
            this._anchor.copyFrom( other.anchor );
            this._blendMode = other.blendMode;
            this._transform.copyFrom( other.transform );
        }

        /**
         * Returns the filter area.
         */
        public getFilterArea(): IShape {
            if ( Utilities.exists( this._internal ) ) {
                return this._internal.filterArea;
            } else {
                return this._filterArea;
            }
        }

        /**
         * Sets the area where the display object is filtered.
         * @param value The rectangular space for the filter.
         */
        public setFilterArea( value: Rectangle ) {
            this._filterArea = value;
            if ( Utilities.exists( value ) ) {
                this._internal.filterArea = RenderManager.createAdapterObject<IShape>( AdapterObjectType.SHAPE_RECTANGLE, value );
            } else {
                this._internal.filterArea = undefined;
            }
        }

        /**
         * Binds the events to the display object.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public bindInteractionEvent( name: string, fn: Function, callerContext: any ): void {
            if ( Utilities.exists( this._internal ) ) {

                // Attach interaction via the renderer adapter.
                RenderManager.getRenderer().bindInteractionEventToObject( this, name, fn, callerContext );
            } else {

                // Defer the binding until load.
                this._deferredInteractiveEvents.push( new DataTypes.BoundInteractionEventDef( name, fn, callerContext ) );
            }
        }

        /**
         * Unbinds the events to the display object.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public unbindInteractionEvent( name: string, fn: Function, callerContext: any ): void {
            if ( Utilities.exists( this._internal ) ) {

                // Detach interaction via the renderer adapter.
                RenderManager.getRenderer().unbindInteractionEventFromObject( this, name, fn, callerContext );
            } else {

                // Remove from deferred list if present.
                for ( let i = 0; i < this._deferredInteractiveEvents.length; ++i ) {
                    if ( name === this._deferredInteractiveEvents[i].eventName && fn === this._deferredInteractiveEvents[i].fn ) {
                        this._deferredInteractiveEvents[i].destroy();
                        this._deferredInteractiveEvents.splice( i, 1 );
                    }
                }
            }
        }

        /**
         * Unbinds all interaction events from this object.
         */
        public unbindAllInteractionEvents(): void {

            if ( Utilities.exists( this._internal ) ) {

                // Detach all interaction via the renderer adapter.
                RenderManager.getRenderer().unbindAllInteractionEventsFromObject( this );
            } else {

                // Free resources and clean up pending array.
                for ( let e of this._deferredInteractiveEvents ) {
                    e.destroy();
                }
                this._deferredInteractiveEvents.length = 0;
            }
        }

        /**
         * Binds any deferred interaction events.
         */
        public bindInteractionEvents(): void {
            if ( Utilities.exists( this._internal ) ) {

                // Bind any deferred events and clean up the list after.
                for ( let e of this._deferredInteractiveEvents ) {
                    this.bindInteractionEvent( e.eventName, e.fn, e.callerContext );
                    e.destroy();
                }

                this._deferredInteractiveEvents.length = 0;
            } else {
                throw new Error( "BaseDisplayObject::bindInteractionEvents should only be called when an object is fully loaded." );
            }
        }

        /**
         * Returns a rectangle containing the screen bounds of the container object adapter
         * translated into a Zen Rectangle.
         */
        protected getAdapterBounds(): Rectangle {
            // TODO: Expose an interface for this to get from instead of relying on loose typing.
            let internalBounds = this._internal.getBounds();
            return new Rectangle(
                new Vector3( internalBounds.left, internalBounds.top, 0 ),
                new Vector3( internalBounds.width, internalBounds.height, 0 ) );
        }

        /**
         * Returns a rectangle containing the local screen bounds of the container object adapter
         * translated into a Zen Rectangle. In this case the local bounds and the adapter local bounds 
         * are the same.
         */
        protected getAdapterLocalBounds(): Rectangle {
            // TODO: Expose an interface for this to get from instead of relying on loose typing.
            let internalBounds = this._internal.getLocalBounds();
            return new Rectangle(
                new Zen.Vector3( internalBounds.x, internalBounds.y, 0 ),
                new Zen.Vector3( internalBounds.width, internalBounds.height, 0 ) );
        }

        /**
         * A callback to be made when the position on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onPositionChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this._internal.transform.position.x = this.transform.position.x;
            this._internal.transform.position.y = this.transform.position.y;
        }

        /**
         * A callback to be made when the Euler rotation on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onRotationChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this._internal.transform.rotation = this.transform.rotation.z;
        }

        /**
         * A callback to be made when the scale on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onScaleChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this._internal.transform.scale.set( this.transform.scale.x, this.transform.scale.y );
        }

        /**
         * A callback to be made when the skew on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onSkewChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            if ( this._transform instanceof Zen.SkewTransform ) {
                this._internal.skew.x = ( this.transform as Zen.SkewTransform ).skew.x;
                this._internal.skew.y = ( this.transform as Zen.SkewTransform ).skew.y;
            }
        }

        /**
         * A callback to be made when the alpha on this object's transform has changed. Typically only
         * happens on Spine objects.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onTransformAlphaChanged( code: number, oldValue: any, newValue: any ): void {
            if ( Utilities.exists( this._transform ) ) {
                let alphaTrans = this._transform as AlphaTransform;
                ( this._transform as AlphaTransform ).alpha = alphaTrans.alpha;
            }
        }

        /**
         * Calls when the width value has been set.
         */
        protected onWidthSet(): void {

        }

        /**
         * Calls when the width value has been changed.
         */
        protected onWidthChanged(): void {

        }

        /**
         * Calls when the height value has been set.
         */
        protected onHeightSet(): void {

        }

        /**
         * Calls when the height value has been changed.
         */
        protected onHeightChanged(): void {

        }

        /**
         * removes consistent references inside of
         */
        protected unloadInternalFilters(): void {
            if ( Utilities.exists( this._internal ) ) {
                this._internal.hitArea = undefined;
                this._internal.mask = undefined;
                this._internal.filters = undefined;
                this._internal.filterArea = undefined;
            }
        }
    }
}