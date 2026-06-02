
/**
 * Titan definitions for logging analytics events. No further documentation is provided
 */
module Zen.CasinoSystemAdapter {

    // tslint:disable: completed-docs interface-over-type-literal

    export type AnalyticsContextValue = string | number | boolean | null | undefined;

    export type AnalyticsContext = {
        [id: string]: AnalyticsContextValue;
    };

    export interface IAnalyticsEventData {
        name?: string;
        id?: number;
        value?: AnalyticsContextValue;
        local?: AnalyticsContext;
        session?: string[];
    }
}