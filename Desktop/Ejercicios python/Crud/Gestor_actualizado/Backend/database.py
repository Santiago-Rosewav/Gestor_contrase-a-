from contextlib import contextmanager

import pymysql
from pymysql.constants import CLIENT

from config import DB


def conectar():
    """Crea una conexión nueva a MySQL (filas devueltas como diccionarios)."""
    return pymysql.connect(
        host=DB["host"],
        port=DB["port"],
        user=DB["user"],
        password=DB["password"],
        database=DB["database"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        client_flag=CLIENT.FOUND_ROWS,
    )


@contextmanager
def cursor(commit=False):
    """
    Uso:
        with cursor() as cur:                 # consultas (SELECT)
        with cursor(commit=True) as cur:      # INSERT / UPDATE / DELETE
    """
    conn = conectar()
    try:
        cur = conn.cursor()
        yield cur
        if commit:
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
