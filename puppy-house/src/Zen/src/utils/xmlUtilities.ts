module Zen {

    /**
     * Provides utility methods for interacting with XML objects.
     */
    export class XmlUtilities {

        /**
         * Converts an XML object to a name/value pair dictionary.
         * @param xmlObject The XML object to split into a dictionary.
         * @param omitList Optional. The list of attributes which should not be stored in the generated map.
         * @returns A dictionary containing the XML fields and non-omitted attributes.
         */
        public static xmlObjectToDictionary( xmlObject: any, omitList?: string[] ): Dictionary<any> {
            if ( !Utilities.exists( xmlObject ) ) {
                return {};
            }

            const result: Dictionary<any> = {};

            // Copy over keys manually, intentionally skipping the attributes sub-object
            for ( const key in xmlObject ) {
                if ( key === "attributes" ) {
                    continue;
                }
                result[key] = xmlObject[key];
            }

            // Store the attributes as strings and only if they weren't omitted.
            for ( const key in xmlObject.attributes ) {
                if ( omitList && omitList.indexOf( key ) >= 0 ) {
                    continue;
                }
                result[key] = String( xmlObject.attributes[key] );
            }

            return result;
        }
    }
}