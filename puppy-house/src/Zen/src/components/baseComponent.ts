﻿/// <reference path="../../interfaces/core/IGameObject.ts" />
/// <reference path="../../interfaces/components/IComponent.ts" />
/// <reference path="../math/transform.ts" />
/// <reference path="../utils/diagnostics.ts" />
/// <reference path="../core/gameEntity.ts" />

module Zen {

    /**
     * Base game object component.
     */
    export abstract class BaseComponent extends GameEntity implements IComponent {

        private _pendingClipObject: IClippingObject;
        private _pendingFilters: Zen.IFilter[] = [];
        private _filtersDirty: boolean = false;

        /**
         * The internal display object.
         */
        protected _displayObject: IDisplayObject;

        /**
         * Flag that if true will signal that this object has changed and needs
         * internal updates for the next render.
         */
        protected _isDirty: boolean;

        /**
         * The array of filters that are applied to this component.
         */
        protected _filters: Zen.IFilter[] = [];

        /**
         * The rectangular area that the filters, if any, should be applied to.
         */
        protected _filterArea: IShape;

        /**
         * Reference to the sprite used as a mask (if any)/
         */
        protected _spriteMaskComponent: ISpriteComponent = undefined;

        /**
         * Reference to the clipping object.
         */
        protected _clippingObjectComponent: IClippingObjectComponent = undefined;

        /**
         * Reference to a displacement map image used to displace the pixels of this component.
         */
        protected _displacementMapComponent: IDisplacementMapComponent = undefined;

        /**
         * FilterComponents associated with this component.
         */
        protected _filterComponents: IFilterComponent[] = [];

        /**
         * Indicates if this component should add the display component to its
         * internal container object.
         */
        protected _shouldAddDisplayComponent: boolean = true;

        /**
         * Indicates if this object should reset its transform on load.
         */
        protected _shouldResetTransformOnLoad: boolean = true;

        /**
         * this is set if and when a descendent is made part of an object pool
         */
        public isElementInitialized: boolean;

        /**
         * This is utilized by the object pool (when used with this component ) to test if it is available for reuse
         */
        public isElementAvailable: boolean;

        /**
         * The game object this component has been added to.
         */
        public gameObject: IGameObject;

        /**
         * Constructs a game object component.
         * @param config The configuration for this component.
         */
        public constructor( config: BaseComponentConfig ) {
            super( config );

            // TODO: Make this actually do something.
            this.isListening = true;
        }

        /**
         * Indicates if changes have been made to this component.
         */
        public get isDirty(): boolean {
            return this._isDirty;
        }

        /**
         * Gets the display object for this component.
         */
        public get displayObject(): IDisplayObject {
            return this._displayObject;
        }

        /**
         * Sets the display object for this component.
         */
        public set displayObject( obj: IDisplayObject ) {
            this._displayObject = obj;
        }

        /**
         * The transform used by this object for local placement within another object.
         * It contains position, scale and rotation data for the object.
         */
        public get transform(): Transform {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.transform : undefined;
        }

        /**
         * The transform used by this object for local placement within another object.
         * It contains position, scale and rotation data for the object.
         */
        public set transform( value: Transform ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.transform = value;
            }
        }

        /**
         * Screen visibility of this object. True means the object will be rendered to screen and
         * therefore is "visible". Note objects can be technically visible and transparent at the
         * same time.
         */
        public get isVisible(): boolean {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.isVisible : this._isVisible;
        }

