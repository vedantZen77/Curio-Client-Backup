module Zen.GameServiceAdapter {

    /**
     * A win sequence, derived from ASF's win sequence container
     */
    export class AnvilWinSequence extends ASFWinSequence {

        /**
         * The cascade round that this win applies to
         */
        public cascadeRound: number = 0;
    }
}
