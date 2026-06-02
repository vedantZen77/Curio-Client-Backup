module Zen.Console {

    interface IEscapeDialogStackEntryParcel {
        id: string;
        closeMessages: string | string[];
        priority?: number;
    }

    interface IEscapeDialogStackEntry {
        id: string;
        closeMessages: string[];
        priority: number;
        order: number;
    }

    export class EscapeDialogStackBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Messages that should be fired when the stack is empty and an escape close is requested.
         */
        public fallbackCloseMessages: string[] = [];

        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.fallbackCloseMessages = jsonConfiguration?.fallbackCloseMessages || [];
        }
    }

    /**
     * Maintains a stack of dialogs so Escape closes one dialog at a time.
     */
    export class EscapeDialogStackBehavior extends Zen.BaseBehavior {

        private _entries: IEscapeDialogStackEntry[] = [];
        protected _config: EscapeDialogStackBehaviorConfig;
        private _orderCounter: number = 0;

        public constructor( parsedConfig: EscapeDialogStackBehaviorConfig ) {
            super( parsedConfig );
            this._config = parsedConfig;
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
            this.subscribe( EscapeDialogStackMessages.PUSH, this.onPush.bind( this ) );
            this.subscribe( EscapeDialogStackMessages.REMOVE, this.onRemove.bind( this ) );
            this.subscribe( EscapeDialogStackMessages.CLEAR, this.onClear.bind( this ) );
            this.subscribe( EscapeDialogStackMessages.CLOSE_TOP, this.onCloseTop.bind( this ) );
        }

        public destroy(): void {
            this._entries = [];
            super.destroy();
        }

        private onPush( message: Zen.IMessage ): boolean {
            const parcel = message?.parcel as IEscapeDialogStackEntryParcel;
            if ( !parcel || !parcel.id ) {
                console.warn( "[EscapeDialogStack] Ignoring push with missing id.", parcel );
                return false;
            }

            const normalized: IEscapeDialogStackEntry = {
                id: parcel.id,
                closeMessages: this.normalizeCloseMessages( parcel.closeMessages ),
                priority: parcel.priority ?? 0,
                order: ++this._orderCounter
            };

            this.removeEntry( normalized.id );
            this._entries.push( normalized );
            this.sortEntries();

            // console.log( `[EscapeDialogStack] Pushed '${normalized.id}'. Stack size=${this._entries.length}` );
            return true;
        }

        private onRemove( message: Zen.IMessage ): boolean {
            const parcel = message?.parcel as IEscapeDialogStackEntryParcel;
            if ( !parcel || !parcel.id ) {
                console.warn( "[EscapeDialogStack] Ignoring remove with missing id.", parcel );
                return false;
            }

            const removed = this.removeEntry( parcel.id );
            if ( removed ) {
                // console.log( `[EscapeDialogStack] Removed '${parcel.id}'. Stack size=${this._entries.length}` );
            }
            return removed;
        }

        private onClear(): boolean {
            if ( this._entries.length > 0 ) {
                this._entries = [];
                // console.log( "[EscapeDialogStack] Cleared stack." );
            }
            return true;
        }

        private onCloseTop(): boolean {
            const next = this.peek();
            if ( !next ) {
                this.postFallbackMessages();
                return false;
            }

            this.removeEntry( next.id );
            // console.log( `[EscapeDialogStack] Closing '${next.id}'. Remaining size=${this._entries.length}` );
            for ( const code of next.closeMessages ) {
                Zen.Message.postPriority( code );
            }
            return true;
        }

        private peek(): IEscapeDialogStackEntry | undefined {
            if ( this._entries.length === 0 ) {
                return undefined;
            }
            // Return the first entry (lowest priority number = highest priority = closes first)
            return this._entries[0];
        }

        private sortEntries(): void {
            this._entries.sort( ( a, b ) => {
                if ( a.priority !== b.priority ) {
                    return a.priority - b.priority;
                }
                return a.order - b.order;
            } );
        }

        private normalizeCloseMessages( messages: string | string[] | undefined ): string[] {
            if ( Array.isArray( messages ) ) {
                return messages.filter( Boolean );
            }
            if ( typeof messages === "string" && messages.length > 0 ) {
                return [messages];
            }
            return [];
        }

        private removeEntry( id: string ): boolean {
            const previousLength = this._entries.length;
            this._entries = this._entries.filter( entry => entry.id !== id );
            return this._entries.length !== previousLength;
        }

        private postFallbackMessages(): void {
            if ( !this._config.fallbackCloseMessages?.length ) {
                // console.log( "[EscapeDialogStack] No dialogs to close. Ignoring Escape." );
                return;
            }

            // console.log( "[EscapeDialogStack] Stack empty. Executing fallback messages." );
            for ( const code of this._config.fallbackCloseMessages ) {
                Zen.Message.postPriority( code );
            }
        }

        public clone(): Zen.IBehavior {
            return new EscapeDialogStackBehavior( this._config );
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( EscapeDialogStackBehaviorConfig, EscapeDialogStackBehavior, "consoleEscapeDialogStack" )
    );
}



