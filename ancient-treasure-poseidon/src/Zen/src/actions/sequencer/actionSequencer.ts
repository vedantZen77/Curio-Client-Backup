module Zen {

    /**
     * A complex class which manages the handling of multiple complex action queues. It allows for branching between these action queues
     * via special branching action types in a stack-like fashion as well as queueing action queues for future execution (via insertion)
     * at the bottom of the action queue stack.
     */
    export class ActionSequencer extends BaseSubscribable implements IActionSequencer {

        private _linkingObject: GameObject;

        /**
         * Casted config instance for local references.
         */
        protected _config: IActionSequencerConfig;

        /**
         * The available action queues which can be run or branched between by branching actions.
         */
        public branches: Dictionary<IComplexActionQueueConfig>;

        /**
         * The contexts which can be handled by a sequencer. They allow for storing data in the sequencer to be passed for
         * conditional evaluation and inserted into objects via {@link Zen.ObjectUtilities.replaceComplexStrings}. This is
         * mainly modified via {@link Zen.ModifyContextAction}.
         */
        public contexts: IActionSequencerContext;

        /**
         * The main action queue stack which the sequencer is actually running. The queue at the top of the "stack" (i.e. the end
         * of the array) is the one currently executed, and when branching occurs that queue is paused and pushed to the stack.
         */
        public actionQueueStack: ComplexActionQueue[];

        /**
         * Creates a new action sequencer using the provided configuration.
         * @param config The configuration to be used for this component.
         * @param linkingObject The game object within which this sequencer's actions should search for their references.
         */
        public constructor( config: IActionSequencerConfig, linkingObject: GameObject ) {
            super();
            this._config = config;
            this._linkingObject = linkingObject;

            this.branches = this._config.actionQueues;
            this.actionQueueStack = [];
            this.contexts = {
                permanent: Utilities.valueOrDefault( this._config.contexts.permanent, {} ),
                temporary: {},
            };

            ObjectUtilities.replaceComplexStrings( this.contexts.permanent );

            // Set queue names to their key in the action queue map and default their trigger messages to an array for easy assumption.
            for ( const queueName of Object.keys( this.branches ) ) {
                const queue = this.branches[queueName];
                queue.name = queueName;
                queue.triggerMessages = queue.triggerMessages || [];
            }

            // Instantiate proper action queue instances from the config.
            for ( const queueName of Object.keys( this.branches ) ) {
                for ( const triggerMessage of ArrayUtilities.wrapAsArray( this.branches[queueName].triggerMessages ) ) {
                    this.subscribe( triggerMessage, this.onQueueStart.bind( this, this.branches[queueName] ) );
                }
            }
        }

        /**
         * Releases resources held by this sequencer.
         */
        public destroy(): void {
            this.branches = undefined;
            for ( const actionQueue of this.actionQueueStack ) {
                actionQueue.skip();
            }
            this.actionQueueStack.length = 0;
            this.actionQueueStack = undefined;
            super.destroy();
        }

        /**
         * Branches to the received branch name, putting that action queue on top of the queue stack.
         */
        public onBranch( branchName: string ): void {

            // If we have a branch with the given name, push it to the stack and execute it immediately.
            if ( this.branches[branchName] !== undefined ) {
                const newQueue = new ComplexActionQueue( this.branches[branchName], this._linkingObject, this );
                this.actionQueueStack.push( newQueue );
                newQueue.execute( true );

                // Otherwise, complete the action that caused the branch since the branching failed (or continue if it's a yielding action).
            } else {
                const topQueue = this.actionQueueStack[this.actionQueueStack.length - 1];
                const nextAction = topQueue.actionEntries[topQueue.actionIndex].action;
                if ( nextAction instanceof YieldingAction ) {
                    nextAction.proceed();
                } else {
                    nextAction.complete();
                }
            }
        }

        /**
         * Triggered when the action sequencer should splice in new actions, pushing them after the current action for
         * the queue which is at the top of the stack.
         * @param newActions The configurations for the new actions which should be spliced in.
         */
        public onSplice( actionConfigs: IActionConfig[] ): void {
            for ( const config of actionConfigs ) {
                config.sequencer = this;
            }
            const parsedActions = ActionManager.getActions( actionConfigs, this._linkingObject, this );
            const topQueue = this.actionQueueStack.slice( -1 )[0];
            topQueue.splice( topQueue.actionIndex + 1, 0, parsedActions );
        }

        /**
         * Triggered when the action sequencer should skip its current queue.
         */
        public onSkip(): void {
            this.onQueueComplete();
        }

        /**
         * Triggered when the action sequencer should skip all queues.
         */
        public onSkipAll(): void {
            while ( this.actionQueueStack.length > 0 ) {
                ( this.actionQueueStack.pop() ).destroy();
            }
        }

        /**
         * Triggered when an action queue should start, meaning it should be queued for execution at the bottom of the stack.
         * @param startedQueue The queue which should be started.
         * @param triggerMessage The message which triggered this queue to run.
         * @returns True, as this is triggered as a message handler in response to queue start messages.
         */
        public onQueueStart( startedQueue: IComplexActionQueueConfig, triggerMessage: IMessage ): boolean {

            // Store the triggering message's parcel if the triggering queue was configured with a parcel storage field.
            if ( startedQueue.triggerParcelStorageField !== undefined ) {
                ObjectUtilities.setDeep( this.contexts, startedQueue.triggerParcelStorageField, triggerMessage.parcel );
            }

            // Build the new queue and shove it at the bottom of the stack
            const newQueue = new ComplexActionQueue( startedQueue, this._linkingObject, this );
            this.actionQueueStack.unshift( newQueue );

            // If there's only one thing in the stack, then we're starting a new sequence, so rebuild the temp context and execute the new queue.
            if ( this.actionQueueStack.length === 1 ) {
                this.contexts.temporary = this._config.contexts.temporary ? ObjectUtilities.clone( this._config.contexts.temporary ) : {};
                ObjectUtilities.replaceComplexStrings( this.contexts.temporary );
                newQueue.execute( true, this._linkingObject );
            }
            return true;
        }

        /**
         * Triggered when an action queue completes. This logically should only be called by the queue which is currently on top
         * of the stack as it should be the only one ever processing, so we assume the completion came from the stack topper.
         * @param completedQueue The action queue which was completed. May not be set.
         */
        public onQueueComplete( completedQueue?: ComplexActionQueue ): void {

            // Remove the completed queue (again, assumed to be the one on top) from the stack.
            ( this.actionQueueStack.pop() ).destroy();

            // Proceed to the next queue if there are any remaining in the stack.
            if ( this.actionQueueStack.length > 0 ) {
                const topQueue = this.actionQueueStack[this.actionQueueStack.length - 1];

                // If the next queue in a stack is an already running queue, we can assume we branched out of it via a yielding action.
                // If that's the case, complete or continue the action so that queue can continue.
                if ( topQueue.isRunning ) {
                    const nextAction = topQueue.actionEntries[topQueue.actionIndex].action;
                    if ( nextAction instanceof YieldingAction ) {
                        nextAction.proceed();
                    } else {
                        nextAction.complete();
                    }

                    // Otherwise, it was a queue which was likely queued while we already had some running, so it can be started now.
                } else {
                    topQueue.execute( true );
                }
            }
        }
    }
}