module Zen {

    /**
     * Represents the configuration for a graphics component.
     */
    export class GraphicsComponentConfig extends BaseComponentConfig {

        /**
         * Indicates the shape type
         */
        public shapeType: string;

        /**
         * The shape.
         */
        public shape: IShape;

        /**
         * The color of this shape.
         */
        public color: any;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            if ( jsonConfiguration.shapeType === undefined ) {
                throw new Error( "GraphicsComponentConfig requires a shapeType." );
            } else {

                if ( jsonConfiguration.color !== undefined ) {
                    let color = jsonConfiguration.color;
                    if ( typeof jsonConfiguration.color === "string" && jsonConfiguration.color !== "random" ) {
                        color = color.replace( "#", "" );
                        color = color.replace( "0x", "" );
                        color = "0x" + color;
                    }
                    this.color = color;
                }

                // TODO: This should probably be relocated to factories for each shape.
                this.shapeType = jsonConfiguration.shapeType as string;
                let x: number = 0;
                let y: number = 0;
                let z: number = 0;
                let width: number = 0;
                let height: number = 0;
                let radius: number = 0;
                let points: Zen.Vector3[] = [];

                if ( jsonConfiguration.x !== undefined ) {
                    x = jsonConfiguration.x;
                }

                if ( jsonConfiguration.y !== undefined ) {
                    y = jsonConfiguration.y;
                }

                if ( jsonConfiguration.z !== undefined ) {
                    z = jsonConfiguration.z;
                }

                switch ( this.shapeType.toLowerCase() ) {
                    case "rectangle":
                        if ( jsonConfiguration.width !== undefined ) {
                            width = jsonConfiguration.width as number;
                        }
                        if ( jsonConfiguration.height !== undefined ) {
                            height = jsonConfiguration.height as number;
                        }
                        this.shape = new Rectangle( new Zen.Vector3( x, y, z ), new Zen.Vector3( width, height, 0 ) );
                        break;
                    case "roundedrectangle":
                        if ( jsonConfiguration.width !== undefined ) {
                            width = jsonConfiguration.width as number;
                        }
                        if ( jsonConfiguration.height !== undefined ) {
                            height = jsonConfiguration.height as number;
                        }
                        if ( jsonConfiguration.radius !== undefined ) {
                            radius = jsonConfiguration.radius as number;
                        }
                        this.shape = new RoundedRectangle( new Zen.Vector3( x, y, z ), new Zen.Vector3( width, height, 0 ), radius );
                        break;
                    case "circle":
                        if ( jsonConfiguration.radius !== undefined ) {
                            radius = jsonConfiguration.radius as number;
                        }
                        this.shape = new Circle( new Zen.Vector3( x, y, z ), radius );
                        break;
                    case "ellipse":
                        if ( jsonConfiguration.width !== undefined ) {
                            width = jsonConfiguration.width as number;
                        }
                        if ( jsonConfiguration.height !== undefined ) {
                            height = jsonConfiguration.height as number;
                        }
                        this.shape = new Ellipse( new Zen.Vector3( x, y, z ), new Zen.Vector3( width, height, 0 ) );
                        break;
                    case "polygon":
                        if ( jsonConfiguration.points !== undefined ) {
                            for ( let p of Object.keys( jsonConfiguration.points ) ) {
                                let point = jsonConfiguration.points[p];
                                let px: number = 0;
                                let py: number = 0;
                                let pz: number = 0;

                                if ( point.x !== undefined ) {
                                    px = point.x;
                                }

                                if ( point.y !== undefined ) {
                                    py = point.y;
                                }

                                if ( point.z !== undefined ) {
                                    pz = point.z;
                                }

                                points.push( new Zen.Vector3( px, py, pz ) );
                            }
                        }
                        this.shape = new Polygon( new Zen.Vector3( x, y, z ), points );
                        break;
                    default:
                        throw new Error( "Invalid shapeType passed: '" + this.shapeType + "'" );
                }

                if ( this.shape !== undefined ) {
                    this.shape.position = new Zen.Vector3( x, y, z );
                }
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( GraphicsComponentConfig, GraphicsComponent, "graphics" ) );
}