module Game {

    /**
     * Represents data which has been separated between the game's respective matrices. 
     */
    export interface IMatrixData<T> {

        /**
         * Data pertaining to the bonus matrix.
         */
        bonusMatrix: T;

        /**
         * Data pertaining to the main matrix.
         */
        mainMatrix: T;
    }
}