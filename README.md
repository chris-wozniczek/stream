# Stream

[Play in your browser](https://stream-otter.pages.dev/) · [Explore the animated showcase](https://stream-otter.pages.dev/showcase/)

Help a little otter cross Willow Creek, Maple Falls and Moonlit Run. Collect golden fish, catch a ride on moving logs and bounce off mushrooms to reach the checkered flag.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Left / Right or A / D | Hold an arrow |
| Jump | Space, Up or W | Jump |
| Double jump | Jump again in midair | Tap Jump again |
| Dash | Shift or X | Dash |
| Pause / choose river | Esc or P | Pause button |
| Toggle sound / fullscreen | M / F | Toolbar |

Hold jump for more height. Jump on enemies or dash through them; the cyan bar shows dash recharge. Every tenth fish restores a missing heart. If you run out of hearts, retry from the last flag or restart the river.

Each river awards one star for finishing, one for catching 80% of the fish and one for beating its time target. Time and catch records are saved in the current browser.

## Run locally

Use Node.js 20+ and Python 3. No package installation is required.

```sh
npm start       # Build and serve http://localhost:5173
npm test        # Run the deterministic physics and traversal tests
npm run build   # Refresh dist/ after editing the source
```

Deploy the contents of `dist/` to a static host. No server, account, or network calls are needed during play.

Open `/showcase/` on the same server for the interactive title screen. Its river previews and fish hunt are independent of saved game progress. Play now opens the game at the site root.

## iOS

Open `ios/Stream.xcodeproj` in Xcode, select the Stream scheme and an iPhone or iPad simulator, then Run. The build phase uses Node.js 20+ to write the same `dist/` game directly into the app. There is no web server or download at launch. If Xcode cannot find Node, set the user-defined build setting `NODE_BINARY` to the absolute path to Node.

From the repo root on macOS (tested with Xcode 26.6):

```sh
ios/build.sh build
# Choose an installed simulator from xcrun simctl list devices available
DESTINATION='platform=iOS Simulator,name=iPhone 17,OS=26.5' ios/build.sh test
```

The unsigned Simulator build is in `ios/build/Build/Products/Debug-iphonesimulator/Stream.app`. For a physical device, select a signing team in Xcode. Test haptics and the silent switch there; the Simulator tests check the audio mix in memory. If changing the project structure, edit `ios/project.yml` and regenerate the committed project with XcodeGen 2.49.1 (`cd ios && xcodegen generate`); normal builds don't need XcodeGen.

## Artwork and audio

The game draws its sprites, scenery and effects in Canvas and synthesizes its soundtrack and sounds with Web Audio. [Jersey 10](https://github.com/scfried/soft-type-jersey) is included under the [SIL Open Font License](art/OFL.txt).
