module Zen {

    /**
     * Represents the different possible operators configurable in a condition string.
     */
    export enum ConditionOperator {

        /** The evaluated value must equal the following value. */
        EQUAL = "=",

        /** The evaluated value must NOT equal the following value. */
        NOT_EQUAL = "!",

        /** The evaluated value must be greater than the following number. */
        GREATER_THAN = ">",

        /** The evaluated value must be greater than or equal to the following number. */
        GREATER_THAN_OR_EQUAL = ">=",

        /** The evaluated value must be less than the following number. */
        LESS_THAN = "<",

        /** The evaluated value must be less than or equal to the following number. */
        LESS_THAN_OR_EQUAL = "<=",
    }

    /** Condition Subentry. */
    interface IConditionSubentry {
        /** The operator. */
        operator: ConditionOperator;
        /** The target value. */
        targetValue: any;
    }

    /**
     * Represents a single entry in a condition which can be evaluated.
     */
    export class ConditionEntry {

        private static _conditionOperators = [
            ConditionOperator.EQUAL,
            ConditionOperator.NOT_EQUAL,
            ConditionOperator.GREATER_THAN,
            ConditionOperator.GREATER_THAN_OR_EQUAL,
            ConditionOperator.LESS_THAN,
            ConditionOperator.LESS_THAN_OR_EQUAL,
        ];

        private _rawConditionString: string;

        private _subEntries: IConditionSubentry[] = [];

        /**
         * Creates a new condition entry from the provided condition string.
         * @param conditionString The condition string to evaluate as a condition entry.
         */
        public constructor( conditionString: string ) {
            this._rawConditionString = conditionString;
            let conditions = conditionString.split( "&&" );
            for ( const condition of conditions ) {
                this._subEntries.push( this.parseConditionString( condition.trim() ) );
            }
        }

        /**
         * Evaluates whether the passed string could be properly parsed as a condition string.
         * @param conditionString The string to check for valid conditional syntax.
         * @returns True if the string is a valid conditional string, otherwise false.
         */
        public static isValidConditionString( conditionString: string ): boolean {
            for ( const operator of ConditionEntry._conditionOperators ) {
                if ( StringUtilities.startsWith( conditionString, operator ) ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Determines if this entry matches against the passed value based on our operator.
         * @param value The value to compare against.
         * @returns True if the comparison passed, false otherwise.
         */
        public compareAgainst( value: any ): boolean {
            return this._subEntries.every( ( entry ) => {
                switch ( entry.operator ) {
                    case ConditionOperator.EQUAL:
                        return value === entry.targetValue;
                    case ConditionOperator.NOT_EQUAL:
                        return value !== entry.targetValue;
                    case ConditionOperator.GREATER_THAN:
                        return value > entry.targetValue;
                    case ConditionOperator.GREATER_THAN_OR_EQUAL:
                        return value >= entry.targetValue;
                    case ConditionOperator.LESS_THAN:
                        return value < entry.targetValue;
                    case ConditionOperator.LESS_THAN_OR_EQUAL:
                        return value <= entry.targetValue;
                }
            } );
        }

        /**
         * Stands up a new condition entry using the same raw string that this one was stood up with.
         */
        public clone(): ConditionEntry {
            return new ConditionEntry( this._rawConditionString );
        }

        /**
         * Extract an operator from the passed string if it starts with one and sets it as our current operator.
         * @param conditionString The string to extract the operator from.
         * @returns The string with the operator extracted (so everything after)
         */
        private parseConditionString( conditionString: string ): IConditionSubentry {

            let targetValue: any = conditionString;
            const newSubentry: IConditionSubentry = {
                operator: undefined,
                targetValue: undefined
            };

            for ( const operator of ConditionEntry._conditionOperators ) {
                if ( StringUtilities.startsWith( conditionString, operator ) ) {
                    if ( newSubentry.operator === undefined || operator.length > newSubentry.operator.length ) {
                        newSubentry.operator = operator;
                    }
                }
            }

            // If an operator was found, we want to cut it out and trim the string down just to the target value.
            if ( newSubentry.operator !== undefined ) {
                const operatorLength = newSubentry.operator.length;
                targetValue = targetValue.substring( operatorLength ).trim();
            } else {
                newSubentry.operator = ConditionOperator.EQUAL;
            }

            // If the withdrawn value fails a NaN check, then it should be able to be parsed as a number.
            if ( !isNaN( targetValue ) ) {
                newSubentry.targetValue = parseFloat( targetValue );

                // Then, specifically check for certain values like booleans, undefined, and null.
            } else if ( targetValue === "true" || targetValue === "false" ) {
                newSubentry.targetValue = Boolean( targetValue );
            } else if ( targetValue === "undefined" ) {
                newSubentry.targetValue = undefined;
            } else if ( targetValue === "null" ) {
                newSubentry.targetValue = null;

                // If it gets to this point then it's some other value type which we should just store and compare directly.
            } else {
                newSubentry.targetValue = targetValue;
            }

            return newSubentry;
        }
    }
}