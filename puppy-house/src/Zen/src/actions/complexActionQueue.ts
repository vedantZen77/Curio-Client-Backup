module Zen {

    /**
     * A more involved action queue which supports conditionals and automated trigger/looping logic.
     */
    export class ComplexActionQueue extends ActionQueue {

        private _linkingObject: IGameObject;

        /**
         * A saved version of the raw action configs which make up this action queue. Used to rebuild the action queue upon execution.
         */
        private _actionConfigs: IActionConfig[];

        /**
         * The sequencer which this complex action queue answers to. If one is passed in, then this action queue will pass its operations
         * (the actions it should add, append, etc.) up to its sequencer's main action queue instead.
         */
        private _sequencer: IActionSequencer;

        /**
         * An array of message codes which should cause this action queue to trigger.
         */
        public triggerMessages: string[];

        /**
         * The conditions which must pass when a triggerMessage is received for the action queue to start.
         * The parcel of the triggering message is passed as the conditional context.
         */
        public triggerConditions: Conditional;

        /**
         * An array of message codes which should cause this action queue to skip to its end and immediately complete.
         */
        public skipMessages: string[];

        /**
         * The conditions which must pass when a skipMessage is received for the action queue to be skipped.
         * The parcel of the skip message is passed as the conditional context.
         */
        public skipConditions: Conditional;

        /**
         * Whether or not this action queue should loop, immediately rebuilding and starting again on completion.
         */
        public loop: boolean;

        /**
         * Whether or not this action queue should clear out and rebuilt itself on every execution.
         */
        public rebuildOnExecute: boolean;

        /**
         * Stands up a new complex action queue from the provided configuration.
         * @param config The configuration to build the complex action queue from.
         * @param linkingObject The context from which object references should be made.
         */
        public constructor( config: IComplexActionQueueConfig, linkingObject: IGameObject, sequencer?: IActionSequencer ) {
            super( config.name );
            this._actionConfigs = config.actions;
            this._linkingObject = linkingObject;
            this._sequencer = sequencer;
            this.loop = config.loop;
            this.rebuildOnExecute = Utilities.valueOrDefault( config.rebuildOnExecute, true );

            // Register all trigger message callbacks and, if any were configured, parse the trigger conditions.
            if ( Utilities.exists( config.triggerMessages ) ) {

                // If there is a sequencer, it will handle queue sequencing from their trigger messages.
                if ( !Utilities.exists( this._sequencer ) ) {
                    for ( const triggerMessage of ArrayUtilities.wrapAsArray( config.triggerMessages ) ) {
                        this.subscribe( triggerMessage, this.onExecute.bind( this ) );
                    }
                }

                if ( Utilities.exists( config.triggerConditions ) ) {
                    this.triggerConditions = new Conditional( config.triggerConditions );
                }
            }

            // Register all skip message callbacks and, if any were configured, parse the skip conditions.
            if ( Utilities.exists( config.skipMessages ) ) {
                for ( const skipMessage of ArrayUtilities.wrapAsArray( config.skipMessages ) ) {
                    this.subscribe( skipMessage, this.onSkip.bind( this ) );
                }

                if ( Utilities.exists( config.skipConditions ) ) {
                    this.skipConditions = new Conditional( config.skipConditions );
                }
            }
        }

        /**
         * Unloads all resources stored by this instance.
         */
        public destroy(): void {

            if ( this.triggerConditions !== undefined ) {
                this.triggerConditions.destroy();
            }
            if ( this.skipConditions !== undefined ) {
                this.skipConditions.destroy();
            }
            if ( this.triggerMessages ) {
                this.triggerMessages.length = 0;
                this.triggerMessages = undefined;
            }
            if ( this.skipMessages ) {
                this.skipMessages.length = 0;
                this.skipMessages = undefined;
            }

            super.destroy();
        }

        /**
         * Gets the array of action entries which this complex action queue operates on. This is normally its internal array of entries,
         * but if it has an owning sequencer then it will return the entries from that sequencer's main action queue.
         */
        public get actionEntries(): ActionEntry[] {
            return this._actionEntries;
        }

        /**
         * Attempts to executes this action queue.
         * @param clearOnCompletion If true, the action queue will automatically clear itself once it completes executing.
         * @param context The context to evaluate to determine if the execution should actually occur. Unused if there aren't trigger actions.
         */
        public execute( clearOnCompletion?: boolean, context?: object ): void {

            // Build the context to be passed in for complex string replacement.
            let replacementContext = context;
            if ( this._sequencer !== undefined ) {
                replacementContext = this._sequencer.contexts;
            }

            // Only execute if the trigger conditions for the entire queue pass.
            if ( this.triggerConditions === undefined || this.triggerConditions.evaluate( replacementContext ) ) {

                // Complex queues can be set to rebuild themselves entirely on execution.
                if ( this.rebuildOnExecute ) {
                    this.clear();

                    const newActions = ActionManager.getActions( this._actionConfigs, this._linkingObject, this._sequencer );
                    for ( const newAction of newActions ) {
                        this.add( newAction );
                    }
                }

                super.execute( clearOnCompletion, replacementContext );
            } else {
                this.onComplete();
            }
        }

        /**
         * Inserts new action entries into the queue at the given index.
         * @param index The index at which the new actions should be spliced in.
         * @param deleteCount The number of entries which should be removed after this index before inserting the new ones.
         * Works the same as array.splice() in that regard.
         * @param newEntries The entries which should be added.
         */
        public splice( index: number, deleteCount: number, newEntries: ActionEntry[] ): void {
            const entriesToAdd: ActionEntry[] = [];
            const addContext = this._sequencer !== undefined ? this._sequencer.contexts : {};

            // Evaluate that each new entry's add conditions pass if they exist.
            for ( const newEntry of newEntries ) {
                if ( newEntry.addConditions === undefined || newEntry.addConditions.evaluate( addContext ) ) {
                    newEntry.action.setup( this.onActionComplete.bind( this ) );
                    entriesToAdd.push( newEntry );
                }
            }

            // At this point entriesToAdd should be populated with only those whose conditions passed
            // and their actions should already be set up appropriately.
            this._actionEntries.splice( index, deleteCount, ...entriesToAdd );
        }

        /**
         * A callback to be executed when an action completes. Automatically executes the next action in the queue.
         * @param action The action which has completed.
         */
        public onActionComplete( action: IAction ): void {
            const context = this._sequencer !== undefined ? this._sequencer.contexts : {};
            super.onActionComplete( action, context );
        }

        /**
         * Skip override which also calls up to the sequencer if one exists.
         */
        public skip(): void {
            if ( !this.isRunning ) {
                return;
            }

            if ( this._sequencer !== undefined ) {
                this._sequencer.onSkip();
            } else {
                super.skip();
            }
        }

        /**
         * Wrapper for calling the execute upon a message. Always clears on completion for complex queues.
         * @param message The triggering message. Its parcel will be used as the context for evaluating the execute conditions.
         * @returns True if the trigger conditions passed and the queue was executed, otherwise false.
         */
        protected onExecute( message?: IMessage ): boolean {
            const context = message !== undefined ? message.parcel : undefined;
            this.execute( true, context );
            return true;
        }

        /**
         * Wrapper for calling the skip upon a message.
         * @param message The triggering message. Its parcel will be used as the context for evaluating the skip conditions.
         * @returns True, as it will always attempt to skip the action queue.
         */
        protected onSkip( message?: IMessage ): boolean {
            const context = message !== undefined ? message.parcel : undefined;
            if ( this.skipConditions === undefined || this.skipConditions.evaluate( context ) ) {
                this.skip();
                return true;
            } else {
                return false;
            }
        }

        /**
         * Called when the queue completes. An override of the parent implementation to allow for looping upon completion.
         */
        protected onComplete(): void {
            super.onComplete();

            if ( this.loop ) {
                this.onExecute();
            } else if ( this._sequencer ) {
                this._sequencer.onQueueComplete( this );
            }
        }
    }
}