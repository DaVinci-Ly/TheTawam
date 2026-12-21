# خادم محلي يتصرف زي Cloudflare Pages: /x يخدم x.html، والمجلد يخدم index.html، وأي رابط غلط يرجّع 404.html
# الاستعمال: python3 tools/serve.py site 8766   أو   python3 tools/serve.py dist 8767
import http.server, os, sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "site")
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8766


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            if not self.path.split("?")[0].endswith("/"):
                return super().send_head()
            if os.path.exists(os.path.join(path, "index.html")):
                return super().send_head()
        elif os.path.exists(path):
            return super().send_head()
        elif os.path.exists(path + ".html"):
            self.path = self.path.split("?")[0] + ".html"
            return super().send_head()
        f = open(os.path.join(ROOT, "404.html"), "rb")
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(os.fstat(f.fileno()).st_size))
        self.end_headers()
        return f

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
