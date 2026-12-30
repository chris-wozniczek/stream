import AVFAudio
import WebKit

final class GameViewController: UIViewController, WKNavigationDelegate {
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }

    private let game = WKWebView(frame: .zero, configuration: gameConfiguration())

    static func gameConfiguration() -> WKWebViewConfiguration {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(GameAssets(), forURLScheme: GameAssets.home.scheme!)
        configuration.userContentController.add(GameHaptics(), name: "streamHaptics")
        configuration.allowsInlineMediaPlayback = true
        return configuration
    }

    override func loadView() {
        game.navigationDelegate = self
        game.isOpaque = false
        game.backgroundColor = UIColor(red: 16/255, green: 28/255, blue: 52/255, alpha: 1)
        game.scrollView.contentInsetAdjustmentBehavior = .never
        game.scrollView.isScrollEnabled = false
        game.scrollView.pinchGestureRecognizer?.isEnabled = false
        game.allowsLinkPreview = false
        view = game
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        NotificationCenter.default.addObserver(self, selector: #selector(interrupted),
                                               name: AVAudioSession.interruptionNotification, object: nil)
        game.load(URLRequest(url: GameAssets.home))
    }

    @objc private func interrupted(_ notification: Notification) {
        if notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt ==
            AVAudioSession.InterruptionType.began.rawValue {
            pause()
        }
    }

    func pause() {
        game.evaluateJavaScript("window.dispatchEvent(new Event('stream:pause'))")
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url == GameAssets.home ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: GameAssets.home))
    }
}

private final class GameHaptics: NSObject, WKScriptMessageHandler {
    private let jump = UIImpactFeedbackGenerator(style: .light)
    private let dash = UIImpactFeedbackGenerator(style: .medium)
    private let fish = UISelectionFeedbackGenerator()

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url == GameAssets.home else { return }
        switch message.body as? String {
        case "jump", "double": jump.impactOccurred()
        case "dash": dash.impactOccurred()
        case "fish": fish.selectionChanged()
        default: break
        }
    }
}
