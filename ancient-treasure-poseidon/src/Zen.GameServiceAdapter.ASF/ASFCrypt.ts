module Zen.GameServiceAdapter {

    /* tslint:disable:no-bitwise */

    /**
     * Implementation of TEA (Tiny Encryption Algorithm) for encoding/decoding reels
     *
     * https://www.movable-type.co.uk/scripts/tea.html
     *
     * ***NOTE***: This code came from an external source, and doesn't pass linting because
     * of the bitwise operations it does. Because of that, linting has been disabled within
     * each method. Linting remains active outside of every method to keep the method
     * signature and JSDocs compliant.
     */
    export class ASFCrypt {

        // removeIf( releaseBuild )
        /**
         * Encrypt a string
         * @param plaintext The string to encrypt
         * @param password The key to encrypt it with
         */
        public static encrypt( plaintext: string, password: string ): string {
            let v: number[] = new Array( 2 );
            let k: number[] = new Array( 4 );
            let s: string = "";

            plaintext = escape( plaintext );  // use escape() so only have single-byte chars to encode

            // build key directly from 1st 16 chars of password
            for ( let i = 0; i < 4; i++ ) {
                k[i] = ASFCrypt.string4ToLong( password.slice( i * 4, ( i + 1 ) * 4 ) );
            }

            for ( let i = 0; i < plaintext.length; i += 8 ) {
                v[0] = ASFCrypt.string4ToLong( plaintext.slice( i, i + 4 ) );
                v[1] = ASFCrypt.string4ToLong( plaintext.slice( i + 4, i + 8 ) );
                ASFCrypt.code( v, k );
                s += ASFCrypt.longToStr4( v[0] ) + ASFCrypt.longToStr4( v[1] );
            }

            return btoa( s ); // Base-64 encoding to make it text-friendly
        }
        // endRemoveIf( releaseBuild )


        /**
         * Decrypt a string
         * @param ciphertext The string to decrypt
         * @param password The key to decrypt it with
         */
        public static decrypt( ciphertext: string, password: string ): string {
            let v: number[] = new Array( 2 );
            let k: number[] = new Array( 4 );
            let s: string = "";

            ciphertext = atob( ciphertext );

            for ( let i = 0; i < 4; i++ ) {
                k[i] = ASFCrypt.string4ToLong( password.slice( i * 4, ( i + 1 ) * 4 ) );
            }

            for ( let i = 0; i < ciphertext.length; i += 8 ) {  // decode ciphertext into s in 64-bit (8 char) blocks
                v[0] = ASFCrypt.string4ToLong( ciphertext.slice( i, i + 4 ) );
                v[1] = ASFCrypt.string4ToLong( ciphertext.slice( i + 4, i + 8 ) );
                ASFCrypt.decode( v, k );
                s += ASFCrypt.longToStr4( v[0] ) + ASFCrypt.longToStr4( v[1] );
            }

            // strip trailing null chars resulting from filling 4-char blocks:
            s = s.replace( /\0+$/, "" );

            return unescape( s );
        }

        private static code( v: number[], k: number[] ): void {
            // Extended TEA: this is the 1997 revised version of Needham & Wheeler's algorithm
            // params: v[2] 64-bit value block; k[4] 128-bit key
            let y = v[0];
            let z = v[1];
            const delta = 0x9E3779B9;
            let limit = delta * 32;
            let sum = 0;

            while ( sum !== limit ) {
                y += ( z << 4 ^ z >>> 5 ) + z ^ sum + k[sum & 3];
                sum += delta;
                z += ( y << 4 ^ y >>> 5 ) + y ^ sum + k[sum >>> 11 & 3];
            }

            v[0] = y;
            v[1] = z;
        }

        private static decode( v: number[], k: number[] ): void {
            let y = v[0];
            let z = v[1];
            const delta = 0x9E3779B9;
            let sum = delta * 32;

            while ( sum !== 0 ) {
                z -= ( y << 4 ^ y >>> 5 ) + y ^ sum + k[sum >>> 11 & 3];
                sum -= delta;
                y -= ( z << 4 ^ z >>> 5 ) + z ^ sum + k[sum & 3];
            }

            v[0] = y;
            v[1] = z;
        }

        // supporting functions

        private static string4ToLong( str: string ): number {
            let value = 0;
            for ( let i = 0; i < 4; i++ ) {
                value |= str.charCodeAt( i ) << i * 8;
            }
            return isNaN( value ) ? 0 : value;
        }

        private static longToStr4( value: number ): string {
            return String.fromCharCode( value & 0xFF, value >> 8 & 0xFF, value >> 16 & 0xFF, value >> 24 & 0xFF );
        }
    }
}