module Zen {

    /**
     * Represents the data shape for the state of each interrupt context of an InterruptibleActionQueue.
     */
    interface IInterruptState {

        /**
         * Whether this interrupt context is currently enabled, which determines if it gets set when an
         * interrupt is attempted.
         */
        isEnabled: boolean;

        /**
         * Whether this interrupt context is currently set, which determines whether certain queued actions
         * are executed or skipped.
         */
        isSet: boolean;
    }

    /**
     * Represents an action queue which can be interruptible, and handles skipping certain actions if it is interrupted.
     */
    export class InterruptibleActionQueue extends ActionQueue {

        // The default context to use if none is explicitly specified.  In most cases, a single interrupt context is sufficient,
        // so none needs to be explicitly specified.
        private static readonly DEFAULT_CONTEXT = "__DEFAULT__";

        // The default state of an interrupt context if it hasn't yet been modified.
        private static readonly DEFAULT_STATE: IInterruptState = { isEnabled: false, isSet: false };

        // The current state of all interrupt contexts.
        private _interruptStates: Dictionary<IInterruptState>;

        // An id unique for each instance of an InterruptibleActionQueue, which is used in an internal message to avoid
        // clashing between multiple InterruptibleActionQueues.
        private _uniqueId: number;

        /**
         * Creates a new InterruptibleActionQueue with the provided name.
         * @param name The name of this queue.
         */
        public constructor( name?: string ) {
            super( name );
            this._interruptStates = {};
            this._uniqueId = DataManager.getValue<number>( Zen.Data.Engine.UNIQUE_NUMBER );
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._interruptStates = undefined;
            super.destroy();
        }

        /** 
         * Queues an action which enables an interrupt context when that action is executed in the queue.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addInterruptEnable( interruptContext?: string ): void {
            this.add( new CallbackAction( () => this.setState( { ...this.getState( interruptContext ), isEnabled: true }, interruptContext ) ) );
        }

        /** 
         * Queues an action which disables an interrupt context when that action is executed in the queue.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addInterruptDisable( interruptContext?: string ): void {
            this.add( new CallbackAction( () => this.setState( { ...this.getState( interruptContext ), isEnabled: false }, interruptContext ) ) );
        }

        /** 
         * Queues an action which clears an interrupt context when that action is executed in the queue.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addInterruptClear( interruptContext?: string ): void {
            this.add( new CallbackAction( () => this.setState( { ...this.getState( interruptContext ), isSet: false }, interruptContext ) ) );
        }

        /** 
         * Attempts to mark an interrupt context as set *right now*.  This is typically called in immediate response to a user action,
         * such as clicking the game area.  The interrupt context is only set if it is currently enabled.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         * @returns True if the interrupt context was set as a result of this call (if it was enabled and not already set).
         */
        public interrupt( interruptContext?: string ): boolean {
            const state = this.getState( interruptContext );
            if ( state.isEnabled && !state.isSet ) {
                this.setState( { isEnabled: true, isSet: true }, interruptContext );

                // Post a message that will interrupt any currently executing interruptible delays.
                Zen.Message.postPriority( this.getInterruptMessageCode( interruptContext ) );

                return true;
            } else {
                return false;
            }
        }

        /** 
         * Queues an action which will only get executed if the provided interrupt context is not set at the time this action is to be
         * executed in the queue.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addNotInterrupted( action: IAction, interruptContext?: string ) {
            this.add( new ConditionalActionInsertAction( () => !this.getState( interruptContext ).isSet, this, [action], [] ) );
        }

        /** 
         * Queues an action which will only get executed if the provided interrupt context is set at the time this action is to be
         * executed in the queue.  This can be used to queue up alternative behavior if an interrupt has occurred.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addInterrupted( action: IAction, interruptContext?: string ) {
            this.add( new ConditionalActionInsertAction( () => this.getState( interruptContext ).isSet, this, [action], [] ) );
        }

        /** 
         * Queues a delay which will complete early if the provided interrupt context becomes set (via interrupt()) while
         * the delay is occurring.  If the interrupt context is already set when the delay is to start, it will be skipped completely.
         * @param delay The time to delay if no interrupt occurs.
         * @param interruptContext The interrupt context.  If not provided, the default context is used.
         */
        public addInterruptibleDelay( delay: number, interruptContext?: string ) {
            this.add( new ConditionalActionInsertAction(
                () => !this.getState( interruptContext ).isSet,
                this,
                [new HandleDelayAndMessageAction( this.getInterruptMessageCode( interruptContext ), delay )],
                [] ) );
        }

        // Gets the current state of an interrupt context.  Note that in the case the interrupt context does not yet exist, the default
        // state is returned, which is not inserted into the dictionary.  Therefore, mutating the return value of this function
        // does not necessarily change the current state of the interrupt context.
        private getState( interruptContext?: string ): IInterruptState {
            return this._interruptStates[interruptContext ?? InterruptibleActionQueue.DEFAULT_CONTEXT] ?? InterruptibleActionQueue.DEFAULT_STATE;
        }

        // Sets the current state of an interrupt context.
        private setState( state: IInterruptState, interruptContext?: string ): void {
            this._interruptStates[interruptContext ?? InterruptibleActionQueue.DEFAULT_CONTEXT] = state;
        }

        // Generates a message code used to interrupt a delay, which is unique to an instance of an InterruptibleActionQueue and the provided
        // interrupt context.
        private getInterruptMessageCode( interruptContext?: string ): string {
            return `InterruptibleActionQueue:${this._uniqueId}:${interruptContext ?? InterruptibleActionQueue.DEFAULT_CONTEXT}`;
        }
    }
}