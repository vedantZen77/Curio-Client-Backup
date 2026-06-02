const clean = require( 'gulp-clean' );
const clearReadOnly = require( 'gulp-clear-readonly' );
const concat = require( 'gulp-concat' );
const gulp = require( 'gulp' );
const isWin32 = ( process.platform === "win32" );
const removeCode = require( 'gulp-remove-code' );
const replace = require( 'gulp-replace' );
const shell = require( 'gulp-shell' );

// ================================================================================================
// TASK: clear-readonly
// Removes any "read only" flags in the entire directory tree
// ================================================================================================
gulp.task( 'clear-readonly', ( done ) => {
    if ( isWin32 ) {
        clearReadOnly( "./assets", undefined, {
            isFile: true
        } );
        clearReadOnly( "./paytable", undefined, {
            isFile: true
        } );
        clearReadOnly( "./www", undefined, {
            isFile: true
        } );
    }
    done();
} );


// ================================================================================================
// TASK: clean
// Cleans the `dist` folder by deleting everything inside of it, but leaving the folder intact.
// ================================================================================================
gulp.task( 'clean', function () {
    return gulp
        .src( 'dist/*', {
            read: false
        } )
        .pipe( clean() );
} );


// ================================================================================================
// TASK: copy-assets
// Copies contents of ./assets/ into ./dist/assets/
// ================================================================================================
gulp.task( 'copy-assets', function () {
    return gulp
        .src( [ './assets/**/*', '!**/Thumbs.db' ] )
        .pipe( gulp.dest( './dist/assets/' ) );
} );

// ================================================================================================
// TASK: copy-config
// Copies contents of ./config/core into ./dist/config/core
// ================================================================================================
gulp.task( 'copy-config', function () {
    return gulp
        .src( './config/core/*' )
        .pipe( gulp.dest( './dist/config/core' ) );
} );


// ================================================================================================
// TASK: copy-preloader
// Copies Javascript "game owned preloader" modules
// ================================================================================================
gulp.task( 'copy-preloader', ( done ) => {
    gulp
        .src( [
            'src/Zen.CasinoSystemAdapter.TitanPreloader/html/GameCanvas.html'
        ] )
        .pipe( concat( "Game.html" ) )
        .pipe( gulp.dest( 'dist/' ) );

    gulp
        .src( [
            'src/Zen.CasinoSystemAdapter.TitanPreloader/css/shared.css',
            'src/Zen.CasinoSystemAdapter.TitanPreloader/css/titanOwned.css',
            'css/mgs.css'
        ] )
        .pipe( concat( "game.css" ) )
        .pipe( gulp.dest( 'dist/css/' ) );

    gulp
        .src( [
            'gameOwnedPreloader.js',
            'node_modules/mobile-detect/mobile-detect.js',
            'src/Zen.CasinoSystemAdapter.TitanPreloader/libs/TitanPreloader.js'
        ] )
        .pipe( replace( "/* DEBUG_START */", "// removeIf(releaseBuild)" ) )
        .pipe( replace( "/* DEBUG_END */", "// endRemoveIf(releaseBuild)" ) )
        .pipe( removeCode( {
            releaseBuild: true,
        } ) )
        .pipe( concat( "preloader.js" ) )
        .pipe( gulp.dest( 'dist/lib/' ) );

    done();
} );


// ================================================================================================
// TASK: copy-libs
// Copies Javascript libraries from Zen core
// ================================================================================================
gulp.task( 'copy-libs', ( done ) => {
    gulp.src( [
        'node_modules/bezier-easing/dist/bezier-easing.js',
        'node_modules/pixi.js/dist/pixi.js',
        'node_modules/pixi-particles/dist/pixi-particles.js',
        'node_modules/pixi-spine/bin/pixi-spine.js' 
    ] ).pipe( gulp.dest( 'dist/lib/' ) );

    done();
} );


// ================================================================================================
// TASK: copy-www
// Copies contents of ./www/ into ./dist/
// ================================================================================================
gulp.task( 'copy-www', function () {
    return gulp
        .src( [ 'www/**/*', '!**/Thumbs.db' ] )
        .pipe( gulp.dest( 'dist/' ) );
} );


// ================================================================================================
// TASK: copy-strings
// Copies Strings.json from Zen.Slots
// ================================================================================================
gulp.task( 'copy-strings', function () {
    return gulp
        .src( 'src/Zen.Slots/assets/local/common/**/*' )
        .pipe( gulp.dest( 'dist/assets/local/common/' ) );
} );


// ================================================================================================
// TASK: prepare-paytable-images
// Copies contents of ./paytable/images/ into ./dist/paytable/images/
// ================================================================================================
gulp.task( 'prepare-paytable-images', function () {
    return gulp
        .src( [ 'paytable/images/**/*', '!**/Thumbs.db' ] )
        .pipe( gulp.dest( 'dist/paytable/images/' ) );
} );


// ================================================================================================
// TASK: prepare-paytable-config
// Copies contents of ./paytable/config/ into ./dist/paytable/config/
// ================================================================================================
gulp.task( 'prepare-paytable-config', function () {
    return gulp
        .src( [ 'paytable/config/**/*', '!**/Thumbs.db' ] )
        .pipe( gulp.dest( 'dist/paytable/config/' ) );
} );


// ================================================================================================
// TASK: process-assets
// Runs the asset consolidator
// ================================================================================================
gulp.task( 'process-assets',
    shell.task( "node ./utilities/asset-processor.js ./config/assetCollections.json ./dist/ -r" )
);


// ================================================================================================
// TASK: process-paytable
// Generates paytable HTML and CSS files for all languages
// ================================================================================================
gulp.task( 'process-paytable',
    shell.task( "node ./utilities/paytable-generator.js ./paytable ./dist/paytable" )
);


// ================================================================================================
// TASK: build-mobile-manifest
// Generates mobile game manifest files for all languages
// ================================================================================================
gulp.task( 'build-mobile-manifest',
    shell.task( "node ./utilities/manifest-builder.js ./config/gameManifestConfig.json ./dist/ ./dist/manifest/ -r" )
);


// ================================================================================================
// TASK: build-minifier
// Runs the build minifier
// ================================================================================================
gulp.task( 'build-minifier',
    shell.task( "node ./utilities/minifier.js ./dist ./config/buildProcessConfig.json -r -v -sc1" )
);


// ================================================================================================
// TASK: compile
// Compiles the local game source
// ================================================================================================
gulp.task( 'compile',
    shell.task( "node ./node_modules/typescript/lib/tsc -b --verbose tsconfig.json" )
);


// ================================================================================================
// TASK: process-levels
// Runs the level config processor
// ================================================================================================
gulp.task( 'process-levels',
    shell.task( "node ./utilities/level-config-processor.js ./ ./config/levelConfig.json -r" )
);


// ================================================================================================
// SEQUENCE: build-release
// Performs a release build.
// ================================================================================================
gulp.task( 'build-release', gulp.series(
    gulp.parallel( 'clean', 'clear-readonly' ),
    gulp.parallel( 'compile', 'copy-libs' ),
    gulp.parallel( 'copy-assets', 'copy-config', 'copy-www', 'copy-strings', 'copy-preloader', 'prepare-paytable-images', 'prepare-paytable-config' ),
    gulp.parallel( 'process-levels', 'process-paytable' ),
    'process-assets',
    'build-minifier',
    'build-mobile-manifest'
) );
