module Zen.Console {

    /**
     * A draggable spin button
     */
    export class DraggableSpinButton extends UIDraggableControl {

        /**
         * The message code to listen for when target positions have changed. 
         */
        public static readonly TARGET_POSITION_CHANGED = "DraggableSpinButton:TargetPositionChanged";

        /**
         * The message code to post for when Draggable spin button position has changed. 
         */
        public static readonly SPIN_BUTTON_POSITION_CHANGED = "DraggableSpinButton:SpinButtonPositionChanged:";

        private _forceDragOnVisible = false;
        private _targetPositions: DraggableSpinPosition[] = [];
        private _distanceThreshold: number;
        private _targetIndex: number = -1;
        private _moveToTarget: boolean = true;
        private _targetIndexDataKey: string;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DraggableSpinButtonConfig ) {
            super( config );

            this._targetPositions = config.targetPositions;
            this._distanceThreshold = config.distanceThreshold;
            this._targetIndexDataKey = config.targetIndexDataKey;

            // Retrieve target index from data manager
            this._targetIndex = Zen.DataManager.getValue<number>( this._targetIndexDataKey );

            this._forceDragOnVisible = config.forceDragOnVisible;
            this.subscribe( DraggableSpinButton.TARGET_POSITION_CHANGED, this.onTargetPositionChanged.bind( this ) );

            this._viewPort.addEventListener( "pointerup", this.onPointerUp.bind( this ), true );
            this._viewPort.addEventListener( "mouseup", this.onPointerUp.bind( this ), true );
            this._viewPort.addEventListener( "touchend", this.onPointerUp.bind( this ), true );
        }

        /**
         * Performs destruction routines on this control.
         */
        public destroy(): void {
            this._viewPort.removeEventListener( "pointerup", this.onPointerUp, true );
            this._viewPort.removeEventListener( "mouseup", this.onPointerUp, true );
            this._viewPort.removeEventListener( "touchend", this.onPointerUp, true );

            super.destroy();
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DraggableSpinButton {
            let clone = new DraggableSpinButton( this._config as DraggableSpinButtonConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Called every frame, updating this game object and all its components. Recursively updates
         * child objects as well.
         * @param dt The delta time since the last frame in milliseconds.
         */
        public update( dt: number ): void {
            super.update( dt );

            while ( !this._targetPositions[this._targetIndex].isActive ) {
                this._targetIndex = ( this._targetIndex + 1 ) % this._targetPositions.length;
                this._moveToTarget = true;
            }

            // Need to make sure the parent has a valid size before moving to the target position
            if ( this._moveToTarget && !this.uiParent.size.equals( Vector2.zero ) ) {
                let parentSize: Vector2 = this.uiParent.size;

                let newPos: Vector2 = Vector2.zero;
                newPos.x = this._targetPositions[this._targetIndex].x * parentSize.x;
                newPos.y = this._targetPositions[this._targetIndex].y * parentSize.y;

                if ( !newPos.equals( this.transform.position.toVector2() ) ) {
                    this.transform.position.x = newPos.x;
                    this.transform.position.y = newPos.y;

                    // Save new index in the data manager
                    Zen.DataManager.setValue<number>( this._targetIndexDataKey, this._targetIndex );

                    // Update the real spin button position
                    Zen.Message.postPriority( DraggableSpinButton.SPIN_BUTTON_POSITION_CHANGED + this.name, { index: this._targetIndex, position: newPos } );
                }

                this._moveToTarget = false;
            }
        }

        /**
         * Sets if this entity is visible.
         * @param value A value indicating if this entity should be visible.
         */
        public set isVisible( value: boolean ) {

            if ( value !== this._isVisible ) {
                this._isVisible = value;
                this.onVisibilityChanged();
            }

            if ( this._forceDragOnVisible && value ) {
                this._isDown = true;
            }
        }

        /**
         * Set the target index
         */
        public set targetIndex( index: number ) {
            this._moveToTarget = true;
            this._targetIndex = index;
        }

        /**
         * Returns the target index
         */
        public get targetIndex(): number {
            return this._targetIndex;
        }

        /**
         * Interaction event: pointerupoutside
         * @param event The mouse event.
         */
        public processUpOutside( event: Event ): void {

            // Prevent accidental drops of dragged item by always firing as though in bounds
            super.processUp( Zen.InputSource.MOUSE_TOUCH, event );
            this.onAnyUp();
        }

        /**
         * Interaction event processing: mouseup, touchend
         * @param event The mouse event.
         */
        public processUp( source: string, event?: Event ): void {
            super.processUp( source, event );
            this.onAnyUp();
        }

        /**
         * Listens for target position changes
         */
        protected onTargetPositionChanged(): boolean {
            this._moveToTarget = true;
            return true;
        }

        /**
         * Any on up message 
         */
        private onAnyUp(): void {

            let prevDistance: number = 0;

            let parentSize: Vector2 = this.uiParent.size;

            let isFirst: boolean = true;
            for ( let i = 0; i < this._targetPositions.length; ++i ) {
                if ( !this._targetPositions[i].isActive ) {
                    continue;
                }

                let diff = Vector2.zero;

                diff.x = this.transform.position.x - this._targetPositions[i].x * parentSize.x;
                diff.y = this.transform.position.y - this._targetPositions[i].y * parentSize.y;
                let newDistance = diff.length();

                if ( isFirst ) {
                    prevDistance = newDistance;
                    isFirst = false;
                }

                if ( newDistance <= this._distanceThreshold && newDistance <= prevDistance ) {
                    prevDistance = newDistance;
                    this._targetIndex = i;
                }
            }

            this._moveToTarget = true;
        }

        /**
         * Pointer up callback. Will post fade message if this behavior is active
         */
        private onPointerUp(): void {
            if ( this._isDown ) {
                this.onInterruptClick();
                this.onAnyUp();
            }
        }
    }
}
