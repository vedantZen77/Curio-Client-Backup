module Zen.GameServiceAdapter {

    /**
     * Enumeration of user types, as provided by ASF
     */
    export enum ASFUserType {

        /**
         * Undefined user type.
         */
        UNDEFINED       = -1,
        
        /**
         * User is playing in real-money mode.
         */
        REAL            = 0,
        
        /**
         * User is playing in guest mode.
         */
        GUEST           = 1,
        
        /**
         * User is playing in competition/tournament mode.
         */
        COMPETITION     = 2,
        
        /**
         * User is playing in maintenance mode.
         */
        MAINTENANCE     = 3,
        
        /**
         * User is playing in pub mode.
         */
        PUB             = 4,
        
        /**
         * User is playing in demo mode.
         */
        DEMO            = 5,
    }
}