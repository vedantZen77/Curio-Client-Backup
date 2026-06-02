module Zen {

    /**
     * A UIDisplay object is a specialized game object that contains the display components of a UIControl.
     */
    export class UIDisplay extends GameObject {

        /**
         * Performs the layout routine on this object.
         */
        public layout(): void {

            // Update sizes of any child nine slice plane components
            for ( let childName in this.components ) {

                // TODO: This could use some reworking.
                if ( this.components[childName] instanceof NineSlicePlaneComponent ) {
                    let parent: UIControl = this.getParent() as UIControl;
                    let nineSlicePlane = this.components[childName].displayObject as INineSlicePlane;
                    nineSlicePlane.width = parent.size.width;
                    nineSlicePlane.height = parent.size.height;
                }
            }
        }
    }
}