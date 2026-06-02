/// <reference path="baseTaskConfig.ts" />

module Zen {

    /**
     * A task is a collection of actions with a single action queue. Its purpose is primarily for organization:
     * keeping a collection of specific actions wrapped into a single task, making the game logic much easier
     * to digest and avoiding have huge classes with unrelated action queues being sequenced.
     */
    export abstract class BaseTask<TConfig extends BaseTaskConfig = BaseTaskConfig> implements Zen.IDestroyable {

        /** The internal action queue belonging to this task */
        protected _actions: Zen.IActionQueue;

        /**
         * The task configuration
         */
        protected _config: TConfig;

        /**
         * Creates an instance of a BaseTask.
         */
        public constructor( name: string, config?: TConfig ) {
            this._actions = new Zen.ActionQueue( name );
            this._config = config;

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /** The name of this task. */
        public get name(): string {
            return this._config.name;
        }

        /** The name of the task to be called when this task completes. */
        public get onCompleteTaskName(): string {
            return this._config.onCompleteTaskName;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._actions.destroy();
            this._actions = undefined;

            this._config = undefined;
        }

        /**
         * Starts this task.
         * @param onComplete (required) Callback that can be invoked when this task has completed.
         *                   Note it is up to the task itself to invoke the callback.
         */
        public abstract start( onComplete: BaseTaskCompleteCallback ): void;

        /**
         * Clears this task's action queue.
         */
        public clear(): void {
            this._actions.clear();
        }

        /**
         * Skips this task's action queue.
         */
        public skip(): void {
            this._actions.skip();
        }

        /**
         * Adds an action to this task's action queue.
         * @param action    Action to be added to the internal action queue.
         */
        protected add( action: Zen.IAction ): void {
            this._actions.add( action );
        }

        /**
         * Executes this task by executing the internal action queue.
         */
        protected execute(): void {
            this._actions.execute( true );
        }

    }
}