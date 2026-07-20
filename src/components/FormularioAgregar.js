import React, { useState, useEffect } from 'react';

function FormularioAgregar({ peliculaAEditar, alGuardar, cancelarEdicion }) {
  const [titulo, setTitulo] = useState('');
  const [genero, setGenero] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [poster, setPoster] = useState('');

  useEffect(() => {
    if (peliculaAEditar) {
      setTitulo(peliculaAEditar.titulo || '');
      setGenero(peliculaAEditar.genero || '');
      setDescripcion(peliculaAEditar.descripcion || '');
      setPoster(peliculaAEditar.poster || '');
    } else {
      limpiarFormulario();
    }
  }, [peliculaAEditar]);

  const limpiarFormulario = () => {
    setTitulo('');
    setGenero('');
    setDescripcion('');
    setPoster('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const datosPelicula = { titulo, genero, descripcion, poster };

    try {
      if (peliculaAEditar) {
        // Modo EDITAR (PUT)
        const res = await fetch(`/api/peliculas/${peliculaAEditar._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datosPelicula)
        });
        const data = await res.json();
        alGuardar(data, 'editar');
      } else {
        // Modo AGREGAR (POST)
        const res = await fetch('/api/peliculas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datosPelicula)
        });
        const data = await res.json();
        alGuardar(data, 'agregar');
      }
      limpiarFormulario();
    } catch (error) {
      console.error('Error al procesar la película:', error);
    }
  };

  return (
    <div className="bloque-recomendaciones">
      <h3>{peliculaAEditar ? `Editar película: ${peliculaAEditar.titulo}` : '➕ Agregar Nueva Película'}</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Título" 
          value={titulo} 
          onChange={(e) => setTitulo(e.target.value)} 
          required 
        />
        <input 
          type="text" 
          placeholder="Género" 
          value={genero} 
          onChange={(e) => setGenero(e.target.value)} 
        />
        <input 
          type="text" 
          placeholder="URL de la imagen (Poster)" 
          value={poster} 
          onChange={(e) => setPoster(e.target.value)} 
        />
        <textarea 
          placeholder="Sinopsis / Descripción" 
          rows="3"
          value={descripcion} 
          onChange={(e) => setDescripcion(e.target.value)} 
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" className="btn-ia">
            {peliculaAEditar ? 'Guardar Cambios' : 'Agregar Película'}
          </button>
          {peliculaAEditar && (
            <button type="button" onClick={cancelarEdicion}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default FormularioAgregar;