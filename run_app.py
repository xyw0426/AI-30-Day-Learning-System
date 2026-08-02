import os
import socket
import sys
import threading
import webbrowser
from pathlib import Path


def is_frozen():
    return bool(getattr(sys, "frozen", False))


def resource_dir():
    if is_frozen():
        return Path(getattr(sys, "_MEIPASS", Path(sys.executable).parent))
    return Path(__file__).resolve().parent


def data_dir():
    if is_frozen():
        local = Path(sys.executable).parent / "data"
        try:
            local.mkdir(parents=True, exist_ok=True)
            probe = local / ".write_test"
            probe.write_text("ok", encoding="utf-8")
            probe.unlink()
            return local
        except OSError:
            base = Path(os.environ.get("LOCALAPPDATA", Path.home()))
            path = base / "AILearningLab"
    else:
        path = Path(__file__).resolve().parent / "data"
    path.mkdir(parents=True, exist_ok=True)
    return path


def pick_port(start=8000, attempts=10):
    for port in range(start, start + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return start


def main():
    import multiprocessing

    multiprocessing.freeze_support()

    res = resource_dir()
    data = data_dir()
    os.environ["APP_RESOURCE_DIR"] = str(res)
    os.environ["APP_DATA_DIR"] = str(data)
    os.environ["APP_STATIC_DIR"] = str(res / "frontend_dist")

    import uvicorn

    port = pick_port()
    url = f"http://localhost:{port}"
    threading.Timer(2.5, lambda: webbrowser.open(url)).start()

    print("=" * 50)
    print("  AI Learning Lab")
    print(f"  URL: {url}")
    print(f"  Data: {data}")
    print("  Close this window to stop.")
    print("=" * 50)
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=port, log_level="info")


if __name__ == "__main__":
    main()
