module Zen {

    /**
     * Specialized configuration for a OdometerObject.
     */
    export class SimpleOdometerObjectConfig extends GameObjectConfig {

        /**
         * Specifies the dimensions of each individual numeric cell in the odometer. 
         * Must be nonzero on both axes. Optional. Pulls from the font directly if not supplied.
         */
        public digitCellSize: Vector2;

        /**
         * Specifies the dimensions of each individual format cell (such as "," or ".") in the odometer. 
         * Must be nonzero on both axes. Optional. Pulls from the font directly if not supplied.
         */
        public punctuationCellSize: Vector2;

        /**
         * Specifies the name of the text component to use with this object. Required.
         */
        public textComponentName: string;

        /**
         * The name of the ease to be used when transitioning. Optional. Defaults to "linear".
         */
        public digitChangeEaseType: string = "linear";

        /**
         * The amount of time in seconds to transition from one digit to the next. Default: 0.2.
         */
        public digitChangeDuration: number = 0.2;

        /**
         * The number of pixels wide to confine this odometer to.
         */
        public clientAreaWidth: number;

        /**
         * The number of pixels high to confine this odometer to.
         */
        public clientAreaHeight: number;

        /**
         * The alignment of this odometer within the boundary area. Default: HorizontalAlignment.LEFT;
         */
        public hAlign?: HorizontalAlignment = HorizontalAlignment.LEFT;

        /**
         * Whether to align to the boundaries defined by the size of the parent entity.
         * DEFAULT: false
         */
        public alignToParentBounds: boolean = false;

        /**
         * Whether to align the text dynamically based on the characters shown, or fixed based on the max text width.
         * True maxes it operate like normal string alignment. False makes it act like the digits are on physical wheels at a fixed position.
         * DEFAULT: false
         */
        public useDynamicAlignment: boolean = false;

        /**
         * Messages which cause this odometer to pause updates.
         */
        public doPauseMessages: string[];

        /**
         * Messages which cause this odometer to resume updates.
         */
        public doResumeMessages: string[];

        /**
         * The spin direction of this odometer.
         */
        public spinDirection?: "UP" | "DOWN" = "UP";

        /**
         * Specifies the odometer message code suffix.
         */
        public setValueMessageCodeSuffix?: string;

        /**
         * The padding amount for each format cell (such as "," or ".").
         */
        public punctuationCellPadding?: Padding = new Padding();

        /**
         * The padding amount for each numeric cell.
         */
        public digitCellPadding?: Padding = new Padding();

        /**
         * Margin provides additional space around the center number allowing for numbers to rotate without increasing it's overall size.
         */
        public digitCellMargin?: Padding = new Padding();

        /**
         * Populates this game object configuration from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration from which this configuration will be built.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Spin direction.
            if ( Utilities.exists( jsonConfiguration.spinDirection ) ) {
                this.spinDirection = jsonConfiguration.spinDirection;
            } else {
                throw new MissingConfigFieldError( this, this.name, "spinDirection" );
            }

            // Cell size.
            if ( Utilities.exists( jsonConfiguration.digitCellSize ) ) {
                this.digitCellSize = Vector2.zero;
                this.digitCellSize.populateFromJson( jsonConfiguration.digitCellSize );

                // Verify that the value is valid (nonzero on both axes).
                if ( this.digitCellSize.x === 0 && this.digitCellSize.y === 0 ) {

                    throw new Error( "OdometerObjectConfig's digitCellSize property must be nonzero on both axes." );
                }
            }

            // Cell padding.
            if ( Utilities.exists( jsonConfiguration.digitCellPadding ) ) {
                this.digitCellPadding = new Padding();
                this.digitCellPadding.populateFromJson( jsonConfiguration.digitCellPadding );
            }

            // Format glyph cell size.
            if ( Utilities.exists( jsonConfiguration.punctuationCellSize ) ) {
                this.punctuationCellSize = Vector2.zero;
                this.punctuationCellSize.populateFromJson( jsonConfiguration.punctuationCellSize );

                // Verify that the value is valid (nonzero on both axes).
                if ( this.punctuationCellSize.x === 0 && this.punctuationCellSize.y === 0 ) {

                    throw new Error( "OdometerObjectConfig's punctuationCellSize property must be nonzero on both axes." );
                }
            }

            // Format glyph cell padding.
            if ( Utilities.exists( jsonConfiguration.punctuationCellPadding ) ) {
                this.punctuationCellPadding = new Padding();
                this.punctuationCellPadding.populateFromJson( jsonConfiguration.punctuationCellPadding );
            }

            // Text component name.
            if ( Utilities.exists( jsonConfiguration.textComponentName ) ) {

                this.textComponentName = String( jsonConfiguration.textComponentName );

                // Verify that the value is valid (nonzero).
                if ( this.textComponentName === "" ) {
                    throw new Error( "OdometerObjectConfig's textComponentName property must not be empty." );
                }
            } else {
                throw new MissingConfigFieldError( this, this.name, "textComponentName" );
            }

            // Digit transition type
            if ( Utilities.exists( jsonConfiguration.digitChangeEaseType ) ) {
                this.digitChangeEaseType = String( jsonConfiguration.digitChangeEaseType );
            }

            // Digit transition duration
            if ( Utilities.exists( jsonConfiguration.digitChangeDuration ) ) {
                this.digitChangeDuration = Number( jsonConfiguration.digitChangeDuration );
            }

            // Client area. Only take if both exist.
            if ( Utilities.exists( jsonConfiguration.clientAreaWidth ) && Utilities.exists( jsonConfiguration.clientAreaHeight ) ) {
                this.clientAreaWidth = Number( jsonConfiguration.clientAreaWidth );
                this.clientAreaHeight = Number( jsonConfiguration.clientAreaHeight );
            }

            // Alignment
            if ( Utilities.exists( jsonConfiguration.hAlign ) ) {
                let hAlign: string = String( jsonConfiguration.hAlign );
                hAlign = hAlign.toLowerCase();
                switch ( hAlign ) {
                    case HorizontalAlignment.RIGHT:
                    case HorizontalAlignment.CENTER:
                        this.hAlign = hAlign;
                        break;
                    case HorizontalAlignment.LEFT:
                    default:
                        this.hAlign = HorizontalAlignment.LEFT;
                        break;
                }
            }

            if ( jsonConfiguration.alignToParentBounds !== undefined ) {
                this.alignToParentBounds = jsonConfiguration.alignToParentBounds;
            }

            if ( jsonConfiguration.useDynamicAlignment !== undefined ) {
                this.useDynamicAlignment = jsonConfiguration.useDynamicAlignment;
            }

            // Cell margin.
            if ( Utilities.exists( jsonConfiguration.digitCellMargin ) ) {
                this.digitCellMargin.populateFromJson( jsonConfiguration.digitCellMargin );
            }

            // Control messages.
            this.retrieveOptionalField( jsonConfiguration, "doPauseMessages" );
            this.retrieveOptionalField( jsonConfiguration, "doResumeMessages" );
            this.retrieveOptionalField( jsonConfiguration, "setValueMessageCodeSuffix" );
        }
    }

    // Auto-register a factory for this type.
    GameObjectManager.registerFactory( new GameObjectFactory( SimpleOdometerObjectConfig, SimpleOdometerObject, "simpleOdometer" ) );
}