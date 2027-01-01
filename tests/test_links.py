"""The link check always ends and names the site that is stuck. Only this computer is contacted: python3 tests/test_links.py"""
import http.server, pathlib, sys, threading, time, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
import check_links as c


class Site(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_GET(self):
        if self.path.startswith("/drip"):  # a little at a time, so that no single wait is long
            try:
                self.wfile.write(b"HTTP/1.1 200 OK\r\n")
                for i in range(200): self.wfile.write(b"X-%d: a\r\n" % i); self.wfile.flush(); time.sleep(.1)
            except OSError: pass
            return
        if self.path.startswith("/silent"): time.sleep(8); return
        if self.path == "/busy" and self.server.__dict__.setdefault("asked", []).append(1) is None and len(self.server.asked) < 3: self.send_response(504)
        else: self.send_response({"/busy": 200, "/down": 502, "/ok": 200, "/no": 403, "/gone": 404}[self.path])
        self.send_header("Content-Length", "0"); self.end_headers()


class Links(unittest.TestCase):
    def test_every_state_and_an_end(self):
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Site); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); self.addCleanup(srv.shutdown)
        at = lambda host, path: {"J": "FR", "t": path, "url": f"http://{host}:{srv.server_port}{path}"}
        old = c.WAITS, c.TRY, c.LIMIT; self.addCleanup(lambda: [setattr(c, k, v) for k, v in zip(("WAITS", "TRY", "LIMIT"), old)]); c.WAITS, c.TRY, c.LIMIT = (.1, .1), .5, 3
        # one address name for the good site, another for the one that is stuck
        src = [at("localhost", f"/drip{i}") for i in range(10)] + [at("127.0.0.1", p) for p in ("/ok", "/no", "/gone", "/busy", "/down", "/silent")] + [{"J": "IT", "t": "none"}]
        t = time.time(); rows, stopped = c.check(src, lambda x: None); took = time.time() - t
        state = {r[0]["t"]: r[1] for r in rows}; self.assertEqual(len(rows), len(src)); self.assertFalse(stopped); self.assertLess(took, 10)
        self.assertEqual([state[k] for k in ("/ok", "/no", "/gone", "/busy", "/down", "/silent", "none")], ["ok", "refused", "failed", "ok", "no answer", "no answer", "no link"]); self.assertEqual({state[f"/drip{i}"] for i in range(10)}, {"no answer"})
        # the answers of the good site do not wait for the other
        order = [r[0]["t"] for r in rows]; self.assertLess(order.index("/ok"), min(i for i, x in enumerate(order) if x.startswith("/drip"))); self.assertIn("skipped", " ".join(r[2] for r in rows)); self.assertIn("/drip3", c.summary(rows))


if __name__ == "__main__":
    unittest.main()
