"""Local HTTP server with HTTP 206 Partial Content (smooth MP4 seeking) + /save_frame capture endpoint."""
import base64
import http.server
import os
import re
import socketserver
import urllib.parse

ROOT = r"e:\Project\AI VIDEO\Ricksstyle 3d\out\2026-11-29_samurai-flying-thunder_threejs"
OUT_DIR = os.path.join(ROOT, "ebsynth_work", "base_frames")
os.makedirs(OUT_DIR, exist_ok=True)


class RangeCaptureHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, format, *args):
        pass

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isfile(path) and "Range" in self.headers:
            range_hdr = self.headers["Range"]
            m = re.match(r"bytes=(\d*)-(\d*)", range_hdr)
            if m:
                file_size = os.path.getsize(path)
                start = int(m.group(1)) if m.group(1) else 0
                end = int(m.group(2)) if m.group(2) else file_size - 1
                end = min(end, file_size - 1)
                if start <= end:
                    length = end - start + 1
                    f = open(path, "rb")
                    f.seek(start)
                    self.send_response(206)
                    self.send_header("Content-Type", self.guess_type(path))
                    self.send_header("Accept-Ranges", "bytes")
                    self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                    self.send_header("Content-Length", str(length))
                    self.end_headers()
                    self._range_remaining = length
                    return f
        self._range_remaining = None
        return super().send_head()

    def copyfile(self, source, outputfile):
        rem = getattr(self, "_range_remaining", None)
        if rem is None:
            super().copyfile(source, outputfile)
            return
        bufsize = 64 * 1024
        while rem > 0:
            chunk = source.read(min(bufsize, rem))
            if not chunk:
                break
            outputfile.write(chunk)
            rem -= len(chunk)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/save_frame":
            qs = urllib.parse.parse_qs(parsed.query)
            idx = int(qs.get("idx", ["0"])[0])
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            if "," in raw:
                raw = raw.split(",", 1)[1]
            png_bytes = base64.b64decode(raw)
            out_path = os.path.join(OUT_DIR, f"frame_{idx:04d}.png")
            with open(out_path, "wb") as f:
                f.write(png_bytes)
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"OK")
            return
        self.send_response(404)
        self.end_headers()


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with ThreadingTCPServer(("127.0.0.1", 8766), RangeCaptureHandler) as httpd:
        print("RANGE_SERVER_READY: http://127.0.0.1:8766", flush=True)
        httpd.serve_forever()
