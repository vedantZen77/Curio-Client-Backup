/// <reference path="clippingObjectComponent.ts" />

module Zen {

    /**
     * Represents configuration for a clipping area component.
     */
    export class ClippingObjectComponentConfig extends BaseComponentConfig {

        /**
         * The mask to be used with this clipping area.
         */
        public mask: IShape;

        /**
         * Populates this configration from the provided JSON object.
         * @param jsonConfiguration The JSON object to be used when populating this configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            // TODO: Move this to a shape factory.
            if ( jsonConfiguration.mask !== undefined ) {
                switch ( ( jsonConfiguration.mask.shapeType as string ).toUpperCase() ) {
                    case "RECTANGLE":
                        this.mask = new RectangleHitArea();
                        break;
                    case "CIRCLE":
                        this.mask = new CircleHitArea();
                        break;
                    case "ELLIPSE":
                        this.mask = new EllipseHitArea();
                        break;
                    case "ROUNDED_RECTANGLE":
                        this.mask = new RoundedRectangleHitArea();
                        break;
                    case "SPRITE":
                        this.mask = new SpriteMask();
                        break;
                    case "POLYGON":
                        this.mask = new PolygonHitArea();
                        break;
                    default:
                        throw new Error( "Invalid jsonConfiguration.mask.shapeType passed: '" + jsonConfiguration.mask.shapeType + "'" );
                }

                if ( this.mask !== undefined ) {
                    this.mask.configureFromJson( jsonConfiguration.mask );
                } else {
                    throw new Error( "Cannot create a clipping object without a mask." );
                }
            } else {
                throw new Error( "ClippingObjectComponentConfig requires the 'mask' property to be defined." );
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( ClippingObjectComponentConfig, ClippingObjectComponent, "clippingArea" ) );
    Zen.ComponentManager.registerFactory( new ComponentFactory( ClippingObjectComponentConfig, ClippingObjectComponent, "clippingObject" ) );
}