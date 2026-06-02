/// <reference path="../../enums/telemetry/analyticsData.ts" />
/// <reference path="../../enums/client/clientData.ts" />
/// <reference path="../../enums/slots/systemSettingData.ts" />

module Zen.Slots {

    /**
     * Data provider for analytics
     */
    export class AnalyticsProvider implements IDataProvider {

        /**
         * The provider's name
         */
        public readonly name: string = "AnalyticsProvider";


        /**
         * Destroy the container
         */
        public destroy(): void {
            DataManager.unregisterProvider( this );
        }

        /**
         * Get a property value from the data container
         * @param propertyName Property name
         * @param param Additional parameters
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {

                case Zen.Slots.AnalyticsData.SOUND_BACKGROUND:
                    value = (
                        Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.HAS_SOUND_CONTROLS ) &&
                        Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL ) &&
                        Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_BACKGROUND )
                    );
                    break;
                case Zen.Slots.AnalyticsData.SOUND_GAME:
                    value = (
                        Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.HAS_SOUND_CONTROLS ) &&
                        Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL ) &&
                        Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_GAME )
                    );
                    break;
            }

            return ( value as T );
        }
    }

    Zen.DataManager.registerProvider( new AnalyticsProvider() );
}