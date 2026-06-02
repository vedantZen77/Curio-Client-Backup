module Zen {

    /**
     * A utility class which parses the current query string and provides a dictionary of those values.
     */
    export class QueryStringHelper {

        private static readonly CURRENT_QUERY_STRING_MAP: Dictionary<string> = {};

        /**
         * Singleton constructor
         */
        private constructor() {
        }

        /**
         * Gets the dictionary of parsed key-value pairs from the current query string. Should be
         * referenced after parse() is called.
         */
        public static getValue( key: string ): string {
            return QueryStringHelper.CURRENT_QUERY_STRING_MAP[key.toLowerCase()];
        }

        /**
         * Parses the current query string and sets up the dictionary in this class.
         */
        public static parse(): void {

            // Get the separate key-value query string parameters in the current URL as an array.
            const queryString = location.search.substring( 1 );
            const keyValuePairs = queryString.split( "&" );

            // Split each element into the key and value and store them in the core dictionary.
            for ( const keyValuePair of keyValuePairs ) {
                let key = keyValuePair.split( "=" );
                if ( key.length > 1 ) {
                    QueryStringHelper.CURRENT_QUERY_STRING_MAP[QueryStringHelper.decode( key[0] ).toLowerCase()] =
                        QueryStringHelper.decode( key[1] );
                }
            }
        }

        private static decode( encodedString: string ): string {
            return decodeURIComponent( encodedString.replace( /\+/g, " " ) );
        }
    }

    QueryStringHelper.parse();
}