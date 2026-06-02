module Zen {

    /**
     * Represents the signature of an action builder constructor. Can be used to register static references to action
     * builder classes to be instantiated dynamically.
     */
    export type ActionBuilderConstructor = new ( actionQueue?: Zen.IActionQueue ) => Zen.BaseActionBuilder;

    /**
     * An action builder standardizes the logic surrounding adding a specific set of actions to an action queue.
     * They can be run immediately against a queue with 'new MyActionBuilder( myActionQueue ).execute()', but also
     * themselves are types of actions which can be added to a queue, in which case their actions are added via
     * insertion if their buildConditions all pass.
     */
    export abstract class BaseActionBuilder extends BaseAction {

        private _wasAddedToQueue: boolean = false;
        private _queuedActionsToInsert: ActionQueueEntryType[] = [];

        /**
         * The action queue which this action builder is currently targeting to build against.
         */
        protected _targetActionQueue: IActionQueue;

        /**
         * The evaluators whose evaluate() calls will be checked on .execute() to determine which
         * build type the action builder should use. If {@link useOrEvaluation} is true, only one
         * of them must .evaluate() to true to pass, otherwise they all must .evaluate() to true.
         */
        protected _buildConditions: IEvaluator[];

        /**
         * If true, this builder requires only one of its buildConditions to pass evaluation to
         * perform its buildOnConditionsPass() rather than buildOnConditionsFail().
         */
        public useOrEvaluation: boolean;

        /**
         * Stands up a new BaseActionBuilder instance.
         * @param actionQueue Optional. The action queue which this builder is targeting.
         */
        public constructor( actionQueue?: IActionQueue ) {
            super();
            if ( actionQueue !== undefined ) {
                this.setTargetActionQueue( actionQueue );
            }
            this._buildConditions = [];
        }

        /**
         * Cleans up resources help by this action builder.
         */
        public destroy(): void {
            super.destroy();
            this._buildConditions.length = 0;
            this._buildConditions = undefined;
            this._queuedActionsToInsert.length = 0;
            this._queuedActionsToInsert = undefined;
            this._targetActionQueue = undefined;
        }

        /**
         * Sets the action queue which this builder should now target.
         * @param newTarget The new action queue to target.
         * @returns This action builder.
         */
        public setTargetActionQueue( newTarget: Zen.IActionQueue ): BaseActionBuilder {
            this._targetActionQueue = newTarget;
            return this;
        }

        /**
         * Sets whether or not this action builder should use "or"-type evaluation against its build conditions
         * to determine which build type to use on execute. See {@link useOrEvaluation)}.
         * @param newValue True if we should now use "or" evaluation, false otherwise ("and" style).
         * @returns This action builder.
         */
        public setUseOrEvaluation( newValue: boolean ): BaseActionBuilder {
            this.useOrEvaluation = newValue;
            return this;
        }

        /**
         * Adds new build conditions to this action builder's current list of build conditions.
         * @param newConditions The new evaluator to add as a build condition.
         * @returns This action builder.
         */
        public addBuildConditions( ...newConditions: IEvaluator[] ): BaseActionBuilder {
            this._buildConditions.push( ...newConditions );
            return this;
        }

        /**
         * Removes the specified condition from this action builder's current list of build conditions if it is present.
         * @param condition The condition to attempt to remove from the list of build conditions.
         * @returns This action builder.
         */
        public removeBuildCondition( condition: IEvaluator ): BaseActionBuilder {
            ArrayUtilities.remove( this._buildConditions, condition );
            return this;
        }

        /**
         * Completely clears out all current build conditions. This means that, unless more are added via
         * {@link addBuildConditions}, the action builder will always successfully build when .execute() is called.
         * @returns This action builder.
         */
        public clearBuildConditions(): BaseActionBuilder {
            this._buildConditions = [];
            return this;
        }

        /**
         * Returns whether the given evaluator is currently a build condition for this action builder.
         * @param condition The condition to check against.
         */
        public hasBuildCondition( condition: IEvaluator ): boolean {
            return ( this._buildConditions.indexOf( condition ) >= 0 );
        }

        /**
         * Determines whether or not this action builder would currently pass its build conditions with respect
         * to its {@link useOrEvaluation} flag.
         * @returns True if the base action builder would currently pass its build conditions.
         */
        public checkBuildConditions(): boolean {

            // If there are no build conditions, we always pass evaluation.
            if ( this._buildConditions === undefined || this._buildConditions.length === 0 ) {
                return true;
            }

            for ( const condition of this._buildConditions ) {

                // The build condition FAILED evaluation.
                if ( !condition.evaluate() ) {

                    // If we failed and we're not using "or" evaluation (meaning we require all build conditions
                    // to pass), we can immediately return false.
                    if ( !this.useOrEvaluation ) {
                        return false;
                    }

                    // The build condition PASSED evaluation. If this is the case and we want to use "or" logic,
                    // Then we can immediately succeed and return true as one has passed.
                } else if ( this.useOrEvaluation ) {
                    return true;
                }
            }

            // If we reach this point and useOrEvaluation is true, we know none of them passed.
            if ( this.useOrEvaluation ) {
                return false;

                // Otherwise, reaching this point means none of them failed.
            } else {
                return true;
            }
        }

        /**
         * Executes the behavior of this builder. All buildConditions must pass for 
         */
        public execute(): void {

            // Build appropriately based on if the build conditions pass.
            if ( this.checkBuildConditions() ) {
                this.buildOnConditionsPass();
            } else {
                this.buildOnConditionsFail();
            }

            // If performing the build caused there to be queued entries to insert, insert
            // them all at once to preserve order.
            if ( this._wasAddedToQueue && this._queuedActionsToInsert.length > 0 ) {
                this._targetActionQueue.insertMultiple( this._queuedActionsToInsert );
                this._queuedActionsToInsert = [];
            }

            // Complete once the build is done.
            this.complete();
        }

        /**
         * Completes this action. Calls onActionComplete on the queue which owns this action.
         */
        public complete(): void {
            if ( this._onCompleteCallback !== undefined ) {
                super.complete();
            }
        }

        /**
         * Sets up the action builder. A call to this makes the builder assume that it is part
         * of an action queue and thus should add its actions to the target queue via insertion.
         */
        public setup( onCompleteCallback: ( action: IAction ) => void ): void {
            super.setup( onCompleteCallback );
            this._wasAddedToQueue = true;
        }

        /**
         * Puts new entries into the target action queue, running against its .insert() or .add() based on
         * whether or not this builder is part of an action queue respectively.
         * @param actionEntry The entry to put into the target action queue.
         */
        protected put( actionEntry: ActionQueueEntryType ): void {
            if ( this._wasAddedToQueue ) {
                this._queuedActionsToInsert.push( actionEntry );
            } else {
                this._targetActionQueue.add( actionEntry );
            }
        }

        /**
         * The build operation perform when the build conditions pass on execute.
         */
        protected abstract buildOnConditionsPass(): void;

        /**
         * The build operation to perform when the build conditions fail on execute.
         */
        protected buildOnConditionsFail(): void { }
    }
}