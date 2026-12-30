import SwiftUI
import WebKit

@main
struct SaltwaterApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .background(Color(red: 0.06, green: 0.18, blue: 0.21))
                .preferredColorScheme(.dark)
        }
    }
}

struct GameView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameController { GameController() }
    func updateUIViewController(_ controller: GameController, context: Context) {}
}

// First native packaging candidate. All game code and artwork are bundled.
// There are no third-party SDKs, account permissions, remote URLs or payment bridges.
final class GameController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var game: WKWebView?
    private var launchURL: URL?
    private var webRoot: URL?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.06, green: 0.18, blue: 0.21, alpha: 1)
        guard let root = Bundle.main.resourceURL?.appendingPathComponent("web", isDirectory: true) else {
            showProblem("The bundled game is missing."); return
        }
        let entry = root.appendingPathComponent("release/index.html")
        guard FileManager.default.fileExists(atPath: entry.path) else {
            showProblem("The bundled game is missing."); return
        }
        webRoot = root.standardizedFileURL
        launchURL = entry
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.allowsAirPlayForMediaPlayback = false
        config.allowsInlineMediaPlayback = true
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor)
        ])
        game = web
        web.loadFileURL(entry, allowingReadAccessTo: root)
    }

    // Do not permit web navigation outside the signed app's bundled resources.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let root = webRoot, let url = action.request.url, url.isFileURL,
              url.standardizedFileURL.path.hasPrefix(root.path + "/"),
              action.targetFrame?.isMainFrame == true else {
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard frame.isMainFrame, presentedViewController == nil else {
            completionHandler(false); return
        }
        let alert = UIAlertController(title: "Saltwater", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "Continue", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        guard frame.isMainFrame, presentedViewController == nil else {
            completionHandler(); return
        }
        let alert = UIAlertController(title: "Saltwater", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        guard let entry = launchURL, let root = webRoot else { return }
        webView.loadFileURL(entry, allowingReadAccessTo: root)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled {
            showProblem("Saltwater could not open. Try closing and opening the app again.")
        }
    }

    private func showProblem(_ message: String) {
        let label = UILabel()
        label.text = message
        label.textAlignment = .center
        label.numberOfLines = 0
        label.textColor = .white
        label.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(label)
        NSLayoutConstraint.activate([
            label.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor, constant: 24),
            label.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -24),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }
}
