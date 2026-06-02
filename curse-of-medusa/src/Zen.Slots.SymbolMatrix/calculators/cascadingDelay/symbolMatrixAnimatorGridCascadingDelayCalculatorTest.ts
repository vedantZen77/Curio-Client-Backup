/* DEBUG_START */
module Zen.Slots {
    /**
     * Class for testing the SymbolMatrixAnimatorGridCascadingDelayCalculator class
     */
    export class SymbolMatrixAnimatorGridCascadingDelayCalculatorTest {

        /**
         * Test cases for testing the correctness of the calculateSymbolGroupDelaysImpl method.
         * These test cases also serve as examples of how the functionality works, depending on the
         * chosen options.  Most of the 8 (3 independent boolean options) possible configurations
         * produce what could reasonably be desired behavior.  The 2D array of values passed in
         * indicates which symbols are involved in this delay calculation.  The numerical values
         * indicate the expected delay this symbol should incur before beginning to animate.  The
         * "___" symbols indicate that the symbol is not involved in the delay calculation.
         */
        public static runTestCases(): void {

            // tslint:disable-next-line:naming-convention
            let ___: number;

            let ignoreBetween = true;
            let doNotIgnoreBetween = false;
            let ignoreWithin = true;
            let doNotIgnoreWithin = false;
            let fromLast = true;
            let fromFirst = false;

            let errors: string[] = [];

            // This ignores all gaps, and allows for interleaving, resulting in a very streamlined presentation.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 TTF", ignoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [0.7, 1.0, ___, 1.8, ___, ___, ___, 2.7],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.6, ___, ___, 1.7, ___, ___, 2.0, 2.6],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, 0.9, ___, 1.6, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.4, ___, ___, 1.5, ___, ___, 1.9, 2.5],
                [___, ___, ___, 1.4, ___, ___, ___, 2.4]
            ] ) );

            // This ignores gaps between groups, but not within, and allows for interleaving.  This would match a presentation
            // where some sort of VFX travels up each relevant column (possibly interleaved) at a constant speed, destroying
            // symbols as it goes.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 TFF", ignoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [1.2, 1.7, ___, 2.2, ___, ___, ___, 3.2],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.9, ___, ___, 1.9, ___, ___, 2.4, 2.9],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.7, 1.2, ___, 1.7, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, ___, ___, 1.5, ___, ___, 2.0, 2.5],
                [___, ___, ___, 1.4, ___, ___, ___, 2.4]
            ] ) );

            // This ignores gaps within groups, but not between, and allows for interleaving.  This would match a presentation
            // where some sort of VFX travels left to right at a constant speed, quickly destroying each column.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 FTF", doNotIgnoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [0.7, 1.0, ___, 2.3, ___, ___, ___, 4.2],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.6, ___, ___, 2.2, ___, ___, 3.5, 4.1],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, 0.9, ___, 2.1, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.4, ___, ___, 2.0, ___, ___, 3.4, 4.0],
                [___, ___, ___, 1.9, ___, ___, ___, 3.9]
            ] ) );

            // This does not ignore any gaps, and allows for interleaving.  This would match a constant diagonal sweeping presentation
            // where the delay for each symbol is not affected at all by which other symbols are included in the animation (unless one
            // has a dynamic delay).
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 FFF", doNotIgnoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [1.2, 1.7, ___, 2.7, ___, ___, ___, 4.7],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.9, ___, ___, 2.4, ___, ___, 3.9, 4.4],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.7, 1.2, ___, 2.2, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, ___, ___, 2.0, ___, ___, 3.5, 4.0],
                [___, ___, ___, 1.9, ___, ___, ___, 3.9]
            ] ) );

            // This ignores all gaps, and does not allow interleaving, resulting in a very streamlined presentation, but one capable of
            // a dynamic anticipation-like effect.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 TTT", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [0.7, 1.3, ___, 2.2, ___, ___, ___, 3.6],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.6, ___, ___, 2.1, ___, ___, 2.8, 3.5],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, 1.2, ___, 2.0, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.4, ___, ___, 1.9, ___, ___, 2.7, 3.4],
                [___, ___, ___, 1.8, ___, ___, ___, 3.3]
            ] ) );

            // This ignores gaps between groups, but not within, and does not allow interleaving.  This would match a presentation
            // where some sort of VFX travels up each relevant column, destroying symbols as it goes.  Because gaps within are not
            // ignored, the exact same behavior could be implemented by configuring it with "fromFirst" instead of "fromLast", and
            // increasing the delay between symbol groups accordingly.  However, if dynamic delays are required, ...this could be the
            // best option in certain scenarios.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 TFT", ignoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [1.2, 2.5, ___, 3.8, ___, ___, ___, 6.4],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.9, ___, ___, 3.5, ___, ___, 4.8, 6.1],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.7, 2.0, ___, 3.3, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, ___, ___, 3.1, ___, ___, 4.4, 5.7],
                [___, ___, ___, 3.0, ___, ___, ___, 5.6]
            ] ) );

            // This ignores gaps within groups, but not between, and does not allow interleaving.  This would match a presentation
            // where some sort of VFX travels left to right, quickly destroying each column.  This particular combination of the
            // three boolean options would likely not be desirable, since it pauses for each column, and also takes extra time for
            // empty columns.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 FTT", doNotIgnoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [0.7, 1.3, ___, 2.7, ___, ___, ___, 5.1],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.6, ___, ___, 2.6, ___, ___, 4.3, 5.0],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, 1.2, ___, 2.5, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.4, ___, ___, 2.4, ___, ___, 4.2, 4.9],
                [___, ___, ___, 2.3, ___, ___, ___, 4.8]
            ] ) );

            // This does not ignore any gaps, and does not allow interleaving.  This would match a constant diagonal sweeping presentation
            // where the delay for each symbol is not affected at all by which other symbols are included in the animation (unless one
            // has a dynamic delay).
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 FFT", doNotIgnoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [1.2, 2.5, ___, 5.1, ___, ___, ___, 10.3],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.9, ___, ___, 4.8, ___, ___, 8.7, 10.0],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.7, 2.0, ___, 4.6, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.5, ___, ___, 4.4, ___, ___, 8.3, 9.6],
                [___, ___, ___, 4.3, ___, ___, ___, 9.5]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 TTF", ignoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.0],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 TFF", ignoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.1],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 FTF", doNotIgnoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.5],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 FFF", doNotIgnoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.6],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 TTT", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.0],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 TFT", ignoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.1],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 FTT", doNotIgnoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.5],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with no "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "2x2 FFT", doNotIgnoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.0,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.7],
                [___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 TTF", ignoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 0.4],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 TFF", ignoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 0.6],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 FTF", doNotIgnoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 1.4],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 FFF", doNotIgnoreBetween, doNotIgnoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 1.6],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 TTT", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 0.4],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 TFT", ignoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 0.6],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 FTT", doNotIgnoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 1.4],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // Testing (and providing an example of) correct behavior when the first valid symbol is not in the first group, with a "delay before first symbol"
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "3x3 FFT", doNotIgnoreBetween, doNotIgnoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, ___, 2.0],
                [___, ___, ___],
                [___, ___, ___]
            ] ) );

            // This is an example of group-specific anticipation behavior.  The even columns (leftmost is 0), have a 0.1 delay within, whereas the
            // odd columns have a 0.5 delay within.  The gaps are all ignored for a streamlined presentation, but for columns where a
            // bonus symbol could drop (the odd columns in this example), the delay between symbols is increased.
            // In this example, the first valid symbol is in an even column (non-anticipatory), so it gets the 0.0 initial delay instead of 0.5.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 Antic, first column occupied", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.isCellInEvenColumn( cellIndex, 9 ) ? 0.0 : 0.5,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.isCellInEvenColumn( cellIndex, 9 ) ? 0.1 : 0.5, [
                [0.3, 1.3, ___, 3.8, ___, ___, ___, 6.4],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.2, ___, ___, 3.3, ___, ___, 4.4, 5.9],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.1, 0.8, ___, 2.8, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [0.0, ___, ___, 2.3, ___, ___, 4.3, 5.4],
                [___, ___, ___, 1.8, ___, ___, ___, 4.9]
            ] ) );

            // This is an example of group-specific anticipation behavior.  The even columns (leftmost is 0), have a 0.1 delay within, whereas the
            // odd columns have a 0.5 delay within.  The gaps are all ignored for a streamlined presentation, but for columns where a
            // bonus symbol could drop (the odd columns in this example), the delay between symbols is increased.
            // In this example, the first valid symbol is in an odd column (anticipatory), so it gets the 0.5 initial delay instead of 0.0.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 Antic, first column vacant", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.isCellInEvenColumn( cellIndex, 9 ) ? 0.0 : 0.5,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.isCellInEvenColumn( cellIndex, 9 ) ? 0.1 : 0.5, [
                [___, 1.0, ___, 3.5, ___, ___, ___, 6.1],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 3.0, ___, ___, 4.1, 5.6],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.5, ___, 2.5, ___, ___, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 2.0, ___, ___, 4.0, 5.1],
                [___, ___, ___, 1.5, ___, ___, ___, 4.6]
            ] ) );

            // This is an example of changing the "applyDelayFromLastSymbolOfPreviousGroup" option depending on the cell.  This is sometimes necessary
            // when changing the anticipation behavior of certain columns.
            // In this example, only the last two columns use the "fromLast" setting.
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 conditional \"fromLast\"", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => ( SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.getCellColumn( cellIndex, 9 ) >= 6 ) ? fromLast : fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.6, ___, 1.3, ___, ___, ___, 2.9],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.5, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.2, ___, 1.5, 2.1, 2.8],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.4, ___, 1.1, ___, 1.4, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.0, ___, ___, 2.0, 2.7],
                [___, ___, ___, 0.9, ___, ___, ___, 2.6]
            ] ) );

            // This is the same layout as the previous, but always using "fromLast".
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 always \"fromLast\"", ignoreBetween, ignoreWithin, fromLast,
                ( cellIndex ) => fromLast,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.6, ___, 1.5, ___, ___, ___, 3.5],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.5, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.4, ___, 2.1, 2.7, 3.4],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.4, ___, 1.3, ___, 2.0, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.2, ___, ___, 2.6, 3.3],
                [___, ___, ___, 1.1, ___, ___, ___, 3.2]
            ] ) );

            // This is the same layout as the previous two, but always using "fromFirst".
            errors.push( ...this.runTestCaseForCalculateSymbolGroupDelaysImpl( "8x9 always \"fromFirst\"", ignoreBetween, ignoreWithin, fromFirst,
                ( cellIndex ) => fromFirst,
                ( cellIndex ) => 0.4,
                ( cellIndex ) => 0.5,
                ( cellIndex ) => 0.1, [
                [___, 0.6, ___, 1.3, ___, ___, ___, 2.7],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.5, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.2, ___, 1.5, 2.0, 2.6],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, 0.4, ___, 1.1, ___, 1.4, ___, ___],
                [___, ___, ___, ___, ___, ___, ___, ___],
                [___, ___, ___, 1.0, ___, ___, 1.9, 2.5],
                [___, ___, ___, 0.9, ___, ___, ___, 2.4]
            ] ) );

            let noErrors = true;
            for ( let error of errors ) {
                if ( error ) {
                    zenDiagnostics.error( error );
                    noErrors = false;
                }
            }

            if ( !noErrors ) {
                throw new Error( "One or more errors in Cascading Delay Calculator test cases!" );
            }
        }

        private static getCellColumn( cellIndex: number, numRows: number ) {
            return Math.floor( cellIndex / 9 );
        }

        private static isCellInEvenColumn( cellIndex: number, numRows: number ) {
            return SymbolMatrixAnimatorGridCascadingDelayCalculatorTest.getCellColumn( cellIndex, numRows ) % 2 === 0;
        }

        private static runTestCaseForCalculateSymbolGroupDelaysImpl(
            testCaseName: string,
            ignoreGapsBetweenSymbolGroups: boolean, ignoreGapsWithinSymbolGroup: boolean, applyDelayFromLastSymbolOfPreviousGroup: boolean,
            shouldApplyDelayFromLastSymbolOfPreviousGroup: ( cellIndex: number ) => boolean,
            getDelayBeforeFirstValidSymbol: ( cellIndex: number ) => number,
            getDelayBetweenSymbolGroups: ( cellIndex: number ) => number,
            getDelayWithinSymbolGroup: ( cellIndex: number ) => number,
            expectedDelayGrid: number[][] ): string[] {

            let timing = new SymbolGroupCascadingTimingConfig();
            timing.ignoreGapsBetweenSymbolGroups = ignoreGapsBetweenSymbolGroups;
            timing.ignoreGapsWithinSymbolGroup = ignoreGapsWithinSymbolGroup;
            timing.applyDelayFromLastSymbolOfPreviousGroup = applyDelayFromLastSymbolOfPreviousGroup;

            let symbolGroups = [];
            let rows = expectedDelayGrid.length;
            let cols = expectedDelayGrid[0].length;
            for ( let col = 0; col < cols; ++col ) {
                let indices = [];
                for ( let row = 0; row < rows; ++row ) {
                    indices.push( ( rows - 1 - row ) + rows * col );
                }
                symbolGroups.push( SymbolGroup.createSymbolGroup( indices, col ) );
            }

            let cellIndexToArrayIndexMap: NumericDictionary<number> = {};
            let invalidCellIndices: number[] = [];
            let nextArrayIndex = 0;

            let expectedDelays: number[] = [];
            for ( let col = 0; col < cols; ++col ) {
                for ( let row = 0; row < rows; ++row ) {
                    let cellIndex = row + col * rows;
                    if ( expectedDelayGrid[row][col] !== undefined ) {
                        let arrayIndex = nextArrayIndex++;
                        cellIndexToArrayIndexMap[cellIndex] = arrayIndex;
                        expectedDelays[arrayIndex] = expectedDelayGrid[row][col];
                    } else {
                        invalidCellIndices.push( cellIndex );
                    }
                }
            }

            let calculatedDelays = SymbolMatrixAnimatorGridCascadingDelayCalculator.getCalculateSymbolGroupDelaysImplMethodToTest()(
                ( cellIndex ) => (
                    {
                        cell: new SymbolMatrixCell( undefined, cellIndex, new SymbolMatrixCellConfig() ),
                        arrayIndex: ( invalidCellIndices.indexOf( cellIndex ) !== -1 ) ? -1 : cellIndexToArrayIndexMap[cellIndex]
                    }
                ),
                ( cell, timingConfig, phase ) => {
                    return shouldApplyDelayFromLastSymbolOfPreviousGroup( cell.index );
                },
                ( timeType, cell, timingConfig, phase ) => {
                    if ( timeType === SymbolMatrixTimeTypes.DELAY_BEFORE_FIRST_VALID_SYMBOL ) {
                        return getDelayBeforeFirstValidSymbol( cell.index );
                    } else if ( timeType === SymbolMatrixTimeTypes.DELAY_BETWEEN_SYMBOL_GROUPS ) {
                        return getDelayBetweenSymbolGroups( cell.index );
                    } else if ( timeType === SymbolMatrixTimeTypes.DELAY_WITHIN_SYMBOL_GROUP ) {
                        return getDelayWithinSymbolGroup( cell.index );
                    } else {
                        throw new Error( "Unhandled time type" );
                    }
                },
                timing, "phase", symbolGroups );

            let errors: string[] = [];
            if ( expectedDelays.length !== calculatedDelays.length ) {
                errors.push( testCaseName + ": Error in Cascading Delay Calculator Test! Expected length " + expectedDelays.length +
                    ", got " + calculatedDelays.length );
            }
            for ( let i = 0; i < expectedDelays.length; ++i ) {
                if ( Math.abs( expectedDelays[i] - calculatedDelays[i] ) > 0.0001 ) {
                    errors.push( testCaseName + ": Error in Cascading Delay Calculator Test! Expected " + expectedDelays[i] +
                        ", got " + calculatedDelays[i] );
                }
            }

            zenDiagnostics.info( "Cascading Delay Calculator Test \"" + testCaseName + ( ( errors.length > 0 ) ? "\" Failed!" : "\" Passed!" ) );
            return errors;
        }
    }
}
/* DEBUG_END */
