// Inject into performance for easy access from tools
performance.timing["zen"] = {};

// Set alias for easy access from code
const zenPerformance: any = performance.timing["zen"] as any;

module TimingPerformance {

    /** Utility class for performance timing of Zen game items */
    export class ZenPerformance {

        /** Object for storing timing information */
        public static timings: any = {};

        /** Singleton instance */
        public static instance: ZenPerformance;

        public constructor() {
            if ( typeof ZenPerformance.instance === "undefined" ) {
                ZenPerformance.instance = this;
            } else {
                return this;
            }
            ZenPerformance.timings.game = {} as any;
        }

        /**
         * Initializes the game performance timing variables
         */
        public static initGamePerformance() {
            zenPerformance["game"] = {} as any;
            zenPerformance["game"]["setup"] = {} as any;
        }

        /**
         * Records a beginning or ending timestamp dependent upon the boolean isBegin under the zenPerformance object
         * following either zenPerformance.heading.methodName or zenPerformance.heading.subheading.methodName
         * depending upon the presence of a value in the parameter, subheading
         * @param methodName The method name you are recording a timestamp for
         * @param heading The uppermost heading under zenPerformance you wish to record a value (usually a game feature or level name)
         * @param subheading The nextmost heading; usually only used when recoding for particular levels
         * @param isBegin A boolean. True indicates that we are recording a start time; false means record an end time and the duration between end and start
         */
        public static stampPerformanceMethod( methodName: string, heading: string, subheading?: string, isBegin?: boolean ) {
            let qualifier: string = "Begin";

            if ( !isBegin ) { // qualifier can be "Begin" or "End" -- and that's it
                qualifier = "End";
            } else {
                qualifier = "Begin";
            }

            if ( !methodName || methodName === "" ) {
                methodName = "unknown";
            }

            let id = methodName + qualifier;

            if ( typeof zenPerformance[heading] === "undefined" ) {
                zenPerformance[heading] = {} as any;
            }
            if ( !subheading ) {
                if ( typeof zenPerformance[heading][methodName] === "undefined" ) {
                    zenPerformance[heading][methodName] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading][methodName][id] = performance.now();
                if ( !isBegin ) { // we need to calculate the total time if this is an "End" stamp
                    zenPerformance[heading][methodName][methodName + "TotalTime"] = zenPerformance[heading][methodName][id] -
                        zenPerformance[heading][methodName][methodName + "Begin"];
                }
            } else {
                if ( typeof zenPerformance[heading][subheading] === "undefined" ) {
                    zenPerformance[heading][subheading] = {} as any;
                }
                if ( typeof zenPerformance[heading][subheading][methodName] === "undefined" ) {
                    zenPerformance[heading][subheading][methodName] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading][subheading][methodName][id] = performance.now();
                if ( !isBegin ) {
                    zenPerformance[heading][subheading][methodName][methodName + "TotalTime"] = zenPerformance[heading][subheading][methodName][id] -
                        zenPerformance[heading][subheading][methodName][methodName + "Begin"];
                }
            }
        }

        /**
         * Records the construction start time from time origin under the zenPerformance object heading
         * @param heading the zenPerformance member name to record timing under
         */
        public static stampConstructionStart( heading: string ) {
            if ( typeof zenPerformance[heading] === "undefined" ) {
                zenPerformance[heading] = {} as any;
            }
            // performance.now(); is called at the end so it can track all of the time it takes to process,
            // including the time it takes to capture and process the timestamps
            zenPerformance[heading].constructionBegin = performance.now();
        }

        /**
         * Records the construction end time from time origin under the zenPerformance object heading
         * @param heading the zenPerformance member name to record timing under
         */
        public static stampConstructionEnd( heading: string ) {
            if ( typeof zenPerformance[heading] === "undefined" ) {
                zenPerformance[heading] = {} as any;
            }

            // performance.now(); is called at the end so it can track all of the time it takes to process,
            // including the time it takes to capture and process the timestamps
            zenPerformance[heading].constructionEnd = performance.now();
            zenPerformance[heading].constructionTotalTime = zenPerformance[heading].constructionEnd - zenPerformance[heading].constructionBegin;
        }

