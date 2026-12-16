"""Dashboard local de RadarCentinela. Ejecutar con py dashboard.py."""
import json
import math
import webbrowser
from calibracion import consultar, memoria
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import datetime

BASE = Path(__file__).resolve().parent
CSV = BASE / "Datos" / "RadarCentinela.csv"
URL = "http://127.0.0.1:8765/"


def novedades(offset):
    filas = []
    try:
        with CSV.open("rb") as archivo:
            archivo.seek(offset)
            for linea in archivo:
                if not linea.endswith(b"\n"):
                    break  # El lector aún está escribiendo esta fila.
                offset += len(linea)
                try:
                    fecha, valor, estado = linea.decode("utf-8-sig").strip().split(",")
                    if fecha == "timestamp":
                        continue
                    instante = datetime.fromisoformat(fecha)
                    distancia = float(valor)
                    if math.isfinite(distancia) and estado in ("NORMAL", "ALERTA"):
                        filas.append([fecha, distancia, estado, round(instante.timestamp()*1000)])
                except (ValueError, OverflowError, OSError):
                    continue
    except FileNotFoundError:
        pass
    return {"offset": offset, "rows": filas}


class Panel(BaseHTTPRequestHandler):
    def do_POST(self):
        if (self.path != "/calibrar" or self.headers.get("Origin") != URL.rstrip("/")
                or self.headers.get("X-Radar") != "calibrar"):
            return self.send_error(403)
        with memoria() as canal:
            if consultar(canal)["fase"] not in ("ACTIVO", "ERROR"):
                return self.send_error(409)
            canal[-1] = 1
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/":
            contenido = (BASE / "dashboard.html").read_bytes()
            tipo = "text/html"
        elif self.path == "/analisis.js":
            contenido = (BASE / "analisis.js").read_bytes()
            tipo = "text/javascript"
        elif self.path.startswith("/datos?") and self.path[7:].isdigit() and len(self.path) <= 25:
            try:
                with memoria() as canal:
                    radar = consultar(canal)
                contenido = json.dumps(dict(novedades(int(self.path[7:])), radar=radar)).encode()
            except (OSError, ValueError):
                return self.send_error(503)
            tipo = "application/json"
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", tipo + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(contenido)))
        self.end_headers()
        self.wfile.write(contenido)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8765), Panel) as servidor:
        print(URL, "· Ctrl+C para cerrar el dashboard")
        webbrowser.open(URL)
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            pass
