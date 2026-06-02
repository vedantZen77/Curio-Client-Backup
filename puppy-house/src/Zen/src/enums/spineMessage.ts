module Zen {

    /** Collection of message codes for spine */
    export enum SpineMessage {

        /** Spine Event */
        SPINE_EVENT = "SPINE_EVENT",

        /** Spine Complete */
        SPINE_COMPLETE = "SPINE_COMPLETE",

        /** Spine Sequence Complete */
        SPINE_SEQUENCE_COMPLETE = "SPINE_SEQUENCE_COMPLETE",

        /** Spine Start */
        SPINE_START = "SPINE_START",

        /** Spine End */
        SPINE_END = "SPINE_END",

        /** Spine Dispose */
        SPINE_DISPOSE = "SPINE_DISPOSE",

        /** Spine Interrupted */
        SPINE_INTERRUPTED = "SPINE_INTERRUPTED"
    }
}