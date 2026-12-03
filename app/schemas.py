from pydantic import BaseModel, Field
 
class LoteNuevo(BaseModel):
    cultivo: str = Field(min_length=1, max_length=100)
    area: float = Field(gt=0)
    descripcion: str = ""
    cantidad: int = Field(gt=0)
 
class Lote(LoteNuevo):
    id: int