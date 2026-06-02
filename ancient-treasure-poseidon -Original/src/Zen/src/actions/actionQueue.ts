/// <reference path="../managers/actionManager.ts" />
/// <reference path="../core/baseSubscribable.ts" />

module Zen {

    /**
     * Represents an action queue to which actions may be added.
     */
    export class ActionQueue extends BaseSubscribable implements IActionQueue {

        /* DEBUG_START */
        /**
         * Static list of all active action queues; useful for debugging and accessible from the console.
         */
        private static _activeActionQueues: IActionQueue[] = [];
        private static _activeQueueLogging: boolean = false;

        private _logger: ActionLogger;
        /* DEBUG_END */

        private _name: string;
        private _actionIndex: number = 0;
        private _isRunning: boolean = false;

        /**
         * The current list of action entries the queue is processing.
         */
        protected _actionEntries: IActionEntry[] = [];

        /**
         * A signal that is emitted from whenever the action queue completes.
         */
        protected _onCompleteSignal: BaseSignal;

        /**
         * Whether to clear this queue once it has completed
         */
        public clearOnCompletion: boolean = true;

        /**
         * Creates a new action queue with the provided name.
         * @param name The name of this queue.
         */
        public constructor( name?: string ) {
            super();
            this._name = name;
        }

        /**
         * Returns this action queue's name.
         */
        public get name(): string {
            return this._name;
        }

        /**
         * Returns a read-only list of actions defined in this queue.
         */
        public get actionEntries(): IActionEntry[] {
            return this._actionEntries;
        }

        /**
         * Returns whether this action queue is currently running
         */
        public get isRunning(): boolean {
            return this._isRunning;
        }

