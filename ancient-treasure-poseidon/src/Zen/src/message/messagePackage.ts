module Zen {

    /**
     * Reads configs for any kind of message to be sent as post or priorityPost. 
     * Can take JSON parameters:
     * @postType {string} - The post type to use, either "post" or "postPriority".
     * @code {string} - the address to send the message to
     * @parcel {any} - data to send with the message
     * Send the message from any class via Zen.Message.postPackage(thePackage);
     */
    export class MessagePackage implements IMessagePackage {

        /**
         * Message service type to send: "post", "postPriority"
         */
        protected _postType: Zen.MessagePostType = Zen.MessagePostType.POST;

        /**
         * Message code address to send the message on. Ones with a null code will not be posted went using standard package posting methods.
         */
        public code: string;

        /**
         * Data object to send in the message as a parcel.
         */
        public parcel: any;

        /**
         * (Optional) Whether or not complex string replacements should be run against this package before it is processed.
         */
        public doComplexParsing: boolean = false;

        /**
         * Stands up a new message package, optionally auto-populating from a given configuration.
         * @param jsonConfiguration The configuration to populate from.
         */
        public constructor( jsonConfiguration?: any, defaultPostType: MessagePostType = MessagePostType.POST ) {
            if ( Zen.Utilities.exists( jsonConfiguration ) ) {
                this.populateFromJson( jsonConfiguration, defaultPostType );
            }
        }

        /**
         * Generates multiple message packages from an array of either raw strings or message package objects.
         * @param rawMessageArray The array of objects to parse as message packages.
         * @param defaultPostType The default post type to assign to built message packages if they don't have one configured.
         * @returns The passed objects parsed as message packages.
         */
        public static fromJsonArray(
            // tslint:disable-next-line: array-type
            rawMessageArray: Array<string | IMessagePackage>,
            defaultPostType: MessagePostType = MessagePostType.POST
        ): MessagePackage[] {

            // Bail early if there raw array isn't valid.
            if ( !Zen.Utilities.exists( rawMessageArray ) ) {
                return [];
            }

            const parsedPackages: MessagePackage[] = [];

            for ( let rawMessageConfig of ArrayUtilities.wrapAsArray( rawMessageArray ) ) {

                // If the config is a string, built it into a package so we can assign our default post type.
                if ( typeof rawMessageConfig === "string" ) {
                    rawMessageConfig = {
                        code: rawMessageConfig,
                        postType: defaultPostType,
                    };
                } else if ( rawMessageConfig.postType === undefined ) {

                    // Otherwise it's already a package so we can just re-assign the post type if it doesn't have one.
                    rawMessageConfig.postType = defaultPostType;
                }

                parsedPackages.push( new MessagePackage( rawMessageConfig ) );
            }

            return parsedPackages;
        }

        /**
         * Gets the protected post type. It is protected for safety so it can't be modified to an invalid post type after package creation.
         */
        public get postType(): Zen.MessagePostType {
            return this._postType;
        }

        /**
         * Sets the protected post type. It is protected for safety so it can't be modified to an invalid post type after package creation.
         * @param newPostType The new message post type this package should use.
         */
        public set postType( newPostType: Zen.MessagePostType ) {

            // Validate and set postType parameter. Even though the parameter is strongly typed, we still validate via a switch in case
            // the parameter is passed via something like an "any" typed JSON parameter.
            for ( const postTypeKey of Object.keys( Zen.MessagePostType ) ) {
                if ( Zen.MessagePostType[postTypeKey] === newPostType ) {
                    this._postType = newPostType;
                    return;
                }
            }
            throw new Error( "MessagePackage - The postType " + newPostType + " is not a valid post type. Valid options: " +
                Object.keys( Zen.MessagePostType ).map( ( postTypeKey ) => Zen.MessagePostType[postTypeKey] ) );
        }

        /**
         * Call this and provide a json to convert the data into the MessagePackage format
         * @param jsonConfiguration {json} - a json object to grab data from
         * @param defaultPostType The message post type to use by default if one wasn't explicitly configured.
         */
        public populateFromJson( jsonConfiguration: any, defaultPostType: MessagePostType = MessagePostType.POST ): void {

            // Use defaults if the format is just a code (string)
            if ( typeof jsonConfiguration === "string" ) {
                this.code = jsonConfiguration;
                this.postType = defaultPostType;
            } else {

                // Set message code string
                if ( jsonConfiguration.code !== undefined ) {
                    this.code = String( jsonConfiguration.code );
                } else {
                    throw new Error( "MessagePackage requires field named 'code' to be defined within the enter message packets." );
                }

                // Can take same format as messageStates
                if ( Zen.Utilities.exists( jsonConfiguration.postType ) ) {
                    this.postType = jsonConfiguration.postType;
                } else {
                    this.postType = defaultPostType;
                }

                // Set parcel
                if ( jsonConfiguration.parcel !== undefined ) {
                    this.parcel = jsonConfiguration.parcel;
                }

                // Set doComplexParsing setting.
                if ( jsonConfiguration.doComplexParsing !== undefined ) {
                    this.doComplexParsing = jsonConfiguration.doComplexParsing;
                }
            }
        }
    }
}