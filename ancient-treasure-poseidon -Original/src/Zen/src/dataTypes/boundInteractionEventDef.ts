module DataTypes {
    /**
     * Interaction event data definition class.
     */
    export class BoundInteractionEventDef {

        /**
         * Gets the name of the interaction event.
         */
        public eventName: string;

        /**
         * Gets the event callback reference.
         */
        public fn: Function;

        /**
         * Gets the user supplied context object reference.
         */
        public callerContext: object;

        /**
         * Constructs an interaction event class instance.
         * @param name - The name of the user interaction event
         * @param fn - The function callback
         * @param callerContext - User supplied context object reference
         */
        public constructor( name: string, fn: Function, callerContext: object ) {

            this.eventName = name;
            this.fn = fn;
            this.callerContext = callerContext;

        }
        /**
         * Clean up references
         */
        public destroy(): void {
            this.fn = undefined;
            this.callerContext = undefined;
            // no super
        }
    }
}
