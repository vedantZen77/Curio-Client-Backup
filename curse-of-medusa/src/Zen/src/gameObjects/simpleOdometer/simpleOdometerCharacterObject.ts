module Zen {

    /**
     * Represents an individual odometer character object which is used by the odometer.
     */
    export class SimpleOdometerCharacterObject extends GameObject {

        private _textComponent: ITextComponent;

        private _cellSize: Vector2;
        private _spinDirection: "UP" | "DOWN";

        private _cellMargin: Padding;

        /**
         * Creates a new OdometerCharacterObject. Should only ever be called from a OdometerSlotObject.
         * @param config The configuration for this object.
         * @param cellSize The size of the cell containing this object. Used for reset position calculation.
         */
        public constructor( config: GameObjectConfig, cellSize: Vector2, spinDirection: "UP" | "DOWN", textComponent: ITextComponent, cellMargin?: Padding ) {
            super( config );
            this._cellSize = cellSize;
            this._spinDirection = spinDirection;
            this._textComponent = textComponent.clone() as ITextComponent;
            this._textComponent.text = "";
            this._textComponent.hAlign = HorizontalAlignment.CENTER;
            this._cellMargin = cellMargin;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Automatically create the components needed for this.
            this.addComponent( this._textComponent );

            super.initialize( components, behaviors );
        }

        /**
         * Sets the text component of this object to the value provided.
         * @param text The text to be set.
         */
        public setText( text: string ): void {
            if ( text !== this._textComponent.text ) {
                this._textComponent.text = text;
            }
        }

        /**
         * Resets this object's position to be ready for the next scroll in.
         */
        public resetPosition(): void {
            let yPosition = this._cellSize.y + this._cellMargin.top + this._cellMargin.bottom;
            yPosition *= ( this._spinDirection === 'UP' ? 1 : -1 );

            this.transform.position.x = 0;
            this.transform.position.y = yPosition;
        }
    }
}