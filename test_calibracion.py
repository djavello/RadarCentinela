import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch
import leer_arduino as lector
from calibracion import Radar, memoria, consultar


class Pruebas(unittest.TestCase):
    def test_margen_inclusivo(self):
        r = Radar(0)
        for i in range(20):
            self.assertIsNone(r.procesar(i/4, 290))
        self.assertEqual(r.procesar(5, 280), (280, "NORMAL"))
        for valor in (80, 100, 100.01, 150, 200, 279.99):
            self.assertEqual(r.procesar(6, valor), (valor, "NORMAL"))
        for valor in (280.01, 290, 400.01, 1.99):
            self.assertIsNone(r.procesar(6, valor))

    def test_fondo(self):
        radar = Radar(0)
        for i, valor in enumerate([300,301,299,300,300]*4 + [50]):
            self.assertIsNone(radar.procesar(i/5, valor))
        self.assertEqual(radar.fase, "CALIBRANDO")
        self.assertIsNone(radar.procesar(5, 295))
        self.assertEqual(radar.fondo, 300)
        self.assertEqual(radar.procesar(6, 50), (50, "ALERTA"))
        self.assertEqual(radar.procesar(7, 50.01), (50.01, "NORMAL"))
        for d in (290.01,300,320,0,-1,float("nan")):
            self.assertIsNone(radar.procesar(8, d))
            self.assertEqual(radar.distancia, 0)
            self.assertEqual(radar.estado, "FUERA DE RANGO")

    def test_fallo(self):
        for serie in ([], [200]*9, [100,200]*10, [10]*20):
            r = Radar(0)
            for d in serie:
                r.procesar(1,d)
            self.assertIsNone(r.procesar(5,None))
            self.assertEqual(r.fase,"ERROR")
            self.assertIsNone(r.procesar(6,40))

    def test_registro(self):
        from unittest.mock import Mock
        from types import SimpleNamespace
        reloj = SimpleNamespace(monotonic=lambda: tiempo[0])
        tiempo=[0]
        def simular(puerto,evento):
            for i in range(11):
                tiempo[0]=i/2
                yield 300
            yield 50
            yield 297
            canal[-1]=1
            yield 40
            for i in range(11):
                tiempo[0]=5+i/2
                yield 200
            yield 190.01
            yield 60
        with tempfile.TemporaryDirectory() as tmp, patch.object(lector,"CSV",Path(tmp)/"test.csv"), patch.object(lector,"time",reloj), patch.object(lector,"leer_mediciones",simular):
            canal=bytearray(4096)
            lector.registrar(Mock(),None,canal)
            self.assertEqual([fila[1:] for fila in lector.filas(lector.CSV)], [("50","ALERTA"),("60","NORMAL")])
            self.assertEqual(consultar(canal)["fondo"],200)