        /**
         * Returns the index of the currently executing action
         */
        public get actionIndex(): number {
            return this._actionIndex;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {

            for ( let index = this._actionIndex; index < this._actionEntries.length; index++ ) {
                this._actionEntries[index].action.destroy();
            }

            if ( Utilities.exists( this._onCompleteSignal ) ) {
                this._onCompleteSignal.destroy();
            }

            super.destroy();
        }

        /**
         * Subscribes a function which will be triggered via callback when the action queue completes.
         * It is triggered after the action queue fully completes and has emptied itself.
         * @param listener The object which is listening for the action queue completion.
         * @param callback The function that will be called when the action queue completes.
         */
        public subscribeToCompletion( listener: ISignalListener, callback: Function ): void {
            if ( this._onCompleteSignal === undefined ) {
                this._onCompleteSignal = new BaseSignal();
            }
            this._onCompleteSignal.registerListener( listener, callback );
        }

        /**
         * Unsubscribes a listener which was previously subscribe to the completion of this action queue.
         * @param listener The object which was listening for this action queue's completion.
         */
        public unsubscribeFromCompletion( listener: ISignalListener ): void {
            if ( this._onCompleteSignal === undefined ) {
                return;
            }
            this._onCompleteSignal.unregisterListener( listener );
        }

        /**
         * Indicates whether the provided signal listener is listening for the queue's completion signal.
         * @param parent The signal listener whose listening status should be checked.
         * @returns True if the provided object is listening to this signal, otherwise false.
         */
        public isListeningForCompletion( parent: ISignalListener ): boolean {
            if ( this._onCompleteSignal === undefined ) {
                return false;
            }
            return this._onCompleteSignal.isListening( parent );
        }

        /**
         * Executes this action queue.
         * @param clearOnCompletion Optional. If provided, this queue's clearOnCompletion field will be updated to this value.
         * @param context Optional. The context to evaluate from for the initial action entry conditions.
         */
        public execute( clearOnCompletion?: boolean, context?: any ): void {
            if ( !this.isRunning ) {
                /* DEBUG_START */
                if ( Utilities.exists( this._logger ) ) {
                    this._logger.printFullQueue( this._actionEntries );
                }
                /* DEBUG_END */

                if ( this._actionEntries.length > 0 ) {
                    this._isRunning = true;
                    /* DEBUG_START */
                    ActionQueue.addToActiveQueues( this );
                    /* DEBUG_END */

                    // Ensure the starting action's conditions pass, if it has any, before executing it. Otherwise treat it as completing immediately.
                    const startingEntry = this._actionEntries[this._actionIndex];

                    if ( startingEntry.executeConditions === undefined || startingEntry.executeConditions.evaluate( context ) ) {
                        /* DEBUG_START */
                        if ( Utilities.exists( this._logger ) ) {
                            this._logger.printActionExecution( startingEntry.action );
                        }
                        /* DEBUG_END */
                        startingEntry.action.execute();
                    } else {
                        this.onActionComplete( startingEntry.action, context );
                    }
                }
            }

            if ( clearOnCompletion !== undefined ) {
                this.clearOnCompletion = clearOnCompletion;
            }
        }

        /**
         * Skips the current action as well as the rest of the actions in this queue. complete() is not
         * called against all actions in this queue, nor does the queue itself complete (or send messages if it would normally).
         * @param callOnComplete Optional, default true. If true, the onCompleteSignal will emit to subscribers
         *  that the queue has completed.
         */
        public skip( callOnComplete: boolean = true ): void {
            for ( let index = this._actionIndex; index < this._actionEntries.length; index++ ) {
                this._actionEntries[index].action.skip();
            }

            this._actionIndex = 0;
            this._isRunning = false;
            /* DEBUG_START */
            ActionQueue.removeFromActiveQueues( this );
            /* DEBUG_END */

            if ( this.clearOnCompletion ) {
                this._actionEntries.length = 0;
            }

            if ( callOnComplete && Utilities.exists( this._onCompleteSignal ) ) {
                this._onCompleteSignal.emit( false );
            }
        }

        /**
         * Adds the provided action or action entry to this action's queue.
         * @param action The action or entry to be added. Entries are added to the queue as-is, but a raw action can be passed 
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        public add( action: ActionQueueEntryType ): void {
            let newEntry: IActionEntry = ActionEntry.wrapAction( action );
            if ( newEntry.addConditions === undefined || newEntry.addConditions.evaluate() ) {
                if ( newEntry.action instanceof BaseActionBuilder ) {
                    newEntry.action.setTargetActionQueue( this );
                }
                newEntry.action.setup( this.onActionComplete.bind( this ) );
                this._actionEntries.push( newEntry );
            }
        }

        /**
         * Inserts the provided action or action entry to this action's queue immediately after the currently active action. 
         * @param action The action or entry to be added. Entries are added to the queue as-is, but a raw action can be passed
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        public insert( action: ActionQueueEntryType ): void {
            let newEntry: IActionEntry = ActionEntry.wrapAction( action );
            if ( newEntry.addConditions === undefined || newEntry.addConditions.evaluate() ) {
                if ( newEntry.action instanceof BaseActionBuilder ) {
                    newEntry.action.setTargetActionQueue( this );
                }
                newEntry.action.setup( this.onActionComplete.bind( this ) );

                // Insert the action after the currently active index.
                this.actionEntries.splice( this._actionIndex + 1, 0, newEntry );
            }
        }

        /**
         * Inserts the provided actions or action entries to this action's queue immediately after the currently active action. 
         * @param actions The actions or entries to be added. Entries are added to the queue as-is, but a raw action can be passed
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        public insertMultiple( actions: ActionQueueEntryType[] ): void {
            let newEntries: IActionEntry[] = [];
            for ( let action of actions ) {
                let newEntry: IActionEntry = ActionEntry.wrapAction( action );
                if ( newEntry.addConditions === undefined || newEntry.addConditions.evaluate() ) {
                    if ( newEntry.action instanceof BaseActionBuilder ) {
                        newEntry.action.setTargetActionQueue( this );
                    }
                    newEntry.action.setup( this.onActionComplete.bind( this ) );
                    newEntries.push( newEntry );
                }
            }

            // Insert the actions after the currently active index.
            this.actionEntries.splice( this._actionIndex + 1, 0, ...newEntries );
        }

        /**
         * Clears this action queue.
         * @param callOnComplete Optional, default false. If true, the onCompleteSignal will emit to subscribers
         *  that the queue has completed.
         */
        public clear( callOnComplete: boolean = false ): void {
            this.skip( callOnComplete );
            this._actionEntries.length = 0;
        }

        /**
         * A callback to be executed when an action completes. Automatically executes the next action in the queue.
         * @param action The action which has completed.
         * @param context Optional. The context from which execute conditions should be evaluated. This
         * function is generally called automatically so this is to be used by subclasses to pass in
         * evaluation contexts if they have any.
         */
        public onActionComplete( action: IAction, context: object = {} ): void {
            this._actionIndex++;

            if ( this._actionIndex < this._actionEntries.length ) {
                const nextEntry = this.actionEntries[this._actionIndex];

                /* DEBUG_START */
                if ( Utilities.exists( this._logger ) ) {
                    this._logger.printActionExecution( nextEntry.action );
                }
                /* DEBUG_END */

                if ( nextEntry.executeConditions === undefined || nextEntry.executeConditions.evaluate( context ) ) {
                    nextEntry.action.execute();
                } else {
                    this.onActionComplete( nextEntry.action );
                }
            } else {
                this.onComplete();
            }
        }

        /* DEBUG_START */
        /**
         * Attaches an ActionLogger to this action queue for debugging.
         * @param logger    Logger to be attached.
         */
        public attachLogger( logger: ActionLogger ): void {
            this._logger = logger;
        }
        /* DEBUG_END */

        /**
         * Generates an action queue from a JSON configuration.
         * @param jsonConfiguration The configuration of the action queue.
         * @param linkingObject The context from which object references should be drawn. Action queues have no concept of placement within a level
         * so if they contain any actions which need to reference entities they need to be passed a game object to search within. Optional.
         */
        public static fromJson( jsonConfiguration: IActionQueueConfig, linkingObject?: IGameObject ): ActionQueue {
            const generatedActions = ActionManager.getActions( jsonConfiguration.actions, linkingObject );
            const actionQueue = new ActionQueue( jsonConfiguration.name );
            for ( const action of generatedActions ) {
                actionQueue.add( action );
            }
            return actionQueue;
        }

        /**
         * Runs when the last action in the queue calls its completion.
         */
        protected onComplete(): void {
            this._isRunning = false;
            /* DEBUG_START */
            ActionQueue.removeFromActiveQueues( this );
            /* DEBUG_END */

            if ( this.clearOnCompletion ) {
                this.clear();
            } else {
                this._actionIndex = 0;
            }

            if ( Utilities.exists( this._onCompleteSignal ) ) {
                this._onCompleteSignal.emit( true );
            }
        }

        /* DEBUG_START */

        /**
         * Add to the static debug list
         */
        private static addToActiveQueues( queue: IActionQueue ): void {
            // add to the static debug list of active action queues
            // NOTE: the queue may have been cleared without calling onComplete, so don't re-add if it already exists.
            const index = ActionQueue._activeActionQueues.indexOf( queue );
            if ( index < 0 ) {
                ActionQueue._activeActionQueues.push( queue );

                if ( ActionQueue._activeQueueLogging ) {
                    zenDiagnostics.debug( "+ Action Queue Added : " + queue.name );
                }
            }
        }

        /**
         * Remove from the static debug list
         */
        private static removeFromActiveQueues( queue: IActionQueue ): void {
            // remove from the static debug list
            const index = ActionQueue._activeActionQueues.indexOf( queue );
            if ( index >= 0 ) {
                ActionQueue._activeActionQueues.splice( index, 1 );

                if ( ActionQueue._activeQueueLogging ) {
                    zenDiagnostics.debug( "+ Action Queue Removed : " + queue.name );
                }
            }
        }
        /* DEBUG_END */
    }
}