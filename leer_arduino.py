"""Monitor serie de RadarCentinela."""

import csv
import ctypes
import math
import sys
import time
from calibracion import Radar, memoria, publicar
from ctypes import wintypes
from datetime import datetime
from pathlib import Path

import serial

PUERTO = "COM4"
BAUDIOS = 9600
DATOS = Path(__file__).resolve().parent / "Datos"
CSV = DATOS / "RadarCentinela.csv"
COLUMNAS = ["timestamp", "distancia_cm", "estado"]
EVENTO = r"Local\RadarCentinela.COM4.Detener"

# El evento existe mientras el lector está activo y permite pedir el cierre.
win = ctypes.WinDLL("kernel32", use_last_error=True)
win.CreateEventW.argtypes = [ctypes.c_void_p, wintypes.BOOL, wintypes.BOOL, wintypes.LPCWSTR]
win.CreateEventW.restype = wintypes.HANDLE
win.OpenEventW.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.LPCWSTR]
win.OpenEventW.restype = wintypes.HANDLE
win.SetEvent.argtypes = win.CloseHandle.argtypes = [wintypes.HANDLE]
win.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]


def detener():
    evento = win.OpenEventW(2, False, EVENTO)  # EVENT_MODIFY_STATE
    if not evento:
        if ctypes.get_last_error() == 2:
            return 0
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        if not win.SetEvent(evento):
            raise ctypes.WinError(ctypes.get_last_error())
    finally:
        win.CloseHandle(evento)
    return 0


def filas(ruta):
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.reader(archivo, strict=True)
        if next(lector, None) != COLUMNAS:
            raise ValueError(f"Encabezado inesperado en {ruta}")
        for fila in lector:
            if not fila or fila == COLUMNAS:
                continue
            if len(fila) != 3:
                raise ValueError(f"Registro incompleto en {ruta}, línea {lector.line_num}")
            yield tuple(fila)


def migrar():
    anteriores = sorted(DATOS.glob("????-??-??.csv"))
    if not anteriores:
        return
    respaldo = DATOS.parent / "Respaldo_diarios"
    respaldo.mkdir(exist_ok=True)
    vistos = set(filas(CSV)) if CSV.exists() and CSV.stat().st_size else set()
    for ruta in anteriores:
        originales = list(filas(ruta))
        with CSV.open("a", newline="", encoding="utf-8") as archivo:
            escritor = csv.writer(archivo)
            if archivo.tell() == 0:
                escritor.writerow(COLUMNAS)
            for fila in originales:
                if fila not in vistos:
                    escritor.writerow(fila)
                    vistos.add(fila)
        if not set(originales).issubset(set(filas(CSV))):
            raise ValueError(f"No se pudo verificar la migración de {ruta}")
        ruta.rename(respaldo / ruta.name)


def leer_mediciones(puerto, evento):
    pendiente = b""
    while win.WaitForSingleObject(evento, 0) == 258:  # WAIT_TIMEOUT
        pendiente += puerto.read_until(b"\n", size=256)
        if not pendiente.endswith(b"\n"):
            if len(pendiente) > 256:
                pendiente = b""
            yield None
            continue

        linea = pendiente.decode("ascii", errors="replace").strip().rstrip("\\")
        pendiente = b""
        if not linea:
            yield 0
            continue
        try:
            valor, estado = linea.split(",")
            distancia = float(valor)
            estado = estado.strip()
            if not math.isfinite(distancia) or estado not in {"NORMAL", "ALERTA"}:
                raise ValueError
        except ValueError:
            print(f"Línea descartada: {linea!r}", file=sys.stderr)
            yield 0
            continue
        yield distancia


def registrar(puerto, evento, canal):
    canal[-1] = 0
    radar = Radar(time.monotonic())
    publicar(canal, radar.resumen(time.monotonic()))
    print("CALIBRANDO · Despeja el sensor durante 5 segundos.", flush=True)
    for valor in leer_mediciones(puerto, evento):
        ahora = time.monotonic()
        if canal[-1]:
            canal[-1] = 0
            puerto.reset_input_buffer()
            radar = Radar(time.monotonic())
            publicar(canal, radar.resumen(time.monotonic()))
            print("CALIBRANDO", flush=True)
            continue
        fase = radar.fase
        resultado = radar.procesar(ahora, valor)
        if fase != radar.fase:
            print(radar.aviso or f"Fondo: {radar.fondo:.2f} cm", flush=True)
        if resultado:
            guardar_medicion(datetime.now(), *resultado)
            print(f"Distancia: {valor:.2f} | Alarma: {radar.estado}", flush=True)
        publicar(canal, radar.resumen(ahora))


def guardar_medicion(instante, distancia, estado):
    with CSV.open("a", newline="", encoding="utf-8") as archivo:
        escritor = csv.writer(archivo)
        if archivo.tell() == 0:
            escritor.writerow(COLUMNAS)
        escritor.writerow([instante.isoformat(sep=" ", timespec="milliseconds"), distancia, estado])


def main():
    if sys.argv[1:] == ["--detener"]:
        return detener()
    evento = win.CreateEventW(None, True, False, EVENTO)
    if not evento:
        raise ctypes.WinError(ctypes.get_last_error())
    if ctypes.get_last_error() == 183:  # ERROR_ALREADY_EXISTS
        win.CloseHandle(evento)
        print("RadarCentinela ya está activo.")
        return 0
    try:
        DATOS.mkdir(exist_ok=True)
        migrar()
        with serial.Serial(PUERTO, BAUDIOS, timeout=0.1) as puerto, memoria() as canal:
            print(f"Escuchando {PUERTO} a {BAUDIOS} baudios. Ctrl+C para salir.")
            registrar(puerto, evento, canal)
    except KeyboardInterrupt:
        print("\nLectura detenida.")
    except serial.SerialException as error:
        print(f"Error en {PUERTO}: {error}", file=sys.stderr)
        return 1
    except (OSError, ValueError, csv.Error) as error:
        print(f"Error al guardar en {DATOS}: {error}", file=sys.stderr)
        return 1
    finally:
        win.CloseHandle(evento)
    return 0


if __name__ == "__main__":
    sys.exit(main())
