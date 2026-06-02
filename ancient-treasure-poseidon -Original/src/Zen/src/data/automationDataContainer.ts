/// <reference path="../managers/dataManager.ts" />

module Zen {

    /**
     * A data container used for automation items.
     */
    export class AutomationDataContainer implements Zen.IDataContainer {

        private _timers: Zen.Dictionary<number> = {};

        /** The name of this data container. */
        public readonly name: string = "automationData";

        /** Destroys this data container. */
        public destroy(): void {
            this._timers = undefined;
        }

        /**
         * Gets a value using the provided property name and parameter.
         * @param propertyName The name of the property to get.
         * @param param The parameter to be used when getting.
         */
        public getValue<T>( propertyName: any, param?: any ): T {
            let value: any;
            switch ( propertyName ) {
                case AutomationProperties.TIMERS:
                    value = this.extractAutomationTimer( String( param ) );
                    break;
            }

            return value as T;
        }

        /**
         * Sets a value using the provided property name and parameter.
         * @param propertyName The name of the property to be set.
         * @param value The value to set.
         * @param param The parameter to be used when setting.
         */
        public setValue<T>( propertyName: any, value: T, param?: any ): boolean {
            switch ( propertyName ) {
                case AutomationProperties.TIMERS:
                    this.setAutomationTimer( String( param ), Number( value ) );
                    return true;
            }

            return false;
        }

        private extractAutomationTimer( timerName: string ): number {
            let timerValue = this._timers[timerName];
            if ( !Utilities.exists( timerValue ) ) {
                zenDiagnostics.warn( "Unable to find automation timer: " + timerName );
            }
            return timerValue;
        }

        private setAutomationTimer( timerName: string, value: number ): void {
            this._timers[timerName] = value;
        }
    }

    // Create and register the container.
    Zen.DataManager.registerContainer( new AutomationDataContainer() );
}