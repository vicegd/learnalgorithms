"""Tests of the code runner (api/runner/runner.py), without Docker: the
container is replaced by a local process that reads the same tar archive."""

import json
import os
import socket
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import http.client

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "runner"))
import runner  # noqa: E402

UNPACK_AND_RUN = r"""
import io, sys, tarfile
files = {}
with tarfile.open(fileobj=io.BytesIO(sys.stdin.buffer.read())) as tar:
    for member in tar.getmembers():
        files[member.name] = tar.extractfile(member).read().decode()
exec(compile(files["main.py"], "main.py", "exec"))
"""


def fake_popen(holder=None):
    """A Popen that runs main.py of the archive with this Python instead of a container."""
    def popen(cmd, **kwargs):
        p = subprocess.Popen([sys.executable, "-c", UNPACK_AND_RUN], **kwargs)
        if holder is not None:
            holder["proc"] = p
        return p
    return popen


class RunnerTest(unittest.TestCase):
    def run_python(self, source, **kwargs):
        return runner.execute("python", {"main.py": source}, popen=fake_popen(), **kwargs)

    def test_container_is_isolated(self):
        cmd = runner.docker_command("java", "la-run-test")
        joined = " ".join(cmd)
        for flag in ["--runtime runsc", "--network none", "--read-only", "--user 65534:65534", "--cap-drop ALL",
                     "--security-opt no-new-privileges", "--memory 256m", "--memory-swap 256m", "--pids-limit 64",
                     "--rm", "--log-driver none"]:
            self.assertIn(flag, joined)
        self.assertIn(runner.LANGS["java"]["image"], cmd)
        self.assertEqual(cmd[-1], "Main.java")

    def test_validation(self):
        ok = {"lang": "java", "files": {"Main.java": "class Main {}"}}
        self.assertEqual(runner.validate(ok)[0], "java")
        bad = [
            None, [], {"lang": "ruby", "files": {"main.rb": ""}},
            {"lang": "java", "files": {}},
            {"lang": "java", "files": {"Other.java": "x"}},                 # no Main.java
            {"lang": "java", "files": {"Main.java": "x", "../evil.java": "x"}},
            {"lang": "java", "files": {"Main.java": "x", "a/b.java": "x"}},
            {"lang": "python", "files": {"main.py": "x" * (runner.MAX_FILE + 1)}},
            {"lang": "python", "files": {"main.py": 42}},
            {"lang": "python", "files": {f"m{i}.py": "" for i in range(runner.MAX_FILES + 1)}},
        ]
        for data in bad:
            with self.assertRaises(ValueError, msg=repr(data)[:80]):
                runner.validate(data)

    def test_output_and_exit_code(self):
        r = self.run_python("print('hello'); import sys; sys.exit(3)")
        self.assertEqual((r["status"], r["exitCode"], r["output"], r["truncated"]), ("ok", 3, "hello\n", False))

    def test_output_is_cut(self):
        r = self.run_python("print('x' * 200_000)")
        self.assertEqual(len(r["output"]), runner.MAX_OUTPUT)
        self.assertTrue(r["truncated"])

    def test_time_limit(self):
        holder = {}
        old = runner.TIME_LIMIT
        runner.TIME_LIMIT = 1
        try:
            started = time.monotonic()
            r = runner.execute("python", {"main.py": "print('start', flush=True)\nwhile True: pass"},
                               popen=fake_popen(holder), kill=lambda name: holder["proc"].kill())
        finally:
            runner.TIME_LIMIT = old
        self.assertEqual(r["status"], "timeout")
        self.assertIsNone(r["exitCode"])
        self.assertIn("start", r["output"])
        self.assertLess(time.monotonic() - started, 10)

    def test_http_over_unix_socket(self):
        tmp = tempfile.TemporaryDirectory()
        path = os.path.join(tmp.name, "runner.sock")
        server = runner.Server(path, runner.Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        original = runner.execute
        runner.execute = lambda lang, files: original(lang, files, popen=fake_popen())
        try:
            def request(method, url, body=None):
                conn = http.client.HTTPConnection("localhost")
                conn.sock = socket.socket(socket.AF_UNIX)
                conn.sock.connect(path)
                conn.request(method, url, body=None if body is None else json.dumps(body),
                             headers={"Content-Type": "application/json"})
                resp = conn.getresponse()
                return resp.status, json.loads(resp.read())

            self.assertEqual(request("GET", "/health")[0], 200)
            status, data = request("POST", "/execute", {"lang": "python", "files": {"main.py": "print(6 * 7)"}})
            self.assertEqual((status, data["output"]), (200, "42\n"))
            self.assertEqual(request("POST", "/execute", {"lang": "ruby", "files": {}})[0], 400)
            self.assertEqual(request("POST", "/other", {})[0], 404)
        finally:
            runner.execute = original
            server.shutdown()
            server.server_close()
            tmp.cleanup()


if __name__ == "__main__":
    unittest.main()