        /**
         * Screen visibility of this object. True means the object will be rendered to screen and
         * therefore is "visible". Note objects can be technically visible and transparent at the
         * same time.
         */
        public set isVisible( value: boolean ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.isVisible = value;
            }
            this._isVisible = value;
        }

        /**
         * The normalized measure of opacity for this object. 0 means 100% transparent.
         * 1.0 means 100% opaque.
         */
        public get alpha(): number {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.alpha : undefined;
        }

        /**
         * The normalized measure of opacity for this object. 0 means 100% transparent.
         * 1.0 means 100% opaque.
         */
        public set alpha( value: number ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.alpha = value;
            }
        }

        /**
         * The pivot point of the object. The pivot point is a pixel-based offset that should be
         * used as a rotational origin. Unexpected results may come from setting pivot and anchor
         * to values other than 0, 0, 0 at the same time.
         */
        public get pivot(): Vector3 {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.pivot : undefined;
        }

        /**
         * The pivot point of the object. The pivot point is a pixel-based offset that should be
         * used as a rotational origin. Unexpected results may come from setting pivot and anchor
         * to values other than 0, 0, 0 at the same time.
         */
        public set pivot( value: Vector3 ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.pivot = value;
            }
        }

        /**
         * The anchor point is expressed in an objects u,v normalized texture space.
         * ( 0.0 .. 1,0 ) represents the span of the object in texture space. The positioning of
         * the object origin is relative to the anchor. To center an objects origin along the x
         * and y axis you would set its anchor to x: 0.5, y: 0.5 (halfway on both axes)
         */
        public get anchor(): Vector3 {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.anchor : undefined;
        }

        /**
         * The anchor point is expressed in an objects u,v normalized texture space.
         * ( 0.0 .. 1,0 ) represents the span of the object in texture space. The positioning of
         * the object origin is relative to the anchor. To center an objects origin along the x
         * and y axis you would set its anchor to x: 0.5, y: 0.5 (halfway on both axes)
         */
        public set anchor( value: Vector3 ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.anchor = value;
            }
        }

        /**
         * The width of the rendered object in local logical pixels.
         */
        public get width(): number {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.width : undefined;
        }

        /**
         * The width of the rendered object in local logical pixels.
         */
        public set width( value: number ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.width = value;
            }
        }

        /**
         * The height of the object in local logical pixels.
         */
        public get height(): number {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.height : undefined;
        }

        /**
         * The height of the object in local logical pixels.
         */
        public set height( value: number ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.height = value;
            }
        }

        /**
         * If true, the object may be interacted with by mouse, touch or pointer devices.
         */
        public get interactive(): boolean {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.interactive : undefined;
        }

        /**
         * If true, the object may be interacted with by mouse, touch or pointer devices.
         */
        public set interactive( value: boolean ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.interactive = value;
            }
        }

        /**
         * If true, when the object is destroyed, textures used for rendering the object
         * will be automatically destroyed as well.
         */
        public get autoDestroyTextures(): boolean {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.autoDestroyTextures : undefined;
        }

        /**
         * If true, when the object is destroyed, textures used for rendering the object
         * will be automatically destroyed as well.
         */
        public set autoDestroyTextures( value: boolean ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.autoDestroyTextures = value;
            }
        }

        /**
         * The blendmode code to use when rendering this to screen.
         */
        public get blendMode(): number {
            return ( Utilities.exists( this._displayObject ) ) ? this._displayObject.blendMode : undefined;
        }

        /**
         * The blendmode code to use when rendering this to screen.
         */
        public set blendMode( value: number ) {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.blendMode = value;
            }
        }

        /**
         * The sprite mask component currently attached to this component.
         */
        public get spriteMaskComponent(): ISpriteComponent {
            return this._spriteMaskComponent;
        }

        /**
         * The sprite mask component currently attached to this component.
         */
        public set spriteMaskComponent( value: ISpriteComponent ) {
            this._spriteMaskComponent = value;
            this._isDirty = true;
        }

        /**
         * The clipping object component currently attached to this component.
         */
        public get clippingObjectComponent(): IClippingObjectComponent {
            return this._clippingObjectComponent;
        }

        /**
         * The clipping object component currently attached to this component.
         */
        public set clippingObjectComponent( value: IClippingObjectComponent ) {
            this._clippingObjectComponent = value;
            this._isDirty = true;
        }

        /**
         * The displacement map component currently attached to this component.
         */
        public get displacementMapComponent(): IDisplacementMapComponent {
            return this._displacementMapComponent;
        }

        /**
         * The displacement map component currently attached to this component.
         */
        public set displacementMapComponent( value: IDisplacementMapComponent ) {
            this._displacementMapComponent = value;
            this._isDirty = true;
        }

        /**
         * The collection of filter components currently attached to this component.
         */
        public get filterComponents(): IFilterComponent[] {
            return this._filterComponents;
        }

        /**
         * The collection of filter components currently attached to this component.
         */
        public set filterComponents( value: IFilterComponent[] ) {
            this._filterComponents = value;
            this._isDirty = true;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {

            if ( this._isLoaded ) {
                this.unload();
            }

            // Destroy linked components.
            if ( this._spriteMaskComponent !== undefined ) {
                this._spriteMaskComponent.destroy();
                this._spriteMaskComponent = undefined;
            }

            if ( this._clippingObjectComponent !== undefined ) {
                this._clippingObjectComponent.destroy();
                this._clippingObjectComponent = undefined;
            }

            if ( this._displacementMapComponent !== undefined ) {
                this._displacementMapComponent.destroy();
                this._displacementMapComponent = undefined;
            }

            // Destroy all filters
            for ( let filter of this._filterComponents ) {
                filter.destroy();
                filter = undefined;
            }

            this._filterComponents.length = 0;

            // Destroy the adapter object.
            if ( Utilities.exists( this._displayObject ) ) {
                this.gameObject.container.removeChild( this._displayObject );
                this._displayObject.destroy();
                this._displayObject = undefined;
            }

            // Drop reference to parent gameObject
            this.gameObject = undefined;

            super.destroy();
        }

        /**
         * Gets whether this component's sprite mask is enabled.
         */
        public get spriteMaskEnabled(): boolean {
            if ( !Utilities.exists( this._displayObject ) ) {
                return false;
            }
            return Utilities.exists( this._displayObject.getSpriteMask() );
        }

        /**
         * Sets whether this component's sprite mask is enabled.
         * @param value Indicates if this component's sprite mask is enabled.
         */
        public set spriteMaskEnabled( value: boolean ) {

            // Boot out early if the object is not loaded yet.
            if ( !Utilities.exists( this._displayObject ) ) {
                return;
            }

            if ( value ) {
                if ( Utilities.exists( this._spriteMaskComponent ) ) {
                    this._displayObject.setSpriteMask( this._spriteMaskComponent.sprite );
                }
            } else {
                this._displayObject.setSpriteMask( undefined );
            }
        }

        /**
         * Performs initialization and linking routines on this entity.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            // Only register this behavior to listen for device overrides if it has the proper configuration
            if (
                ( this.gameObject !== undefined ) &&
                ( this._config.deviceOverrides !== undefined ) &&
                ( this._config.deviceOverrides.mobile !== undefined )
            ) {
                if ( this._config.deviceOverrides.mobile.landscape !== undefined ||
                    this._config.deviceOverrides.mobile.portrait !== undefined ) {
                    this.gameObject.registerListener( SignalType.HANDLE_DEVICE_OVERRIDE, this, this.handleDeviceOverride.bind( this ) );
                }
            }

            let config = this._config as IComponentConfig;

            if ( config.displacementMapComponent !== undefined ) {
                if ( components[config.displacementMapComponent] !== undefined ) {
                    this._displacementMapComponent = components[config.displacementMapComponent].clone() as IDisplacementMapComponent;
                    this._displacementMapComponent.gameObject = this.gameObject;
                    this._displacementMapComponent.initialize( components, behaviors );
                } else {
                    throw new FailedReferenceError( this, config.displacementMapComponent );
                }
            }

            if ( config.filterComponents !== undefined ) {
                for ( let filterName of config.filterComponents ) {
                    if ( components[filterName] !== undefined ) {
                        let filter = components[filterName].clone() as IFilterComponent;
                        filter.gameObject = this.gameObject;
                        filter.initialize( components, behaviors );
                        this._filterComponents.push( filter );
                    } else {
                        throw new Error( "Component not found during linking phase: " + filterName );
                    }
                }
            }

            if ( config.spriteMaskComponent !== undefined ) {
                if ( components[config.spriteMaskComponent] !== undefined ) {
                    this._spriteMaskComponent = components[config.spriteMaskComponent].clone() as ISpriteComponent;
                    this._spriteMaskComponent.gameObject = this.gameObject;
                    this._spriteMaskComponent.initialize( components, behaviors );
                } else {
                    throw new Error( "Component not found during linking phase: " + config.spriteMaskComponent );
                }
            }
        }

        /**
         * Performs load operations on this component.
         * NOTE: _this.displayAdapterObject must be set in the derived class' initialize before this is called, since that is where the attachment happens.
         */
        public load(): void {

            if ( Utilities.exists( this._displayObject ) ) {

                let config = this._config as IComponentConfig;

                if ( this._displayObject.name !== this.name ) {
                    this._displayObject.name = this.name;
                }

                if ( Utilities.exists( config.width ) ) {
                    this._displayObject.width = config.width;
                }

                if ( Utilities.exists( config.height ) ) {
                    this._displayObject.height = config.height;
                }

                if ( Utilities.exists( config.alpha ) ) {
                    this._displayObject.alpha = config.alpha;
                }
                if ( Utilities.exists( config.pivot ) ) {
                    this._displayObject.pivot = config.pivot;
                }

                if ( Utilities.exists( config.anchor ) ) {
                    this._displayObject.anchor = config.anchor;
                }

                if ( Utilities.exists( config.blendMode ) ) {
                    this._displayObject.blendMode = RenderManager.getRenderer().stringBlendModeToNumber( config.blendMode );
                }

                if ( Utilities.exists( config.transform ) ) {
                    this._displayObject.transform.copyFrom( config.transform );
                }

                if ( Utilities.exists( config.isVisible ) ) {
                    this._displayObject.isVisible = config.isVisible;
                }

                // Add pending filters.
                if ( this._pendingFilters && this._pendingFilters.length > 0 ) {
                    for ( let filter of this._pendingFilters ) {
                        this._filters.push( filter );
                    }
                    this._pendingFilters.length = 0;
                }

                // Pending clip objects.
                if ( this._pendingClipObject !== undefined ) {
                    let clip = this._pendingClipObject;
                    this._pendingClipObject = undefined;
                    this._displayObject.setClippingObject( clip );
                } else {
                    if ( this._clippingObjectComponent !== undefined ) {
                        this._clippingObjectComponent.load();
                        this._displayObject.setClippingObject( this._clippingObjectComponent.clippingObject );
                    }
                }

                // Sprite mask
                if ( this._spriteMaskComponent !== undefined ) {
                    this._spriteMaskComponent.load();
                    this._displayObject.setSpriteMask( this._spriteMaskComponent.sprite );
                }

                // Displacement map
                if ( this._displacementMapComponent !== undefined ) {
                    this._displacementMapComponent.load();
                    this.addFilter( this._displacementMapComponent.filter );
                }

                // Attached filter components.
                for ( const filterComponent of this._filterComponents ) {
                    if ( Utilities.exists( filterComponent ) ) {
                        filterComponent.load();
                        this.addFilter( filterComponent.filter );
                    }
                }

                // Display adapter object must be added first, followed by components below.
                if ( Utilities.exists( this.gameObject ) && this._shouldAddDisplayComponent ) {
                    this.gameObject.container.addChild( this._displayObject );
                }

                if ( Utilities.exists( this._filterArea ) ) {
                    this._displayObject.setFilterArea( this._filterArea as Rectangle );
                }

                this._isDirty = true;

                super.load();

                if ( this._shouldResetTransformOnLoad ) {
                    this.resetTransform();
                }

                let deviceInformation = DeviceCapabilities.getDeviceInformation();
                if ( deviceInformation.deviceType !== Zen.DeviceType.DESKTOP ) {
                    this.handleDeviceOverride( deviceInformation.orientation );
                }
            } else {
                /*
                zenDiagnostics.warn( "BaseComponent::load - attempting load on object " +
                    "which does not have a _displayAdapterObject assigned: '" +
                    this.name + "'.", this );
                */
            }
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {

            if ( Utilities.exists( this._displayObject ) ) {

                if ( this._displayObject.internalData ) {
                    // This is an injection of the zenComponent field into the base adapter object object
                    // used to show in a adapter monitor what the corresponding zen component is.
                    // tslint:disable-next-line: no-string-literal
                    this._displayObject.internalData["zenComponent"] = undefined;
                }
            }

            this._filterArea = undefined;
            this._filters = undefined;

            // Unload linked components.
            if ( Utilities.exists( this._spriteMaskComponent ) ) {
                this._spriteMaskComponent.unload();
            }

            if ( Utilities.exists( this._clippingObjectComponent ) ) {
                this._clippingObjectComponent.unload();
            }

            if ( Utilities.exists( this._displacementMapComponent ) ) {
                this._displacementMapComponent.unload();
            }

            if ( Utilities.exists( this._filterComponents ) ) {
                for ( const filterComponent of this._filterComponents ) {
                    if ( Utilities.exists( filterComponent ) ) {
                        filterComponent.unload();
                    }
                }
            }

            super.unload();
        }

        /**
         * Performs update routines on this entity.
         * @param dt The delta time in milliseconds since the last update frame.
         */
        public update( dt: number ): void {
            // Sync component display object visibility with GameObject visibility for FS text components
            // This ensures behaviors that set GameObject visibility also affect the component's display object
            if ( this.gameObject && this._displayObject && 
                 ( this.name && ( this.name.indexOf( "FSIntroTextsComponent" ) >= 0 || this.name.indexOf( "FSSummaryTextsComponent" ) >= 0 ) ) ) {
                if ( this._displayObject.isVisible !== this.gameObject.isVisible ) {
                    this._displayObject.isVisible = this.gameObject.isVisible;
                }
                if ( this._displayObject.alpha !== this.gameObject.alpha ) {
                    this._displayObject.alpha = this.gameObject.alpha;
                }
            }

            // These checks should occur before super.update( dt ) is called to preserve dirty state
            // of special components ( clip area, spritemask, displacement, filtercomponent )
            if ( this._isDirty ) {
                this._isDirty = false;
                if ( this._clippingObjectComponent !== undefined ) {
                    if ( this._clippingObjectComponent.isActive ) {
                        this._clippingObjectComponent.update( dt );
                        if ( this._clippingObjectComponent.isDirty ) {
                            this._isDirty = true;
                        }
                    }
                }

                if ( this._spriteMaskComponent !== undefined ) {
                    if ( this._spriteMaskComponent.isActive ) {
                        this._spriteMaskComponent.update( dt );
                        if ( this._spriteMaskComponent.isDirty ) {
                            this._isDirty = true;
                        }
                    }
                }

                if ( this._displacementMapComponent !== undefined ) {
                    if ( this._displacementMapComponent.isActive ) {
                        this._displacementMapComponent.update( dt );
                        if ( this._displacementMapComponent.isDirty ) {
                            this._isDirty = true;
                        }
                    }
                }

                for ( const filterComponent of this._filterComponents ) {
                    filterComponent.update( dt );
                }
            }

            super.update( dt );

            if ( this._filtersDirty ) {

                // Check for pending filters
                if ( this._pendingFilters && this._pendingFilters.length > 0 ) {
                    // for ( let i = 0; i < this._pendingFilters.length; ++i ) {
                    for ( let filter of this._pendingFilters ) {
                        this.addFilter( filter );
                    }
                    this._pendingFilters.length = 0;
                }

                this.updateFilters();
            }
        }

        /**
         * Handle orientation changes. This should only be called from the root game entity as
         * it recursivly iterates over children to insure proper order 
         * @param deviceOverride The overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( orientationConfig !== undefined ) {
                const fieldsToCheck = ["alpha", "isEnabled", "isListening"];
                for ( const field of fieldsToCheck ) {
                    if ( orientationConfig[field] !== undefined ) {
                        this[field] = orientationConfig[field];
                    }
                }

                // Merge transform components individually to preserve existing transform values.
                if ( orientationConfig.transform !== undefined ) {
                    if ( orientationConfig.transform.position !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.position, orientationConfig.transform.position, false );
                    }
                    if ( orientationConfig.transform.rotation !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.rotation, orientationConfig.transform.rotation, false );
                    }
                    if ( orientationConfig.transform.scale !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.scale, orientationConfig.transform.scale, false );
                    }
                }

                if ( orientationConfig.width !== undefined ) {
                    this._displayObject.width = Number( orientationConfig.width );
                }
                if ( orientationConfig.height !== undefined ) {
                    this._displayObject.height = Number( orientationConfig.height );
                }

                super.handleDeviceOverride( deviceOverride );
            }

            this._signalDictionary[SignalType.HANDLE_DEVICE_OVERRIDE].emit( deviceOverride );
        }

        /**
         * override this function in derived classes to reset the object as if "new" were called to create a new one
         * calling super.reset() first. If you want to keep the existing transform and settings, do not call super.reset()
         * in your derived objects
         */
        public reset(): void {
            this._isVisible = true;
            this._displayObject.alpha = undefined; // not supported yet, using causes adapter memory leak issue on IE and Edge browsers.
            this.isActive = false;

            // Creating a completely new ransform as if this is a brand new object.
            this._displayObject.transform = new Transform();
            this.resetTransform();
        }

        /**
         * Returns the filter area.
         */
        public getFilterArea(): IShape {
            if ( Utilities.exists( this._displayObject ) ) {
                return this._displayObject.getFilterArea();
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
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.setFilterArea( value );
            }
        }

        /**
         * Sets the clipping object of this component.
         * @param clippingObject The clipping object to be set for this component.
         */
        public setClippingObject( clippingObject: IClippingObject ): void {
            if ( !Zen.Utilities.exists( this._displayObject ) ) {
                this._pendingClipObject = clippingObject;
            } else {
                this._displayObject.setClippingObject( clippingObject );
            }
        }

        /**
         * Adds the provided filter to this component.
         * @param filter The filter to be added.
         */
        public addFilter( filter: Zen.IFilter ): void {
            if ( this._displayObject === undefined ) {
                this._pendingFilters.push( filter );
            } else {
                this._filters.push( filter );
            }
            this._filtersDirty = true;
        }

        /**
         * Removes the provided filter from this component.
         * @param filter The filter to be removed.
         */
        public removeFilter( filter: Zen.IFilter ): void {
            if ( this._displayObject === undefined ) {
                let index = this._pendingFilters.indexOf( filter );
                if ( index !== -1 ) {
                    this._pendingFilters.splice( index, 1 );
                }
            } else {
                let index = this._filters.indexOf( filter );
                if ( index !== -1 ) {
                    this._filters.splice( index, 1 );
                }
            }
            this._filtersDirty = true;
        }

        /**
         * Sets the display object for this component.
         */
        public setDisplayObject( displayObject: IDisplayObject ) {
            this._displayObject = displayObject;
            this._displayObject.transform.copyFrom( this._config.transform );
            this._displayObject.pivot = this._config.pivot;
            this._displayObject.interactive = ( this._config as Zen.BaseComponentConfig ).interactive;
        }

        /**
         * Returns the local bounding rectangle of this component.
         * @returns Rectangle
         */
        public getLocalBounds(): Rectangle {
            if ( this._displayObject !== undefined ) {
                return this._displayObject.getLocalBounds();
            } else {
                throw new Error( "getLocalBounds() is only available after the scene is loaded. Hint: use preupdate(), update() callbacks." );
            }
        }

        /**
         * Returns the world transform of this component.
         */
        public getWorldTransform(): Zen.Transform {
            if ( Utilities.exists( this._displayObject ) ) {
                return this._displayObject.getWorldTransform();
            } else {
                throw new Error( "getWorldTransform() is only available after the scene is loaded. Hint: use preupdate(), update() callbacks." );
            }
        }

        /**
         * Clones values from the source component to this component.
         * @param source The source component to clone from.
         */
        protected cloneFrom( source: IGameEntity ): void {
            super.cloneFrom( source );

            let sourceComponent = ( source as IComponent );
            this.gameObject = sourceComponent.gameObject;

            if ( Utilities.exists( this._displayObject ) && Utilities.exists( sourceComponent.displayObject ) ) {
                this._displayObject.copyFrom( sourceComponent.displayObject );
            }

            // Clone components as needed.
            if ( Utilities.exists( sourceComponent.spriteMaskComponent ) ) {
                this._spriteMaskComponent = sourceComponent.spriteMaskComponent.clone() as ISpriteComponent;
                this._isDirty = true;
            }

            if ( Utilities.exists( sourceComponent.clippingObjectComponent ) ) {
                this._clippingObjectComponent = sourceComponent.clippingObjectComponent.clone() as IClippingObjectComponent;
                this._isDirty = true;
            }

            if ( Utilities.exists( sourceComponent.displacementMapComponent ) ) {
                this._displacementMapComponent = sourceComponent.displacementMapComponent.clone() as IDisplacementMapComponent;
                this._isDirty = true;
            }

            if ( Utilities.exists( sourceComponent.filterComponents ) ) {
                this.filterComponents = ArrayUtilities.clone( sourceComponent.filterComponents );
                this._isDirty = true;
            }
        }

        /**
         * Copies values from the source component to this component.
         * @param source The source component to copy from.
         */
        protected copyFrom( source: IGameEntity ): void {
            super.copyFrom( source );

            let sourceComponent = ( source as IComponent );

            // Set the components directly versus cloning them.
            this._spriteMaskComponent = sourceComponent.spriteMaskComponent;
            this._clippingObjectComponent = sourceComponent.clippingObjectComponent;
            this._displacementMapComponent = sourceComponent.displacementMapComponent;
            this._filterComponents = ArrayUtilities.clone( sourceComponent.filterComponents );
            this._isDirty = true;
        }

        /**
         * Called when visibility has been changed.
         */
        protected onVisibilityChanged(): void {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.isVisible = this._isVisible;
            }

            this._isDirty = true;
        }

        /**
         * Destroys and re-creates transform, effectively resetting it. Also re-adds
         * event listeners.
         */
        protected resetTransform(): void {

            // These are additional event listeners which trigger this._isDirty when changed.
            this._displayObject.transform.position.addEventListener( this.onPositionChanged.bind( this ) );
            this._displayObject.transform.rotation.addEventListener( this.onRotationChanged.bind( this ) );
            this._displayObject.transform.scale.addEventListener( this.onScaleChanged.bind( this ) );
            if ( this._displayObject.transform instanceof SkewTransform ) {
                ( this._displayObject.transform as SkewTransform ).skew.addEventListener( this.onSkewChanged.bind( this ) );
            }
            if ( this._displayObject.transform instanceof AlphaTransform ) {
                ( this._displayObject.transform as AlphaTransform ).setEventListener( this.onTransformAlphaChanged.bind( this ) );
            }
        }

        /**
         * Returns a rectangle containing the screen bounds of the object this GameEntity
         * encapsulates if any.
         * @returns Rectangle
         */
        protected getAdapterBounds(): Rectangle {
            let bounds: Rectangle = this._displayObject.getLocalBounds(); // NOTE: was getAdapterBounds()
            return new Rectangle( bounds.position, bounds.size );
        }

        /**
         * Returns a rectangle containing the bounds of the object this GameEntity
         * encapsulates. Override this to call the associated adapter method for 
         * calculating or returning the canvas bounds of the displayable object 
         * if needed. 
         * Default return value is a new empty rectangle.
         * @returns Rectangle
         */
        protected getAdapterLocalBounds(): Rectangle {
            return new Rectangle();
        }

        private updateFilters(): void {
            if ( Utilities.exists( this._displayObject ) ) {
                this._displayObject.setFilters( this._filters );
                this._filtersDirty = false;
            } else {
                zenDiagnostics.warn( "updateFilters called before _displayAdapterObject is set!" );
            }
        }

        private onPositionChanged( code: number, oldValue: any, newValue: any ): void {
            if ( !Utilities.exists( this._displayObject ) ) {
                this._isDirty = true;
            }
        }

        private onRotationChanged( code: number, oldValue: any, newValue: any ): void {
            if ( !Utilities.exists( this._displayObject ) ) {
                this._isDirty = true;
            }
        }

        private onScaleChanged( code: number, oldValue: any, newValue: any ): void {
            if ( !Utilities.exists( this._displayObject ) ) {
                this._isDirty = true;
            }
        }

        private onSkewChanged( code: number, oldValue: any, newValue: any ): void {
            if ( !Utilities.exists( this._displayObject ) ) {
                this._isDirty = true;
            }
        }

        private onTransformAlphaChanged( code: number, oldValue: any, newValue: any ): void {
            if ( !Utilities.exists( this._displayObject ) ) {
                this._isDirty = true;
            }
        }
    }
}
