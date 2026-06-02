module Zen {

    /**
     * Represents an individual odometer cell, which acts as a container for
     * characters in that cell.
     */
    export class SimpleOdometerCellObject extends GameObject {

        // The character for this specific cell
        private _characterObject: SimpleOdometerCharacterObject;

        private _baseTextComponent: ITextComponent;
        private _cellSize: Vector2;
        private _spinDirection: "UP" | "DOWN";
        private _digitChangeEaseType: string;
        private _digitChangeDuration: number;

        private _cellMargin: Padding;

        // Indicates if this slot is currently animating to the next character.
        private _isTransitioning: boolean;

        private _currentCharacter: string = "!";

        private _tween: Zen.Tween;
        private _isDestroyed: boolean = false;

        private _isFormattingChar: boolean = false;

        /**
         * Creates a new OdometerSlotObject.
         * @param config The configuration for this object.
         */
        public constructor( config: SimpleOdometerCellObjectConfig ) {
            super( config );
            this._isFormattingChar = config.isFormattingChar;
            this._baseTextComponent = config.baseTextComponent;
            this._cellSize = config.cellSize;
            this._spinDirection = config.spinDirection;
            this._digitChangeDuration = config.digitChangeDuration;
            this._digitChangeEaseType = config.digitChangeEaseType;
            this._cellMargin = config.cellMargin;
        }

        /**
         * Performs destruction routines on this object.
         */
        public destroy(): void {
            this._isDestroyed = true;
            this._baseTextComponent = undefined;

            this._cellMargin = undefined;
            this._cellSize = undefined;

            if ( Zen.Utilities.exists( this._characterObject ) ) {
                this._characterObject.destroy();
                this._characterObject = undefined;
            }

            super.destroy();

            // Kill tweens if they still exist.
            if ( Zen.Utilities.exists( this._tween ) ) {
                Zen.TweenManager.removeTween( this._tween );
                this._tween = undefined;
            }
        }

        /**
         * Returns the current text value of the primary text component for this cell
         */
        public get currentTextCharacter(): string {
            return this._currentCharacter;
        }

        /**
         * Gets the current cell margin
         */
        public get cellMargin(): Padding {
            return this._cellMargin;
        }

        /**
         * Gets the cell transition state
         */
        public get isTransitioning(): boolean {
            return this._isTransitioning;
        }

        /**
         * Gets the current cell size
         */
        public get cellSize(): Vector2 {
            return this._cellSize;
        }

        /**
         * Indicates if this cell contains a formatting character.
         */
        public get isFormattingCharacter(): boolean {
            return this._isFormattingChar;
        }

        /**
         * Updates the formattingCharacterFlag
         */
        public set isFormattingCharacter( val: boolean ) {
            this._isFormattingChar = val;
        }

        /**
         * Sets the character to transition to on this slot. Should only ever be 1 character.
         * @param character The character to be set on this slot. Should only ever be 1 character.
         * @param setImmediately Indicates if the value should be set immediately instead of transitioning. Useful for refreshes.
         */
        public setCharacter( character: string, setImmediately: boolean = false ): void {
            if ( character.length !== 1 ) {
                throw new Error( "OdometerSlotObject::setCharacter cannot accept more than one character." );
            }

            this._characterObject.setText( character );
            this._currentCharacter = character;
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            // Set the current character object
            let characterConfig = new GameObjectConfig();
            characterConfig.name = this.name + '_Cell';
            this._characterObject = new SimpleOdometerCharacterObject( characterConfig, this._cellSize, this._spinDirection,
                this._baseTextComponent, this._cellMargin );
            this.addChild( this._characterObject );
            this._characterObject.initialize( this._componentDictionary, this._behaviorDictionary );
            this._characterObject.load();
            this._characterObject.resetPosition();
            super.preupdate();
        }

        /**
         * // Start animating the two objects upward/downward.
         * @param targetCharacter
         */
        public startTransition( beDestroyed?: boolean ): void {
            this._isTransitioning = true;

            let xPosition = this.transform.position.x;
            let yPosition = this.transform.position.y;

            let yOffset = this.cellSize.y;
            yOffset += ( this._spinDirection === "UP" ? this.cellMargin.top : this.cellMargin.bottom );
            yPosition += yOffset * ( this._spinDirection === "UP" ? -1 : 1 );


            this._tween = Tween.to(
                this,
                this._digitChangeDuration,
                {
                    "transform.position.x": xPosition,
                    "transform.position.y": yPosition
                },
                {
                    ease: Zen.Interpolate.InterpolateMap[this._digitChangeEaseType]
                }
            ).onComplete( this.onTransitionCompleted.bind( this, beDestroyed ) );
        }

        /**
         * Immediately seeks to the end of the transition tween if the transition is active
         */
        public skipTransitionIfActive() {
            if ( this._isTransitioning ) {
                this._tween?.seek( 1 );
            }
        }

        /**
         * Invoked when a transition completes. Performs some reset logic and
         * kicks off any queued up changes.
         */
        private onTransitionCompleted( beDestroyed?: boolean ): void {

            // Safeguard in case a tween completed on a destroyed object.
            if ( this._isDestroyed ) {
                return;
            }
            if ( beDestroyed ) {
                this.destroy();
                return;
            } else {
                this._isTransitioning = false;
                this._tween = undefined;
            }
        }
    }
}