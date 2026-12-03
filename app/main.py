from fastapi import FastAPI, HTTPException
from .db import conectar
from .schemas import Lote, LoteNuevo
 
app = FastAPI(title="API de lotes de semillas")
 
 
@app.get("/api/lotes", response_model=list[Lote])
def listar_lotes():
    with conectar() as conexion, conexion.cursor() as cursor:
        cursor.execute(
            "SELECT id, cultivo, area, descripcion, cantidad "
            "FROM lotes ORDER BY id"
        )
        return cursor.fetchall()
 
 
@app.post("/api/lotes", response_model=Lote, status_code=201)
def crear_lote(datos: LoteNuevo):
    cultivo = datos.cultivo.strip()
 
    if not cultivo:
        raise HTTPException(422, "Escribe un nombre de cultivo válido")
 
    with conectar() as conexion, conexion.cursor() as cursor:
        cursor.execute(
            "INSERT INTO lotes (cultivo, area, descripcion, cantidad) "
            "VALUES (%s, %s, %s, %s)",
            (cultivo, datos.area, datos.descripcion.strip(), datos.cantidad)
        )
        lote = Lote(
            id=cursor.lastrowid,
            cultivo=cultivo,
            area=datos.area,
            descripcion=datos.descripcion.strip(),
            cantidad=datos.cantidad
        )
        conexion.commit()
        return lote
 
 
@app.delete("/api/lotes/{lote_id}")
def eliminar_lote(lote_id: int):
    with conectar() as conexion, conexion.cursor() as cursor:
        cursor.execute(
            "DELETE FROM lotes WHERE id = %s",
            (lote_id,)
        )
        if cursor.rowcount == 0:
            raise HTTPException(404, "No existe un lote con ese identificador")
        conexion.commit()
 
    return {"mensaje": "Lote eliminado correctamente"}
