import AVFAudio
import WebKit
import XCTest
@testable import Stream

@MainActor
final class StreamTests: XCTestCase {
    func testBundledResources() throws {
        let assets = GameAssets()
        for path in ["index.html", "main.js", "art/jersey10.ttf", "art/stream.svg"] {
            let url = try XCTUnwrap(URL(string: path, relativeTo: GameAssets.home)?.absoluteURL)
            let asset = try XCTUnwrap(assets.resource(for: url))
            XCTAssertFalse(try Data(contentsOf: asset.file).isEmpty)
        }
        for url in ["https://game/main.js", "stream://other/main.js", "stream://game/../private.js",
                    "stream://game/%2e%2e/private.js", "stream://game/Info.plist"] {
            XCTAssertNil(assets.resource(for: try XCTUnwrap(URL(string: url))))
        }
    }

    func testOfflineGame() async throws {
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        let controller = try XCTUnwrap(scene.keyWindow?.rootViewController as? GameViewController)
        let game = try XCTUnwrap(controller.view as? WKWebView)
        for _ in 0..<100 {
            if try await game.evaluateJavaScript("!!document.querySelector('#flags span')") as? Bool == true {
                break
            }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        XCTAssertEqual(game.url, GameAssets.home)
        XCTAssertEqual(AVAudioSession.sharedInstance().category, .ambient)
        let ready = try await game.callAsyncJavaScript("""
            await document.fonts.ready
            return document.fonts.check('24px Jersey') && document.querySelector('.logo img').naturalWidth > 0
              && document.querySelector('main.ios') !== null && document.querySelector('#name').textContent === 'Willow Creek'
            """, arguments: [:], in: nil, contentWorld: .page)
        XCTAssertEqual(ready as? Bool, true)

        let muted = try await game.evaluateJavaScript("""
            document.querySelector('#play').click()
            const sound = document.querySelector('#sound')
            const initial = sound.classList.contains('muted')
            sound.click()
            const changed = localStorage.getItem('stream:muted') === String(!initial)
            sound.click()
            changed && sound.classList.contains('muted') === initial
            """)
        XCTAssertEqual(muted as? Bool, true)
        _ = try await game.evaluateJavaScript("""
            window.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'}))
            window.dispatchEvent(new KeyboardEvent('keyup', {code: 'Space'}))
            """)
        controller.pause()
        let title = try await game.evaluateJavaScript("document.querySelector('dialog[open] #title')?.textContent")
        XCTAssertEqual(title as? String, "Paused")
        let restarted = try await game.evaluateJavaScript("""
            document.querySelector('#actions button:nth-child(2)').click()
            !document.querySelector('dialog').open && !document.querySelector('#you').hidden
            """)
        XCTAssertEqual(restarted as? Bool, true)
    }

    func testGameAudioRendersAndMutesWithoutSpeakers() async throws {
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        let game = try XCTUnwrap(scene.keyWindow?.rootViewController?.view as? WKWebView)
        for _ in 0..<100 {
            if game.url == GameAssets.home && !game.isLoading { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        // Simulator hosts may have no audio device. Render the real mixer into a PCM buffer.
        let result = try await game.callAsyncJavaScript("""
            const mixer = await import('stream://game/audio.js?render')
            const context = new OfflineAudioContext(1, 44100, 44100)
            const original = window.AudioContext
            const wasMuted = !mixer.enabled
            try {
              window.AudioContext = function() { return context }
              Object.defineProperty(navigator, 'userActivation', { configurable: true, value: {hasBeenActive: true} })
              if (wasMuted) mixer.toggle()
              mixer.unlock()
              mixer.music(0)
              mixer.sound('jump')
              mixer.sound('fish')
              const halfway = context.suspend(0.5)
              const rendering = context.startRendering()
              await halfway
              mixer.toggle()
              mixer.sound('dash')
              await context.resume()
              const pcm = (await rendering).getChannelData(0)
              return pcm.subarray(0, 20000).some(v => Math.abs(v) > 0.01)
                && pcm.subarray(30000).every(v => Math.abs(v) < 0.0001)
            } finally {
              if (mixer.enabled === wasMuted) mixer.toggle()
              window.AudioContext = original
              delete navigator.userActivation
            }
            """, arguments: [:], in: nil, contentWorld: .page)
        XCTAssertEqual(result as? Bool, true)
    }
}
