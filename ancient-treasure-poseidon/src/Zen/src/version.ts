module Zen {
    /**
     * Engine version information.
     */
    export class Version {

        /**
         * Gets the major version.
         */
        public static readonly MAJOR: number = 2;

        /**
         * Gets the minor version.
         */
        public static readonly MINOR: number = 0;

        /**
         * Gets the build version.
         */
        public static readonly BUILD: number = 0;

        /**
         * Gets the revision.
         */
        public static readonly REVISION: number = 1000;

        /**
         * Gets the type of build.
         */
        public static readonly BUILD_TYPE: string = "Develop";
        // public static readonly BUILD_TYPE: string = "Release";

        private static _saidHello: boolean = false;

        /**
         * Gets a string representation of the version of Zen.
         */
        public static getString() {
            return ( Version.MAJOR + "." + Version.MINOR + "." + Version.BUILD + "." + Version.REVISION );
        }

        /**
         * Prints a friendly console log message describing the library name and version.
         */
        public static sayHello() {
            if ( Version._saidHello ) {
                return;
            }

            if ( navigator.userAgent.toLowerCase().indexOf( "chrome" ) > -1 ) {
                let args = [
                    "\n %c %c %c Zen.js " + Version.getString() + " - ⚜ " + Version.BUILD_TYPE + " ⚜  %c Mahi Gaming" + " %c " + "%c %c ♦%c♣%c♥%c♠ \n\n",
                    "background: #66FFFF; padding:5px 0;",
                    "background: #66FFFF; padding:5px 0;",
                    "color: #66FFFF; background: #66CC99; padding:5px 0;",
                    "background: #66FFFF; padding:5px 0;",
                    "background: #66FFFF; padding:5px 0;",
                    "background: #66FFFF; padding:5px 0;",
                    "color: #CC0033; background: #fff; padding:5px 0;",
                    "color: #222222; background: #fff; padding:5px 0;",
                    "color: #CC0033; background: #fff; padding:5px 0;",
                    "color: #222222; background: #fff; padding:5px 0;"
                ];

                window.console.log.apply( console, args as [any?, ...any[]] );
            } else if ( window.console ) {
                window.console.log( "Zen.js " + Version.getString() + " - " + Version.BUILD_TYPE + " - ♦ ♣ ♥ ♠ Mahi Gaming" );
            }

            Version._saidHello = true;
        }
    }
}