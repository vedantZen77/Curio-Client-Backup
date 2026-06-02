module Zen {

    /**
     * Provides utility methods for interacting with time and time formatting.
     */
    export class TimeUtilities {

        /**
         * Gets the current unix time.
         * @returns The current time in seconds.
         */
        public static get currentTime(): number {
            return Date.now() / 1000;
        }

        /**
         * Generates a time string formatted as hours:minutes:seconds given a number of seconds.
         * @param numSeconds The number of seconds to generate a time string for.
         * @returns A string representing the provided number of seconds as hours:minutes:seconds.
         */
        public static secondsAsTimer( numSeconds: number ): string {
            const hours: number = Math.floor( numSeconds / 3600 );
            const minutes: number = Math.floor( numSeconds / 60 ) % 60;
            const seconds: number = Math.floor( numSeconds ) % 60;

            return StringUtilities.pad( hours, 2 ) + ":" + StringUtilities.pad( minutes, 2 ) + ":" + StringUtilities.pad( seconds, 2 );
        }

        /**
         * Returns a string which describes the time difference between two dates in one of the following forms:
         *   Y Years M Months Ago
         *   M Months W Weeks Ago
         *   W Weeks D Days Ago
         *   D Days h Hours Ago
         *   h Hours m Minutes Ago
         *   m Minutes s Seconds Ago
         * Which one is used depends upon the first temporal unit that is greater than 0 (e.g. if they are more than a year apart,
         * the first form will be used, while if they are only over a day apart, the fourth one will be used). The second unit
         * is also only shown if showTwoUnits is true.
         *
         * This is using an approximation for calculating months based on 4.333333 weeks that are 7 days long with years
         * being 12 of those months. It does not perfectly take into account specific days in a month, leap years, leap
         * centuries, and millenia adjustments, but it's fairly accurate especially given the non-specificity of the
         * returned formatted string for large time differentials.
         *
         * @param startDate Start date to use for the time difference history.
         * @param endDate End date to use for the time difference history.
         * @param showTwoUnits Optional. Whether or not two units should be shown (the first non-zero unit and the one after it). Default false,
         *      in which case just one unit is shown.
         * @param localizedTimeUnits Optional. A mapping of the English version of each time unit (both singular and plural) to the localized version.
         *      Defaults to English.
         * @returns A string representing the time difference between the provided dates.
         */
        public static formatHistoryString(
            startDate: Date,
            endDate: Date,
            showTwoUnits: boolean = false,
            localizedTimeUnits: Dictionary<string> = {}
        ): string {
            if ( startDate > endDate ) {
                zenDiagnostics.error( "TimeUtilities::formatHistoryString() - The provided startDate was after the endDate" );
                return undefined;
            }

            const differenceInMillis: number = endDate.getTime() - startDate.getTime();
            return TimeUtilities.formatIntervalHistoryString( differenceInMillis, showTwoUnits, localizedTimeUnits );
        }

        /**
         * Like formatHistoryStringBy, but the delta is inputed instead of calculated.
         * Returns a string which describes the time difference between two dates in one of the following forms:
         *   Y Years M Months Ago
         *   M Months W Weeks Ago
         *   W Weeks D Days Ago
         *   D Days h Hours Ago
         *   h Hours m Minutes Ago
         *   m Minutes s Seconds Ago
         * Which one is used depends upon the first temporal unit that is greater than 0 (e.g. if they are more than a year apart,
         * the first form will be used, while if they are only over a day apart, the fourth one will be used). The second unit
         * is also only shown if showTwoUnits is true.
         *
         * This is using an approximation for calculating months based on 4.333333 weeks that are 7 days long with years
         * being 12 of those months. It does not perfectly take into account specific days in a month, leap years, leap
         * centuries, and millenia adjustments, but it's fairly accurate especially given the non-specificity of the
         * returned formatted string for large time differentials.
         * 
         * @param milliseconds The delta time difference to represent, in milliseconds.
         * @param showTwoUnits Optional. Whether or not two units should be shown (the first non-zero unit and the one after it). Default false,
         *      in which case just one unit is shown.
         * @param localizedTimeUnits Optional. A mapping of the English version of each time unit (both singular and plural) to the localized version.
         *      Defaults to English.
         * @returns A string representing how along ago the specified number of milliseconds was.
         */
        public static formatIntervalHistoryString( milliseconds: number, showTwoUnits: boolean = false, localizedTimeUnits: Dictionary<string> = {} ): string {
            if ( isNaN( milliseconds ) || milliseconds < 0 ) {
                return "";
            }

            // Calculate the amount of seconds, mins, etc. in the given number of milliseconds
            const timings = {};
            let seconds: number = Math.floor( milliseconds / 1000 );
            let minutes: number = seconds / 60;
            let hours: number = minutes / 60;
            let days: number = hours / 24;
            let weeks: number = days / 7;
            let months: number = weeks / 4.333333;
            timings["Second"] = Math.floor( seconds % 60 );
            timings["Minute"] = Math.floor( minutes % 60 );
            timings["Hour"] = Math.floor( hours % 24 );
            timings["Day"] = Math.floor( days % 7 );
            timings["Week"] = Math.floor( weeks % 4.333333 );
            timings["Month"] = Math.floor( months % 12 );
            timings["Year"] = Math.floor( months / 12 );

            // Store all of the timing values so we can easily iterate to load their localized strings or check the timings calculated above
            const timeUnits: string[] = ["Year", "Month", "Week", "Day", "Hour", "Minute", "Second"];

            // Prefix is for special cases where 'ago' goes in front. Note that in this case it should have a space after it in the lang file.
            const localAgoPrefix: string = Utilities.exists( localizedTimeUnits["AgoPrefix"] ) ? localizedTimeUnits["AgoPrefix"] : "";
            const localAgoSuffix: string = Utilities.exists( localizedTimeUnits["AgoSuffix"] ) ? localizedTimeUnits["AgoSuffix"] : "Ago";

            let formattedString: string = localAgoPrefix;
            let unitsLeftToShow: number = showTwoUnits ? 2 : 1;
            let hasFoundNonzero: boolean = false;
            let local = {};

            // Main loop for getting localized values and building out the string from them
            for ( const unit of timeUnits ) {

                // Set the default value for each time unit in the localized units to the English version
                if ( !localizedTimeUnits[unit] ) {
                    localizedTimeUnits[unit] = unit;
                }
                if ( !localizedTimeUnits[unit + "s"] ) {
                    localizedTimeUnits[unit + "s"] = unit + "s";
                }

                // Default to the singular value, but if it's > 1 append "s" to get the plural one.
                let key = unit;
                if ( timings[unit] !== 1 ) {
                    key += "s";
                }
                let localized = localizedTimeUnits[key] ? localizedTimeUnits[key] : key;
                local[unit] = localized;

                // We don't display 0 values unless it's after a non-zero one
                if ( timings[unit] === 0 && !hasFoundNonzero ) {
                    continue;
                } else {
                    // This ensures the next unit is shown regardless of if it's zero
                    hasFoundNonzero = true;
                }

                // Append to the string
                formattedString += timings[unit] + " " + localized;
                --unitsLeftToShow;

                // If we're supposed to show another unit, there should be a space between it and this one
                if ( unitsLeftToShow > 0 ) {
                    formattedString += " ";
                } else {
                    formattedString += " " + localAgoSuffix;
                    break;
                }
            }

            // If we got to this point and we're still meant to show another unit, it means either all units were zero or only the seconds were
            // non-zero but we were meant to show two units. In either case, we'll just manually set the string to show both minutes and seconds.
            if ( unitsLeftToShow > 0 ) {
                if ( showTwoUnits ) {
                    formattedString = `${localAgoPrefix}${timings["Minute"]} ${local["Minute"]} ${timings["Second"]} ${local["Second"]} ${localAgoSuffix}`;
                } else {
                    formattedString = `${localAgoPrefix}${timings["Second"]} ${local["Second"]} ${localAgoSuffix}`;
                }
            }

            return formattedString.trim();
        }
    }
}