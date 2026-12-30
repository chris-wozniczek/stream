import WebKit

// Give ES modules and saved records a stable origin without a local HTTP server.
final class GameAssets: NSObject, WKURLSchemeHandler {
    static let home = URL(string: "stream://game/index.html")!
    private let root = Bundle.main.bundleURL.appendingPathComponent("dist", isDirectory: true)
    private let types = [
        "html": "text/html", "js": "text/javascript", "css": "text/css",
        "svg": "image/svg+xml", "ttf": "font/ttf"
    ]

    func resource(for url: URL) -> (file: URL, type: String)? {
        guard url.scheme == Self.home.scheme, url.host == Self.home.host,
              let type = types[url.pathExtension] else { return nil }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/") else { return nil }
        return (file, type)
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let asset = resource(for: url),
              let data = try? Data(contentsOf: asset.file),
              let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: [
                  "Content-Type": asset.type,
                  "Access-Control-Allow-Origin": "*",
                  "Content-Security-Policy": "default-src stream:; script-src stream: 'unsafe-inline'; style-src stream: 'unsafe-inline'; img-src stream: data:; connect-src 'none'"
              ]) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
