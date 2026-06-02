module Zen {

    /**
     * The configuration of a odometer cell. For internal use only. Should not be created outside
     * of an odometer.
     */
    export class SimpleOdometerCellObjectConfig extends GameObjectConfig {

        /**
         * The spin direction of this odometer. Must be nonzero on exactly one axis. Required.
         */
        public spinDirection: "UP" | "DOWN";

        /**
         * Specifies the dimensions of each individual cell in the odometer. 
         * Must be nonzero on both axes. Required.
         */
        public cellSize: Vector2 = Vector2.zero;

        /**
         * Indicates if this cell is a formatting character. Default:false.
         */
        public isFormattingChar: boolean = false;

        /**
         * A text component instance provided by the odometer, to be cloned for 
         * use in the cell objects.
         */
        public baseTextComponent: ITextComponent;

        /**
         * The name of the ease to be used when transitioning. Optional. Defaults to "linear".
         */
        public digitChangeEaseType: string = "linear";

        /**
         * The amount of time in seconds to transition from one digit to the next. Default: 0.2.
         */
        public digitChangeDuration: number = 0.2;

        /**
         * The amount of space applied between each cell including tweening cells.
         */
        public cellMargin: Padding;
    }
}