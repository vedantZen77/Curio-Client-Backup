module Zen {

    /**
     * Represents a single swtich option to be used with SwitchInsertAction<T>.
     * Type must match the action.
     */
    interface IActionSwitchOption<T> {

        /**
         * Values to be checked against.
         */
        values: T[];

        /**
         * Flags this option as the default option. Only one option per switch may
         * have this set to true. Optional.
         */
        isDefault?: boolean;

        /**
         * The actions to be executed for this option.
         */
        actions: Zen.IAction[];
    }

    /**
     * Appends actions based on the value passed in and provided switch values.
     * @deprecated Prefer extending BaseActionBuilder and using build conditions to do runtime conditional addition of actions.
     */
    export class SwitchInsertAction<T> extends Zen.BaseAction {

        private _value: T;
        private _options: IActionSwitchOption<T>[] = [];
        private _actionQueue: Zen.IActionQueue;
        private _defaultOption: IActionSwitchOption<T>;

        /**
         * Creates a new SwitchInsertAction.
         * @param value The value to be evaluated.
         * @param actionQueue The action queue to insert actions into.
         * @param options The switch options to be used.
         */
        public constructor( value: T, actionQueue: Zen.IActionQueue, options: IActionSwitchOption<T>[] ) {
            super();

            if ( !Utilities.exists( value ) ) {
                throw new Error( "SwitchInsertAction requires parameter 'value' to be defined." );
            }
            this._value = value;

            if ( !Utilities.exists( actionQueue ) ) {
                throw new Error( "SwitchInsertAction requires parameter 'actionQueue' to be defined." );
            }
            this._actionQueue = actionQueue;

            if ( !Utilities.exists( options ) ) {
                throw new Error( "SwitchInsertAction requires parameter 'options' to be defined." );
            }
            this._options = options;

            for ( let option of this._options ) {
                if ( option.isDefault ) {
                    if ( Utilities.exists( this._defaultOption ) ) {
                        throw new Error( "SwitchInsertAction cannot have more than one default option!" );
                    } else {
                        this._defaultOption = option;
                    }
                }
            }
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._value = undefined;
            this._options = undefined;
            this._actionQueue = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            let inserted: boolean = false;

            // Iterate the options to see if any meet the criteria. If so, insert.
            for ( let option of this._options ) {
                if ( ( option.values !== undefined ) && ( option.values.indexOf( this._value ) !== -1 ) ) {
                    this._actionQueue.insertMultiple( option.actions );
                    inserted = true;
                    break;
                }
            }

            // If no option was used, insert default actions if they exist.
            if ( !inserted && Utilities.exists( this._defaultOption ) ) {
                this._actionQueue.insertMultiple( this._defaultOption.actions );
            }
            this.complete();
        }
    }
}