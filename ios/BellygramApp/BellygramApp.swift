import SwiftUI
import WebKit

@main
struct BellygramApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(.dark)
        }
    }
}

struct ContentView: View {
    @State private var webView = BellygramWebView()
    @State private var isLoading = true
    @State private var canGoBack = false
    @State private var canGoForward = false

    var body: some View {
        VStack(spacing: 0) {
            ZStack {
                Color(red: 0.055, green: 0.067, blue: 0.09)
                WebViewContainer(
                    webView: webView,
                    isLoading: $isLoading,
                    canGoBack: $canGoBack,
                    canGoForward: $canGoForward
                )
                if isLoading {
                    VStack(spacing: 12) {
                        Image(systemName: "bubble.left.and.bubble.right.fill")
                            .font(.system(size: 34, weight: .semibold))
                            .foregroundStyle(.white)
                        Text("Bellygram")
                            .font(.system(size: 23, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                        ProgressView().tint(.white)
                    }
                    .padding(28)
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
                }
            }
            .ignoresSafeArea(edges: .top)

            HStack(spacing: 0) {
                toolButton("chevron.left", enabled: canGoBack) { webView.goBack() }
                Spacer()
                toolButton("chevron.right", enabled: canGoForward) { webView.goForward() }
                Spacer()
                toolButton("arrow.clockwise", enabled: true) { webView.reload() }
                Spacer()
                toolButton("safari", enabled: true) {
                    UIApplication.shared.open(URL(string: "https://bellygram.toxic.qzz.io")!)
                }
            }
            .padding(.horizontal, 30)
            .padding(.top, 12)
            .padding(.bottom, 8)
            .background(.ultraThinMaterial)
        }
        .background(Color(red: 0.055, green: 0.067, blue: 0.09))
        .ignoresSafeArea(.keyboard, edges: .bottom)
    }

    private func toolButton(_ symbol: String, enabled: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(enabled ? .white : .white.opacity(0.3))
                .frame(width: 44, height: 38)
                .contentShape(Rectangle())
        }
        .disabled(!enabled)
        .buttonStyle(.plain)
    }
}

final class BellygramWebView: ObservableObject {
    let view: WKWebView

    init() {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        view = WKWebView(frame: .zero, configuration: configuration)
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 0.055, green: 0.067, blue: 0.09, alpha: 1)
        view.scrollView.backgroundColor = view.backgroundColor
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.allowsBackForwardNavigationGestures = true
        view.load(URLRequest(url: URL(string: "https://bellygram.toxic.qzz.io")!,
                             cachePolicy: .useProtocolCachePolicy,
                             timeoutInterval: 45))
    }

    func goBack() { if view.canGoBack { view.goBack() } }
    func goForward() { if view.canGoForward { view.goForward() } }
    func reload() { view.reload() }
}

struct WebViewContainer: UIViewRepresentable {
    let webView: BellygramWebView
    @Binding var isLoading: Bool
    @Binding var canGoBack: Bool
    @Binding var canGoForward: Bool

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        webView.view.navigationDelegate = context.coordinator
        webView.view.uiDelegate = context.coordinator
        webView.view.scrollView.contentInset = UIEdgeInsets(top: 0, left: 0, bottom: 8, right: 0)
        context.coordinator.observe(webView.view)
        return webView.view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var parent: WebViewContainer
        private var observations: [NSKeyValueObservation] = []

        init(_ parent: WebViewContainer) { self.parent = parent }

        func observe(_ webView: WKWebView) {
            observations = [
                webView.observe(\.isLoading, options: [.initial, .new]) { [weak self] view, _ in
                    DispatchQueue.main.async { self?.parent.isLoading = view.isLoading }
                },
                webView.observe(\.canGoBack, options: [.initial, .new]) { [weak self] view, _ in
                    DispatchQueue.main.async { self?.parent.canGoBack = view.canGoBack }
                },
                webView.observe(\.canGoForward, options: [.initial, .new]) { [weak self] view, _ in
                    DispatchQueue.main.async { self?.parent.canGoForward = view.canGoForward }
                }
            ]
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel); return
            }
            let host = url.host?.lowercased() ?? ""
            let isBellygram = host == "bellygram.toxic.qzz.io" || host == "bellygram.pages.dev"
            if isBellygram || url.scheme == "about" {
                decisionHandler(.allow)
            } else if ["http", "https"].contains(url.scheme ?? "") {
                if navigationAction.navigationType == .linkActivated {
                    UIApplication.shared.open(url)
                }
                decisionHandler(.cancel)
            } else {
                decisionHandler(.allow)
            }
        }

        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                     for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if navigationAction.targetFrame == nil, let url = navigationAction.request.url {
                if url.host == "bellygram.toxic.qzz.io" {
                    webView.load(URLRequest(url: url))
                } else {
                    UIApplication.shared.open(url)
                }
            }
            return nil
        }
    }
}