        /**
         * Records a begining timestamp under the subcategory of setup
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampSetupStart( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "setup", heading, subheading, true );
        }

        /**
         * Records the ending timestamp under the subcategory of setup
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampSetupEnd( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "setup", heading, subheading, false );
        }

        /**
         * Records a begining timestamp under the subcategory of preload
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampPreloadStart( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "preload", heading, subheading, true );
        }

        /**
         * Records the ending timestamp under the subcategory of preload
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampPreloadEnd( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "preload", heading, subheading, false );
        }

        /**
         * Records a begining timestamp under the subcategory of load
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampLoadStart( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "load", heading, subheading, true );
        }

        /**
         * Records the ending timestamp under the subcategory of load
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampLoadEnd( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "load", heading, subheading, false );
        }

        /**
         * Records a begining timestamp under the subcategory of preupdate
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampPreupdateStart( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "preupdate", heading, subheading, true );
        }

        /**
         * Records the ending timestamp under the subcategory of preupdate
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampPreupdateEnd( heading: string, subheading?: string ) {
            ZenPerformance.stampPerformanceMethod( "preupdate", heading, subheading, false );
        }

        /**
         * Records a first update begin timestamp under the subcategory of update 
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampFirstUpdateStart( heading: string, subheading?: string ) {
            if ( typeof zenPerformance[heading] === "undefined" ) {
                zenPerformance[heading] = {} as any;
            }
            if ( !subheading ) {
                if ( typeof zenPerformance[heading]["update"] === "undefined" ) {
                    zenPerformance[heading]["update"] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading]["update"].firstUpdateBegin = performance.now();
            } else {
                if ( typeof zenPerformance[heading][subheading] === "undefined" ) {
                    zenPerformance[heading][subheading] = {} as any;
                }
                if ( typeof zenPerformance[heading][subheading]["update"] === "undefined" ) {
                    zenPerformance[heading][subheading]["update"] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading][subheading]["update"].firstUpdateBegin = performance.now();
            }
        }

        /**
         * Records the first update ending timestamp under the subcategory of preupdate
         * @param heading the name of the object or method the timestamp is recording
         * @param subheading optional subobject or method the timestamp will record under
         */
        public static stampFirstUpdateEnd( heading: string, subheading?: string ) {
            if ( typeof zenPerformance[heading] === "undefined" ) {
                zenPerformance[heading] = {} as any;
            }

            if ( !subheading ) {
                if ( typeof zenPerformance[heading]["update"] === "undefined" ) {
                    zenPerformance[heading]["update"] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading]["update"].firstUpdateEnd = performance.now();
                zenPerformance[heading]["update"].firstUpdateTotalTime = zenPerformance[heading]["update"].firstUpdateEnd -
                    zenPerformance[heading]["update"].firstUpdateBegin;
            } else {
                if ( typeof zenPerformance[heading][subheading] === "undefined" ) {
                    zenPerformance[heading][subheading] = {} as any;
                }

                if ( typeof zenPerformance[heading][subheading]["update"] === "undefined" ) {
                    zenPerformance[heading][subheading]["update"] = {} as any;
                }

                // performance.now(); is called at the end so it can track all of the time it takes to process,
                // including the time it takes to capture and process the timestamps
                zenPerformance[heading][subheading]["update"].firstUpdateEnd = performance.now();
                zenPerformance[heading][subheading]["update"].firstUpdateTotalTime = zenPerformance[heading][subheading]["update"].firstUpdateEnd -
                    zenPerformance[heading][subheading]["update"].firstUpdateBegin;
            }
        }

        /**
         * Sets up the performance objects used to record timing metrics for a level named levelName
         * @param levelName the name of the level for which performance timing metrics are to be initialized
         */
        public static initLevelPerformance( levelName: string ) {
            if ( !zenPerformance[levelName] ) {
                zenPerformance[levelName] = {} as any;
            }
            if ( !zenPerformance[levelName]["load"] ) {
                zenPerformance[levelName]["load"] = {} as any;
                zenPerformance[levelName]["load"]["views"] = {} as any;
            }

            if ( !zenPerformance[levelName]["preload"] ) {
                zenPerformance[levelName]["preload"] = {} as any;
            }

            if ( !zenPerformance[levelName]["setup"] ) {
                zenPerformance[levelName]["setup"] = {} as any;
                zenPerformance[levelName]["setup"]["views"] = {} as any;
            }

            if ( !zenPerformance[levelName]["update"] ) {
                zenPerformance[levelName]["update"] = {} as any;
                zenPerformance[levelName]["update"]["views"] = {} as any;
            }

            if ( !zenPerformance[levelName]["preupdate"] ) {
                zenPerformance[levelName]["preupdate"] = {} as any;
            }
            zenPerformance[levelName]["preupdate"]["views"] = {} as any;
            zenPerformance[levelName]["preupdate"]["scene"] = {} as any;
            zenPerformance[levelName]["preupdate"]["activation"] = {} as any;
        }

        /**
         * Mark a performance time stamp (milliseconds since performance time-origin) in a level listed under ZenPerformance.timings under variable title
         * @param levelName = the name of the level
         * @param title - the name of the variable you would like to add or change to reflect a timestamp at the moment timeStamp is called
         */
        public static timeStampLevel( levelName: string, title: string ) {
            let timeStamp = performance.now();
            if ( typeof ZenPerformance.timings[levelName] === "undefined" ) {
                ZenPerformance.timings[levelName] = {};
            }
            ZenPerformance.timings[levelName][title] = timeStamp;
        }

        /**
         * Record the start and end time difference in milliseconds in the timings object defined by the levelName under the variable title.
         * @param levelName
         * @param title
         * @param startTime
         * @param endTime
         */
        public static timeDifferenceLevel( levelName: string, title: string, startTime: number, endTime: number ) {
            if ( typeof ZenPerformance.timings[levelName] === "undefined" ) {
                ZenPerformance.timings[levelName] = {};
            }
            ZenPerformance.timings[levelName][title] = endTime - startTime;
        }
    }
}

const timingPerformance = TimingPerformance.ZenPerformance.instance;
