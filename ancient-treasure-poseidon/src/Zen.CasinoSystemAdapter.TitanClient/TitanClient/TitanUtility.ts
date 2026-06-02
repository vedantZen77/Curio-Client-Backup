module Zen.CasinoSystemAdapter {

    /**
     * Utility methods used by the TitanClient
     */
    export class TitanUtility {

        /**
         * Convert XML to JSON. This mirrors functionality within V and within the DebugClient
         * @param xml 
         */
        public static xmlToJson( xml: any ): any {
            let obj: any = {};

            if ( xml.nodeType === 1 ) { // element
                // do attributes
                if ( xml.attributes.length > 0 ) {
                    obj.attributes = {};
                    for ( let j = 0; j < xml.attributes.length; j++ ) {
                        let attribute = xml.attributes.item( j );
                        obj.attributes[attribute.nodeName] = attribute.nodeValue;
                    }
                }
            } else if ( xml.nodeType === 3 ) { // text
                obj = xml.nodeValue;
            }

            // do children
            if ( xml.hasChildNodes() ) {
                for ( let i = 0; i < xml.childNodes.length; i++ ) {
                    let item = xml.childNodes.item( i );
                    let nodeName = item.nodeName;

                    if ( nodeName.substr( 0, 14 ) === "#cdata-section" ) {
                        // tuck it into a "#text" field as this simulates what V does.
                        obj["#text"] = JSON.parse( item.wholeText );
                        continue;
                    }
                    // } else if ( nodeName.substr( 0, 1 ) === "#" ) {
                    //     continue;
                    // }

                    if ( typeof ( obj[nodeName] ) === "undefined" ) {
                        obj[nodeName] = this.xmlToJson( item );
                    } else {
                        if ( typeof ( obj[nodeName].push ) === "undefined" ) {
                            let old = obj[nodeName];
                            obj[nodeName] = [];
                            obj[nodeName].push( old );
                        }
                        obj[nodeName].push( this.xmlToJson( item ) );
                    }
                }
            }
            return obj;
        }
    }
}