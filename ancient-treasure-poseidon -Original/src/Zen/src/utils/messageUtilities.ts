/// <reference path="../message/messagePackage.ts" />

module Zen {

    /**
     * Provides utility methods for interacting with messages.
     */
    export class MessageUtilities {

        /**
         * Private constructor for singleton pattern
         */
        private constructor() {
        }

        /**
         * Method provided for backward compatibility in parsing "ISimpleMessage" definitions into
         * "MessagePackage" objects
         * @param config The IMessagePackage or ISimpleMessage configuration
         */
        public static generateMessagePackage( config: any ): IMessagePackage {
            if ( config !== undefined ) {
                let messagePackage = new MessagePackage();
                messagePackage.code = config.code;
                messagePackage.parcel = config.parcel;
                if ( config.isPriority !== undefined ) {
                    messagePackage.postType = ( ( config.isPriority === true ) ? MessagePostType.POST_PRIORITY : MessagePostType.POST );
                } else if ( config.postType !== undefined ) {
                    messagePackage.postType = config.postType;
                } else {
                    messagePackage.postType = MessagePostType.POST;
                }
                return messagePackage;
            }
            return undefined;
        }

        /**
         * Method provided for backward compatibility in parsing "ISimpleMessage" definitions into
         * "MessagePackage" objects
         * @param config The array of IMessagePackage or ISimpleMessage configurations
         */
        public static generateMessagePackageArray( config: any ): IMessagePackage[] {
            if ( config !== undefined ) {
                let packages: IMessagePackage[] = [];

                if ( config.length !== undefined ) {
                    for ( let packageConfig of config ) {
                        packages.push( MessageUtilities.generateMessagePackage( packageConfig ) );
                    }
                } else if ( config.code !== undefined ) {
                    packages.push( MessageUtilities.generateMessagePackage( config ) );
                }
                if ( packages.length > 0 ) {
                    return packages;
                }
            }
            return undefined;
        }

    }
}