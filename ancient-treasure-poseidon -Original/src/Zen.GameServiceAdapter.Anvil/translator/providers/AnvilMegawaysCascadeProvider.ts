module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for cascading megaways reels in Anvil.
     */
    export class AnvilMegawaysCascadeProvider extends AnvilCascadeProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "AnvilMegawaysCascadeProvider";

        /**
         * Returns an array of cascade information objects based on the current spin result, or undefined if there are no cascades.
         * @param gameState The active game state for the given cascades.
         * @param slotData The slot data associated with this result.
         * @param result The full spin result which contained the cascades.
         * @param reelResults The reel results containing the raw cascade data.
         */
        protected generateReelCascades(
            gameState: string,
            slotData: AnvilSlotResult,
            result: ASFSpinResult,
            reelResults: AnvilVisibleArea
        ): ASFCascadeResult[] {
            const settings = this._config.featureInfo.megawaysInfo;
            const view = settings.mainVisSize;
            const cascadeList: ASFCascadeResult[] = this.generateMainViewCascades( gameState, slotData, result, reelResults, view.y, view.x );
            if ( cascadeList && cascadeList.length > 0 ) {
                ( result.reelState as ASFReelState ).symbolList = cascadeList[cascadeList.length - 1].endState;
            }

            if ( Zen.Utilities.exists( cascadeList ) && Zen.Utilities.exists( settings.bonusReels ) ) {
                for ( const bonusReel of settings.bonusReels ) {
                    const bonusReelSize = ( bonusReel.endIndex - bonusReel.startIndex ) + 1;

                    for ( const cascade of cascadeList ) {

                        // Create a list of the bonus reel positions whose symbols weren't removed.
                        const nonExplodedPositions: number[] = [];
                        for ( let i = bonusReel.startIndex; i <= bonusReel.endIndex; ++i ) {
                            if ( cascade.explodePositions.indexOf( i ) < 0 ) {
                                nonExplodedPositions.push( i );
                            }
                        }
                        const numExplodedBonusReelSymbols = ( bonusReelSize - nonExplodedPositions.length );

                        // Use the same logic as we do for normal cascades to determine which symbols should cascade to where within the bonus reel.
                        let toPosition: number = bonusReel.startIndex;
                        while ( nonExplodedPositions.length > 0 ) {
                            const fromPosition = nonExplodedPositions.shift();

                            // If the position of the next surviving symbol doesn't match the next lowest index in the bonus reel, then there
                            // must be positions before it which exploded. Map that it should travel over to this position.
                            if ( fromPosition !== toPosition ) {
                                cascade.cascadePositions[fromPosition] = toPosition;
                            }
                            toPosition++;
                        }

                        // If any exploded, use the end state to determine which symbols should be inserted into the opened positions.
                        if ( numExplodedBonusReelSymbols > 0 ) {
                            const firstInsertPosition = ( bonusReel.endIndex - numExplodedBonusReelSymbols + 1 );
                            for ( let insertPosition = firstInsertPosition; insertPosition <= bonusReel.endIndex; insertPosition++ ) {
                                cascade.addedSymbols[insertPosition] = cascade.endState[insertPosition];
                            }
                        }
                    }
                }
            }

            return cascadeList;
        }
    }
}