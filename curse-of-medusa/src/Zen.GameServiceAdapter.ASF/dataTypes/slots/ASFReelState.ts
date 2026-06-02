module Zen.GameServiceAdapter {

    /**
     * Container for reel state information
     */
    export class ASFReelState implements Zen.Slots.IReelState {

        /**
         * (Optional) ID of the current reelset
         */
        public reelSet?: string;

        /**
         * (Optional) ID of the next reelset
         */
        public nextReelSet?: string;

        /**
         * Array of reel stop positions
         */
        public reelStops: number[];

        /**
         * Array of symbols in the vis area
         */
        public symbolList: string[];

        /**
         * Array of symbol positions that are considered "wild"
         */
        public wildSymbols?: number[];

        public constructor( config: ASFConfiguration, visArea: ASFVisibleArea, slotResult: ASFSlotResult ) {
            if ( visArea !== undefined ) {
                this.reelStops = visArea.reelPositions.slice();
                this.symbolList = visArea.symbols.slice();

                if ( visArea.wildSymbols !== undefined ) {
                    this.wildSymbols = visArea.wildSymbols.slice();
                }
            }

            if ( slotResult !== undefined ) {
                this.reelSet = slotResult.reelSet;

                if ( this.reelStops !== undefined ) {
                    let reelSet = config.getReelSet( this.reelSet );
                    if (
                        ( reelSet !== undefined ) &&
                        ( reelSet.reels !== undefined ) &&
                        ( reelSet.reels.length === this.reelStops.length )
                    ) {
                        for ( let i = 0; i < this.reelStops.length; i++ ) {
                            if ( reelSet.reels[i].bias !== 0 ) {
                                const reelLength = reelSet.reels[i].reelStrip.length;
                                this.reelStops[i] = ( this.reelStops[i] + reelSet.reels[i].bias + reelLength ) % reelLength;
                            }
                        }
                    }
                }

                this.nextReelSet = ( ( slotResult.nextReelSet !== undefined ) ? slotResult.nextReelSet : slotResult.reelSet );
            }
        }
    }
}