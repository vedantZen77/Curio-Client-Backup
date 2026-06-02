module Zen {

    /**
     * A UIContent object is a specialized game object that contains the child controls of a UIControl.
     */
    export class UIContent extends GameObject {

        /** Calls layout() on all children */
        public layout(): void {
            for ( let child of this.children ) {
                let childControl = child as UIControl;
                // childControl.layout();   // This may no longer be necessary, and has considerable performance implications, but may cause bugs.
            }
        }
    }
}