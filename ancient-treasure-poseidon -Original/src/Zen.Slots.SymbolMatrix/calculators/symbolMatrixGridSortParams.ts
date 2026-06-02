module Zen.Slots {

    /** Class for holding parameters for looping through a symbol matrix grid in a configurable manner */
    export class SymbolMatrixGridSortParams {

        /** Array of loop params */
        public loopParams: SymbolMatrixGridLoopParams[] = [];

        /** The loop index for the x component */
        public xLoopOrder: number;

        /** The loop index for the y component */
        public yLoopOrder: number;

        /** The loop index for the z component */
        public zLoopOrder: number;

        public constructor( sortOrder: string[], size: Vector3 ) {
            for ( let i = 0; i < sortOrder.length; ++i ) {
                let coordSize: number;
                switch ( sortOrder[i][1] ) {
                    case "x":
                        coordSize = size.x;
                        this.xLoopOrder = i;
                        break;
                    case "y":
                        coordSize = size.y;
                        this.yLoopOrder = i;
                        break;
                    case "z":
                        coordSize = size.z;
                        this.zLoopOrder = i;
                        break;
                }

                if ( sortOrder[i][0] === "+" ) {
                    this.loopParams.push( new SymbolMatrixGridLoopParams( 0, coordSize, 1 ) );
                } else {
                    this.loopParams.push( new SymbolMatrixGridLoopParams( coordSize - 1, -1, -1 ) );
                }
            }

            return this;
        }
    }
}