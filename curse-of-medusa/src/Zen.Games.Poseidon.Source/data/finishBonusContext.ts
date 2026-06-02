/// <reference path="./taskContext.ts" />

module Game {

    /**
     * A data storage object for all information needed to run a {@link BaseFinishBonusActionBuilder} or any of its subclasses.
     */
    export class FinishBonusContext extends TaskContext {

        /**
         * Creates a new finish bonus context.
         * @param taskConfig The config of the FinishBonusTask which this pertains to.
         */
        public constructor( taskConfig: FinishBonusTaskConfig ) {
            super( taskConfig );
        }
    }
}