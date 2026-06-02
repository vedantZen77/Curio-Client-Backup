module Zen {

    /**
     * Represents an simple, lightweight odometer object which rolls values over on change, similar to
     * that of a stock ticker or slot machine progressive jackpot. This object
     * creates everything it needs under the hood, with the exception of a text component to use
     * and a clipping area. These both must be supplied externally.
     */
    export class SimpleOdometerObject extends GameObject {

        /** The message code prefix used for updating the value of this odometer. */
        public static readonly SET_VALUE_MESSAGE_PREFIX: string = "SET_ODOMETER_VALUE:";

        /** The individual cells which represent numbers or punctuation. */
        private _currentCharacterCells: SimpleOdometerCellObject[] = [];

        /**
         * The individual cells which will replace the currentCharacterCells
         * This is only used if the number of cells needs to change
         */
        private _nextCharacterCells: SimpleOdometerCellObject[] = [];

        /** A single text component which is used as a template for all cells. */
        private _textComponent: ITextComponent;

        /** The total calculated width of this object, including all cells and padding. */
        private _totalWidth: number;

        /** The total calculated height of this object, including all cells and padding. */
        private _totalHeight: number;

        /** The client area width. Used to bind the contents of this control horizontally. */
        private _clientAreaWidth: number;

        /** The client area height. Used to bind the contents of this control vertically. */
        private _clientAreaHeight: number;

        /** A strongly-typed copy of the config. */
        private _oConfig: SimpleOdometerObjectConfig;

        /** The internal container which contains all objects. Used to handle alignment. */
        private _alignmentContainer: GameObject;

        /** Causes the first display update to apply immediately. Subsequent updates roll like an odometer. */
        private _firstUpdate: boolean = true;

        /** The current scaling factor applied to a container. */
        private _currentScale: number;

        private _currentUsedWidth: number;
        private _cellWidths: number[];

        private _targetValueString: string;

        /** The most recent value that this odometer has been updated to. */
        private _latestSetValue: number;

        /** Whether or not the updating of this odometer is paused. */
        private _isPaused: boolean = false;

        /**
         * Gets the target value as raw string with leading 0's
         * Used for automation testing.
         */
        public get targetValueString(): string {
            return this._targetValueString;
        }

        /**
         * Creates a new instance of a OdometerObject.
         * @param config The configuration to use for this odometer.
         */
        public constructor( config: SimpleOdometerObjectConfig ) {
            super( config );
            this._oConfig = config;

            this._clientAreaWidth = config.clientAreaWidth;
            this._clientAreaHeight = config.clientAreaHeight;
        }

        /**
         * Gets the client area width for this odometer.
         */
        public get clientAreaWidth(): number {
            return this._clientAreaWidth;
        }

        /**
         * Sets the client area width for this odometer.
         */
        public set clientAreaWidth( value: number ) {
            this._clientAreaWidth = value;
            this.fitWithinClientBounds();
        }

        /**
         * Gets the client area height for this odometer.
         */
        public get clientAreaHeight(): number {
            return this._clientAreaHeight;
        }

        /**
         * Sets the client area height for this odometer.
         */
        public set clientAreaHeight( value: number ) {
            this._clientAreaHeight = value;
            this.fitWithinClientBounds();
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Link text component.
            let text = components[this._oConfig.textComponentName].clone();
            if ( Utilities.exists( text ) ) {
                this._textComponent = text as ITextComponent;
                this.addComponent( this._textComponent );
            } else {
                throw new FailedReferenceError( this, this._oConfig.textComponentName );
            }

            // Create container.
            let containerConfig = new GameObjectConfig();
            containerConfig.name = this.name + "_container";
            this._alignmentContainer = new GameObject( containerConfig );
            this.addChild( this._alignmentContainer );

            super.initialize( components, behaviors );
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            // Subscribe to the message at this point since this is actually ready to handle
            // it at this point.
            if ( Zen.Utilities.exists( this._oConfig.setValueMessageCodeSuffix ) ) {

                // If you specified a message code suffix, then subscribe a message with said suffix.
                this.subscribe( SimpleOdometerObject.SET_VALUE_MESSAGE_PREFIX + this._oConfig.setValueMessageCodeSuffix, this.onSetMessage.bind( this ) );
            } else {

                // Otherwise subscribe message with default name
                this.subscribe( SimpleOdometerObject.SET_VALUE_MESSAGE_PREFIX + this.name, this.onSetMessage.bind( this ) );
            }

            this.subscribeAll( this._oConfig.doPauseMessages, this.doPauseMessage.bind( this ) );
            this.subscribeAll( this._oConfig.doResumeMessages, this.doResumeMessage.bind( this ) );
        }

        /**
         * Sets the numeric value of this object. A formatted amount is not required.
         * @param value The value to be set.
         * @param setImmediately Indicates if the value should be set immediately instead of transitioning. Useful for refreshes.
         */
        public setValue( value: number, setImmediately: boolean = false ): void {

            // Bail if we are paused
            if ( this._isPaused ) {
                return;
            }

            // Preserve the most recent set value.
            this._latestSetValue = value;

            // If we're using a special currency with a digit offset, modify the slot count.
            let currencyCode: string = Zen.CurrencyManager.isoCode;
            let specialCurrencyLength = 0;
            let currencyLength = CurrencyManager.formatCurrency( value, false ).length;

            if ( ( specialCurrencyLength + currencyLength !== this._currentCharacterCells.length ) ) {
                // The new string is larger than the set number of cells, readjust the number of cells and update
                this.rebuildCells( CurrencyManager.formatCurrency( value, false ) );
            } else {
                this.createNewCells( value );
            }

            this.fitWithinClientBounds();
        }

        /**
         * Called when a message containing "SET_ODOMETER_VALUE:" + this.name is recieved.
         * Calls setValue passing the numeric message parcel.
         * @param message The message to process.
         */
        private onSetMessage( message: IMessage ): boolean {
            if ( isNaN( message.parcel ) ) {
                throw new Error( "Set message parcel for odometer must be numeric." );
            }
            this.setValue( Number( message.parcel ), this._firstUpdate );
            this._firstUpdate = false;
            return true;
        }

        /**
         * Handles incoming pause messages.
         * @param message The sent message (unused).
         */
        private doPauseMessage( message: IMessage ): boolean {
            this._isPaused = true;
            return true;
        }

        /**
         * Handles incoming resume messages.
         * @param message The sent message (unused).
         */
        private doResumeMessage( message: IMessage ): boolean {

            // If we weren't paused, don't do anything.
            if ( !this._isPaused ) {
                return false;
            }

            // Unpause and immediately update to the latest requested value.
            this._isPaused = false;
            this.setValue( this._latestSetValue, false );

            return true;
        }

        /**
         * Recalculate the scale and alignment to fall within the client area.
         */
        private fitWithinClientBounds(): void {

            /** The width of the boundary to scale the text to. */
            let boundaryWidth: number = this._clientAreaWidth;

            /** The height of the boundary to scale the text to. */
            let boundaryHeight: number = this._clientAreaHeight;

            // If we're aligning to parent and havent set client area, use the parent as the client area.
            if ( this._oConfig.alignToParentBounds && ( boundaryWidth === undefined || boundaryHeight === undefined ) ) {
                boundaryWidth = this._parent.container.width;
                boundaryHeight = this._parent.container.height;
            }

            // Only calculate this if bounds are defined.
            if ( boundaryWidth === undefined || boundaryHeight === undefined ) {
                return;
            }

            /** The amount by which the width overflows the bounds. */
            const overflowWidth: number = this._totalWidth - boundaryWidth;

            /** The amount by which the height overflows the bounds. */
            const overflowHeight: number = this._totalHeight - boundaryHeight;

            /** The scale to use to fit within the bounds. */
            let scale: number = 1;

            // If either result is positive, it is too big.
            if ( overflowWidth > 0 || overflowHeight > 0 ) {

                /** The proportion of the overflown width to the total text width. */
                const overflowWidthRatio: number = overflowWidth / this._totalWidth;

                /** The proportion of the overflown height to the total text height. */
                const overflowHeightRatio: number = overflowHeight / this._totalHeight;

                // Determine which direction overflows more and scale down by the inverse of that ratio.
                if ( overflowHeightRatio > overflowWidthRatio ) {
                    scale = 1.0 - overflowHeightRatio;
                } else {
                    scale = 1.0 - overflowWidthRatio;
                }
            }

            // Set the scale.
            this._alignmentContainer.transform.scale.setValues( scale, scale, scale );

            this._currentScale = scale;

            // Align horizontal. Only needed if scaled vertically, otherwise horizontal will fit.
            this.alignToBoundary();
        }

        /**
         * Aligns the text based on the defined client area width and height.
         */
        private alignToBoundary(): void {

            /** The width we'll use to define the text size to align. */
            let textWidth: number = this._oConfig.useDynamicAlignment ? this._currentUsedWidth : this._totalWidth;
            textWidth *= this._currentScale;

            /** The total width with text scaling applied. */
            let scaledTotalWidth: number = this._totalWidth * this._currentScale;

            /** The width of the boundary to which we're aligning. */
            let boundaryWidth: number = this._oConfig.alignToParentBounds ? this._parent.container.width : this._clientAreaWidth;

            /** The x position to offset to bring the text into alignment. */
            let xOffset: number = 0;

            switch ( this._oConfig.hAlign ) {
                case HorizontalAlignment.LEFT:
                    xOffset -= ( scaledTotalWidth - textWidth );

                    // Offset by one cell halfwidth to compensate for the characters sitting central in their cells.
                    xOffset += ( this._oConfig.digitCellSize.x * 0.5 );
                    break;
                case HorizontalAlignment.RIGHT:
                    xOffset += ( boundaryWidth - scaledTotalWidth );
                    break;
                case HorizontalAlignment.CENTER:

                    // First offset the text left so that it's centered within the odometer cells.
                    xOffset += ( ( scaledTotalWidth - textWidth ) * -0.5 );

                    // Then offset the text right such that the odometer is centered in bounds.
                    xOffset += ( ( boundaryWidth - scaledTotalWidth ) * 0.5 );

                    // Offset by one cell halfwidth to compensate for the characters sitting central in their cells.
                    xOffset += ( this._oConfig.digitCellSize.x * 0.5 );
                    break;
            }

            this._alignmentContainer.transform.position.x = xOffset;
        }

        private rebuildCells( valueString: string ): void {
            // Update the max value
            const newCells: boolean[] = this.findFormatCells( valueString );

            // Create the individual containers to hold the objects for the characters for each slot.
            let xPos = 0;
            this._cellWidths = [];
            for ( let i = 0; i < newCells.length; i++ ) {
                let isFormatCell = newCells[i];
                let cellSize = this._oConfig.digitCellSize;

                // Calculate cell width.
                // Use the appropriate cell width and paddedWidth base on format cell
                let width: number = isFormatCell ? this._oConfig.punctuationCellSize.x : this._oConfig.digitCellSize.x;
                let paddedWidth: number = width +
                    ( isFormatCell ?
                        this._oConfig.punctuationCellPadding.left + this._oConfig.punctuationCellPadding.right :
                        this._oConfig.digitCellPadding.left + this._oConfig.digitCellPadding.right );

                // Update the xPosition with the width and the left padding
                xPos += width + ( isFormatCell ? this._oConfig.punctuationCellPadding.left : this._oConfig.digitCellPadding.left );

                let cellObjectConfig = new SimpleOdometerCellObjectConfig();
                cellObjectConfig.name = this.name + "_Slot_" + i;
                cellObjectConfig.spinDirection = this._oConfig.spinDirection;
                cellObjectConfig.baseTextComponent = this._textComponent;
                cellObjectConfig.digitChangeDuration = this._oConfig.digitChangeDuration;
                cellObjectConfig.digitChangeEaseType = this._oConfig.digitChangeEaseType;
                cellObjectConfig.cellMargin = this._oConfig.digitCellMargin;
                cellObjectConfig.cellSize.x = width;
                cellObjectConfig.cellSize.y = cellSize.y;
                cellObjectConfig.transform.position.x = xPos;
                cellObjectConfig.transform.position.y = 0;
                cellObjectConfig.isFormattingChar = isFormatCell;

                // Add the right side of the padding for the next symbol
                xPos += ( isFormatCell ? this._oConfig.punctuationCellPadding.right : this._oConfig.digitCellPadding.right );

                // Create the cell object, track it and add it to the alignment object.
                let cellObject = new SimpleOdometerCellObject( cellObjectConfig );
                this._nextCharacterCells.push( cellObject );
                this._cellWidths.push( paddedWidth );
                this._alignmentContainer.addChild( cellObject );

                // Init/load/preupdate here since it's added so late in the game.
                cellObject.initialize( this._componentDictionary, this._behaviorDictionary );
                cellObject.load();
                cellObject.preupdate();

                // Set the format characters.
                cellObject.setCharacter( valueString[i] );

                // Hide the reference text component.
                this._textComponent.isVisible = false;
            }

            // Calculate total width, accounting for the last digit and its padding.
            this._totalWidth = this._currentUsedWidth = xPos + this._oConfig.digitCellSize.x + this._oConfig.digitCellPadding.right;

            // Calculate total height, accounting for the last digit and its padding.
            this._totalHeight = this._oConfig.digitCellSize.y;

            // Recalculate to fit within client bounds if need be.
            this.fitWithinClientBounds();

            // Transition all cells
            for ( let currentCell of this._currentCharacterCells ) {
                currentCell.startTransition( true );
            }
            for ( let nextCell of this._nextCharacterCells ) {
                nextCell.startTransition();
            }
            // Update our cell references and empty out the next cells
            this._currentCharacterCells = this._nextCharacterCells;
            this._nextCharacterCells = [];
        }

        /**
         * Compares the current value and provided value creating new cells for differing values.
         * Automatically triggers the transition of each cell and updates the references in _currentCharacterCells
         * @param value the new value for the component
         */
        private createNewCells( value: number ): void {
            let formattedValue = CurrencyManager.formatCurrency( value, false );

            for ( let i = 0; i < this._currentCharacterCells.length; i++ ) {
                // If the current value doesn't match the new one transition in a new one and remove the old.
                if ( this._currentCharacterCells[i].currentTextCharacter !== formattedValue[i] ) {

                    // If we get calls to update the value in rapid succession, the previous cell might already be transitioning,
                    // and will be in the wrong position when it is used to create the new cell below.  Therefore, (for this rare case),
                    // ensure that any active transition is skipped to the end before using the position below.
                    this._currentCharacterCells[i].skipTransitionIfActive();

                    let yMargin = 0;

                    yMargin = this._oConfig.spinDirection === "UP" ?
                        this._currentCharacterCells[i].cellMargin.top :
                        this._currentCharacterCells[i].cellMargin.bottom;
                    yMargin += this._currentCharacterCells[i].cellSize.y;
                    yMargin *= ( this._oConfig.spinDirection === "UP" ? 1 : -1 );

                    // Create the new cell
                    let cellObjectConfig = new SimpleOdometerCellObjectConfig();
                    cellObjectConfig.name = this._currentCharacterCells[i].name + "_Transitioning";
                    cellObjectConfig.spinDirection = this._oConfig.spinDirection;
                    cellObjectConfig.baseTextComponent = this._textComponent;
                    cellObjectConfig.digitChangeDuration = this._oConfig.digitChangeDuration;
                    cellObjectConfig.digitChangeEaseType = this._oConfig.digitChangeEaseType;
                    cellObjectConfig.cellMargin = this._oConfig.digitCellMargin;
                    cellObjectConfig.isFormattingChar = this._currentCharacterCells[i].isFormattingCharacter;
                    cellObjectConfig.cellSize = this._currentCharacterCells[i].cellSize;
                    cellObjectConfig.transform.position.x = this._currentCharacterCells[i].transform.position.x;
                    cellObjectConfig.transform.position.y = this._currentCharacterCells[i].transform.position.y + yMargin;
                    let cellObject = new SimpleOdometerCellObject( cellObjectConfig );

                    // Initialize the cell
                    this._alignmentContainer.addChild( cellObject );
                    cellObject.initialize( this._componentDictionary, this._behaviorDictionary );
                    cellObject.load();
                    cellObject.preupdate();

                    // Set the character
                    cellObject.setCharacter( formattedValue[i], true );

                    this.fitWithinClientBounds();

                    // Remove the current cell and destroy it.
                    this._currentCharacterCells[i].startTransition( true );
                    // Transition in the new cell at the same time
                    cellObject.startTransition();

                    // Update the ref
                    this._currentCharacterCells[i] = cellObject;
                    this._currentCharacterCells[i].name = this.name + "_Slot_" + i;
                }
            }
        }

        /**
         * Updates the max value, maxFormattedCurrencyString, and minFormattedCurrencyString
         * @param cellCount The number of character that the new value will be, this is preformat
         * @returns array of booleans indicating which are format characters
         */
        private findFormatCells( value: string ): boolean[] {

            // Represents our character indices and if they are format characters
            let formatChars: boolean[] = [];

            // Pick out which indices are proper digits and which ones are formatting punctuation.
            for ( let val of value ) {
                if ( isNaN( Number( val ) ) || val === " " ) {
                    formatChars.push( true );
                } else {
                    formatChars.push( false );
                }
            }
            return formatChars;
        }
    }
}