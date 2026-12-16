"""Calibración y comunicación local entre el lector y el panel de Windows."""
import json
import math
import mmap
import statistics
import time

MARGEN_CM = 10.0
MIN_CM = 2.0
MAX_CM = 400.0
DURACION = 5
MIN_MUESTRAS = 10
TOLERANCIA_CM = 3
FRACCION_ESTABLE = 0.9
NOMBRE = r"Local\RadarCentinela.COM4.Estado"


def memoria():
    # El último byte queda reservado para solicitar otra calibración.
    return mmap.mmap(-1, 4096, tagname=NOMBRE)


def publicar(canal, estado):
    datos = json.dumps(dict(estado, pulso=time.monotonic())).encode() + b"\0"
    canal[:len(datos)] = datos


def consultar(canal):
    datos = canal[:4095].split(b"\0", 1)[0]
    if datos:
        estado = json.loads(datos)
        if time.monotonic() - estado["pulso"] < 2:
            return estado
    return {"fase": "DETENIDO", "distancia": 0, "margen": MARGEN_CM}


class Radar:
    def __init__(self, ahora):
        self.final = ahora + DURACION
        self.muestras = []
        self.fondo = None
        self.distancia_maxima = None
        self.fase = "CALIBRANDO"
        self.aviso = ""
        self.ultima = None
        self.distancia = 0
        self.estado = "FUERA DE RANGO"

    def evaluar(self):
        if len(self.muestras) < MIN_MUESTRAS:
            self.aviso = "Faltan lecturas válidas. Comprueba el sensor y repite la calibración."
        else:
            fondo = statistics.median(self.muestras)
            cerca = sum(abs(d - fondo) <= TOLERANCIA_CM for d in self.muestras)
            if cerca < FRACCION_ESTABLE * len(self.muestras):
                self.aviso = "Fondo inestable. Despeja el campo del sensor y vuelve a calibrar."
            elif fondo - MARGEN_CM < MIN_CM:
                self.aviso = "Fondo demasiado cercano. Aleja el obstáculo y vuelve a calibrar."
            else:
                self.fondo = fondo
                self.distancia_maxima = round(fondo - MARGEN_CM, 6)
        self.fase = "ERROR" if self.aviso else "ACTIVO"

    def procesar(self, ahora, valor):
        valida = valor is not None and math.isfinite(valor) and MIN_CM <= valor <= MAX_CM
        if self.fase == "CALIBRANDO":
            if ahora < self.final:
                if valida:
                    self.muestras.append(valor)
                return
            self.evaluar()
        if self.fase != "ACTIVO":
            return
        if valor is None and self.ultima is not None and ahora - self.ultima < 1:
            return  # Un timeout corto entre dos lecturas no borra el indicador.
        self.distancia = 0
        self.estado = "FUERA DE RANGO"
        if valor is not None:
            self.ultima = ahora
        if valida and valor <= self.distancia_maxima:
            self.distancia = valor
            self.estado = "ALERTA" if valor <= 50 else "NORMAL"
            return valor, self.estado

    def resumen(self, ahora):
        return dict(fase=self.fase, fondo=self.fondo, margen=MARGEN_CM,
                    distancia_maxima=self.distancia_maxima,
                    aviso=self.aviso, distancia=self.distancia, estado=self.estado,
                    segundos=max(0, math.ceil(self.final - ahora)),
                    muestras=len(self.muestras))
