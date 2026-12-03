import { useEffect, useState } from 'react';
 
export default function App() {
    const [lotes, setLotes] = useState([]);
    const [cultivo, setCultivo] = useState('');
    const [area, setArea] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [cantidad, setCantidad] = useState('');
    const [estado, setEstado] = useState('Cargando lotes...');
    const [guardando, setGuardando] = useState(false);
    const cargando = estado === 'Cargando lotes...';
 
    useEffect(() => {
        cargarLotes();
    }, []);
 
    async function cargarLotes() {
        try {
            const respuesta = await fetch('/api/lotes');
            if (!respuesta.ok) throw new Error();
            const datos = await respuesta.json();
            setLotes(datos);
            setEstado('');
        } catch {
            setEstado('No se pudo cargar la lista de lotes.');
        }
    }
 
    async function registrar(evento) {
        evento.preventDefault();
 
        if (!cultivo.trim() || !area || Number(area) <= 0 ||
            !Number.isInteger(Number(cantidad)) || Number(cantidad) <= 0) {
            setEstado('Revisa los datos. Todos deben ser válidos.');
            return;
        }
 
        setGuardando(true);
        try {
            const respuesta = await fetch('/api/lotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cultivo: cultivo.trim(),
                    area: Number(area),
                    descripcion: descripcion.trim(),
                    cantidad: Number(cantidad)
                })
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) {
                throw new Error(datos.detail || 'No se pudo registrar el lote.');
            }
 
            setLotes((actuales) => [...actuales, datos]);
            setCultivo('');
            setArea('');
            setDescripcion('');
            setCantidad('');
            setEstado('Lote registrado correctamente.');
        } catch (error) {
            setEstado(error.message || 'No se pudo guardar el lote.');
        } finally {
            setGuardando(false);
        }
    }
 
    async function eliminar(id) {
        try {
            const respuesta = await fetch('/api/lotes/' + id, {
                method: 'DELETE'
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) {
                throw new Error(datos.detail || 'No se pudo eliminar el lote.');
            }
            setLotes((actuales) =>
                actuales.filter((lote) => lote.id !== id)
            );
            setEstado('Lote eliminado correctamente.');
        } catch (error) {
            setEstado(error.message || 'No se pudo eliminar el lote.');
        }
    }
 
    return (
        <main>
            <h1>Registro de lotes de semillas</h1>
 
            <form onSubmit={registrar}>
                <label htmlFor="cultivo">Nombre del cultivo</label>
                <input id="cultivo" value={cultivo} maxLength={100}
                    required onChange={(e) => setCultivo(e.target.value)} />
 
                <label htmlFor="area">Área en m²</label>
                <input id="area" type="number" min="0.01" step="0.01"
                    value={area} required onChange={(e) => setArea(e.target.value)} />
 
                <label htmlFor="descripcion">Descripción</label>
                <textarea id="descripcion" value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)} />
 
                <label htmlFor="cantidad">Cantidad de semillas</label>
                <input id="cantidad" type="number" min="1" step="1"
                    value={cantidad} required
                    onChange={(e) => setCantidad(e.target.value)} />
 
                <button disabled={guardando || cargando}>
                    {guardando ? 'Guardando...' : 'Registrar lote'}
                </button>
            </form>
 
            <p role="status">{estado}</p>
            <h2>Lotes registrados</h2>
 
            {lotes.length === 0 ? (
                <p>No hay lotes registrados.</p>
            ) : (
                <ul>
                    {lotes.map((lote) => (
                        <li key={lote.id}>
                            ID: {lote.id} | Cultivo: {lote.cultivo} |
                            Área: {lote.area} m² | Cantidad: {lote.cantidad} |
                            Descripción: {lote.descripcion}
                            <button onClick={() => eliminar(lote.id)}>
                                Eliminar
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
