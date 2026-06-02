/// <reference path="IDisplayObject.ts" />
module Zen {

    /**
     * Graphics drawing interface.
     */
    export interface IGraphicsObject extends IDisplayObject, IAdapterObject {

        /**
         * The alpha value (opacity) of the fill area.
         */
        fillAlpha: number;

        /**
         * Width in logical pixels of line aspect of the graphic.
         */
        lineWidth: number;

        /**
         * Color of the line.
         */
        lineColor: number;

        /**
         * Tint to be applied to the graphic in the form of a color (number).
         */
        tint: number;

        /**
         * Blendmode code to be applied to the rendering of this graphic.
         */
        blendMode: number;

        /**
         * The style of the line component of the graphic.
         * @param lineWidth number (optional) (in pixels)
         * @param color number (optional) the numerical color of the line
         * @param alpha number (optional) the alpha value of the line (0.0..1.0)
         */
        lineStyle( lineWidth?: number, color?: number, alpha?: number ): void;

        /**
         * The local position the virtual drawing cursor should be placed.
         * @param x number local x coord
         * @param y number local y coord
         */
        moveTo( x: number, y: number ): void;

        /**
         * The local position the cursor should be placed drawing a line
         * of the current linestyle settings from where it was to the 
         * coordinates passed in x and y.
         * @param x number local x coord
         * @param y number local y coord
         */
        lineTo( x: number, y: number ): void;

        /**
         * Begin fill begins the fill of the graphics.
         * @param color numerical color of the fill
         * @param alpha opacity from 0 to 1 of the fill.
         */
        beginFill( color: number, alpha?: number ): void;

        /**
         * Finalizes the filling.
         */
        endFill(): void;

        /**
         * Causes a circle to be rendered to the graphic.
         * @param x number x coordinate of the position of the graphic
         * @param y number y coordinate of the position of the graphic
         * @param radius number the number of pixels representing the radius of the circle
         */
        drawCircle( x: number, y: number, radius: number ): void;

        /**
         * Causes an ellipse to be rendered to the graphic. Described by a rectanlge
         * that represents the bounds of the ellipse
         * @param x number x coordinate of the position of the graphic
         * @param y number y coordinate of the position of the graphic
         * @param width number width of the ellipse along x axis
         * @param height number the height of the ellipse along the y axis
         */
        drawEllipse( x: number, y: number, width: number, height: number ): void;

        /**
         * Causes a rectangle to be rendered to the graphic.
         * @param x number x coordinate of the position of the graphic
         * @param y number y coordinate of the position of the graphic
         * @param width number width of the rectangle along x axis
         * @param height number the height of the rectangle along the y axis
         */
        drawRect( x: number, y: number, width: number, height: number ): void;

        /**
         * Causes a rectangle to be rendered to the graphic with rounded corners.
         * @param x number x coordinate of the position of the graphic
         * @param y number y coordinate of the position of the graphic
         * @param width number width of the rectangle along x axis
         * @param height number the height of the rectangle along the y axis
         * @param radius number pixel radius for the rounded corners
         */
        drawRoundedRect( x: number, y: number, width: number, height: number, radius: number ): void;

        /**
         * Draws a closed polygon represented by an array of 
         * coordinates in [x1,y1,x2,y2..xn,yn] form.
         * @param points array of numbers
         */
        drawPolygon( points: number[] ): void;

        /**
         * Sets up the graphic with an empty area for drawing upon. If
         * it has been previously drawn or filled, these will be erased.
         */
        clear(): void;
    }
}
