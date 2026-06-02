module Zen {

    /**
     * A draggable UIContol
     */
    export class UIDraggableControl extends UIControl {

        /**
         * Message to listen for for when the device is locked.
         */
        public static readonly DEVICE_LOCKED: string = "Client.DeviceLocked";

        private _previousGlobalCursorPosition: Vector2;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UIDraggableControlConfig ) {
            super( config );

            this._previousGlobalCursorPosition = Vector2.zero;
            this._isDraggable = true;

            this.subscribe( UIDraggableControl.DEVICE_LOCKED, this.onDeviceLocked.bind( this ) );
        }

        /**
         * Interaction event: pointerupoutside
         * @param event The mouse event.
         */
        public processUpOutside( event: IMouseEvent ): void {
            super.processUpOutside( event );

            this._previousGlobalCursorPosition.setValues( 0, 0 );
        }

        /**
         * Extend pointer up functionality processing.
         * @param event The mouse event.
         */
        public processUp( source: string, event?: Event ): void {
            super.processUp( source, event );

            this._previousGlobalCursorPosition.setValues( 0, 0 );
        }

        /**
         * Extend down functionality processing.
         * @param event The mouse event.
         */
        public processDown( source: string, event?: Event ): void {
            super.processDown( source, event );

            this._previousGlobalCursorPosition.setValues( 0, 0 );
        }

        /**
         * Called when the device is locked
         */
        protected onDeviceLocked(): boolean {
            this._isDown = false;
            this._previousGlobalCursorPosition.setValues( 0, 0 );

            return true;
        }

        /**
         * Override for pointer down functionality processing.
         * @param event The mouse event.
         */
        protected onDown( event: Event ): void {
            this.processDown( Zen.InputSource.MOUSE_TOUCH, event );
        }

        /**
         * Override for pointer drag functionality processing.
         * @param event The mouse event.
         */
        protected onGlobalMove( event: any ) {
            super.onGlobalMove( event );

            if ( this._isDown ) {

                let globalX: number = event.clientX;
                let globalY: number = event.clientY;

                if ( event.type === "touchmove" ) {
                    globalX = event.touches[0].pageX;
                    globalY = event.touches[0].pageY;
                }

                if ( this._previousGlobalCursorPosition.equals( Vector2.zero ) ) {
                    this._previousGlobalCursorPosition.setValues( globalX, globalY );
                }

                let mouseDeltaX = globalX - this._previousGlobalCursorPosition.x;
                let mouseDeltaY = globalY - this._previousGlobalCursorPosition.y;

                this._previousGlobalCursorPosition.x = globalX;
                this._previousGlobalCursorPosition.y = globalY;

                // Scale the mouse delta by the world transform to account for the canvas scaling.
                this.transform.position.x += mouseDeltaX / this.getWorldTransform().scale.x;
                this.transform.position.y += mouseDeltaY / this.getWorldTransform().scale.y;
            }
        }
    }
}
