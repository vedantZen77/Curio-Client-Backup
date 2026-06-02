module Zen {

    /** Contains information for a mouse event */
    export class UIMouseEvent {

        /**
         * The type of mouse event
         */
        public eventType: string;

        /**
         * The Zen ID of the object sending the event
         */
        public zenId: number;

        /**
         * The mouse coordinates
         */
        public position: Vector2;

        /**
         * The originating event (MouseEvent, TouchEvent, PointerEvent, etc...)
         */
        public originalEvent: MouseEvent | PointerEvent | TouchEvent;

        /**
         * Create a new instance of the UIMouseEvent container
         * @param zenId The Zen ID of the object handling the event
         * @param event The raw event type
         * @param eventType (Optional) String defining the event type
         */
        public constructor( zenId: number, event: IMouseEvent, eventType?: string ) {
            this.zenId = zenId;
            if ( event ) {
                this.originalEvent = event.data.originalEvent;
                if ( event.data.global.x !== undefined &&
                    event.data.global.y !== undefined &&
                    event.data.global.x !== Infinity &&
                    event.data.global.y !== Infinity ) {
                    this.position = new Vector2( event.data.global.x, event.data.global.y );
                }
            }
            this.eventType = eventType;
        }

        /**
         * Returns the X position
         */
        public get x(): number {
            return ( Utilities.exists( this.position ) ? this.position.x : undefined );
        }

        /**
         * Returns the Y position
         */
        public get y(): number {
            return ( Utilities.exists( this.position ) ? this.position.y : undefined );
        }
    }
}