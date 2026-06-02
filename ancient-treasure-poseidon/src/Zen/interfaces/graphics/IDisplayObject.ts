/// <reference path="../../src/math/vector2.ts" />
/// <reference path="IClippingArea.ts" />
/// <reference path="ISprite.ts" />
module Zen {

    /**
     * Screen drawable object interface.
     */
    export interface IDisplayObject extends IAdapterObject {

        /**
         * The name of this object.
         */
        name: string;

        /**
         * Screen visibility of this object. True means the object will be rendered to screen and 
         * therefore is "visible". Note objects can be technically visible and transparent at the
         * same time.
         */
        isVisible: boolean;

        /**
         * The normalized measure of opacity for this object. 0 means 100% transparent.
         * 1.0 means 100% opaque.
         */
        alpha: number;

        /**
         * The blendmode code to use when rendering this to screen.
         */
        blendMode: number;

        /**
         * The pivot point of the object. The pivot point is a pixel-based offset that should be
         * used as a rotational origin. Unexpected results may come from setting pivot and anchor
         * to values other than 0, 0, 0 at the same time.
         */
        pivot: Vector3;

        /**
         * The transform used by this object for local placement within another object.
         * It contains position, scale and rotation data for the object.
         */
        transform: Transform;

        /**
         * The width of the rendered object in local logical pixels.
         */
        width: number;

        /**
         * The height of the object in local logical pixels.
         */
        height: number;

        /**
         * The anchor point is expressed in an objects u,v normalized texture space.
         * ( 0.0 .. 1,0 ) represents the span of the object in texture space. The positioning of
         * the object origin is relative to the anchor. To center an objects origin along the x 
         * and y axis you would set its anchor to x: 0.5, y: 0.5 (halfway on both axes)
         */
        anchor: Vector3;

        /**
         * An IHitArea used to describe the interactive area of this object.
         */
        hitArea: IHitArea;

        /**
         * If true, the object may be interacted with by mouse, touch or pointer devices.
         */
        interactive: boolean;

        /**
         * If true, when the object is destroyed, textures used for rendering the object
         * will be automatically destroyed as well.
         */
        autoDestroyTextures: boolean;

        /**
         * The renderer used with this object.
         */
        renderer: IRenderer;

        /**
         * Copies common properties from the given display object to this display object.
         * @param other The display object to copy from.
         */
        copyFrom( other: IDisplayObject ): void;

        /**
         * Returns the filter area.
         */
        getFilterArea(): IShape;

        /**
         * Sets the area where the display object is filtered.
         * @param value The rectangular space for the filter.
         */
        setFilterArea( value: Rectangle );

        /**
         * Gets the list of existing filters (read only).
         */
        getFilters(): Zen.IFilter[];

        /**
         * Sets or resets the list of active filters.
         * @param value The array of elements to be passed into the new list.
         */
        setFilters( value: Zen.IFilter[] ): void;

        /**
         * Returns a Rectangle describing the local bounds of the rendered object.
         */
        getLocalBounds(): Rectangle;

        /**
         * Updates the values of the transform of the object ensuring the underlying 
         * adapter object is updated with the current transform values.
         */
        updateTransform(): void;

        /**
         * Resets this objects's transform to default values.
         * @param createNew Indicates if a new transform should be created as part of this reset.
         */
        resetTransform( createNew?: boolean ): void;

        /**
         * Returns the transform of the object relative to world coordinates rather than local coords.
         */
        getWorldTransform(): Transform;

        /**
         * Returns the transform of the object relative to the browser window pixels.
         */
        getBrowserTransform(): Transform;

        /**
         * Sets the clipping object for this object using the IClippingObject provided.
         * @param value The IClippingObject to be used.
         */
        setClippingObject( value: IClippingObject ): void;

        /**
         * Returns the IClippingObject (if any) used for clipping this object.
         */
        getClippingObject(): IClippingObject;

        /**
         * Returns the sprite mask for the display object. Note that this may not
         * be supported by all renderers.
         */
        getSpriteMask(): ISprite;

        /**
         * Sets the sprite mask for the display object. Note that this may not
         * be supported by all renderers.
         * @param value The sprite mask to be used.
         */
        setSpriteMask( value: ISprite ): void;

        /**
         * Binds the events to the display object.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        bindInteractionEvent( name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds the events to the display object.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        unbindInteractionEvent( name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds all interaction events from this object.
         */
        unbindAllInteractionEvents(): void;

        /**
         * Binds any deferred interaction events.
         */
        bindInteractionEvents(): void;
    }
}