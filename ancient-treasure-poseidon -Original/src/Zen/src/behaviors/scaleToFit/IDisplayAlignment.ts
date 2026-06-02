module Zen {
    /**
     * Alignment interface for describing the horizontal and vertical alignments in bounded regions
     * such as the ScaleToFitBehavior.
     */
    export interface IDisplayAlignment {

        /**
         * The alignment desired along the horizontal axis as defined within the HorizontalAlignment enumeration.
         */
        horizontal: Zen.HorizontalAlignment;

        /**
         * The alignment desired along the vertical axis as defined within the VerticalAlignment enumeration.
         */
        vertical: Zen.VerticalAlignment;
    }
}