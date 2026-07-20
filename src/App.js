import React, { useState, useEffect } from 'react';
import FormularioAgregar from './components/FormularioAgregar';
import './App.css';

const API_URL = 'https://cecyflix-bhm7.onrender.com';

function App() {
  const [peliculas, setPeliculas] = useState([]);
  const [peliculasFiltradas, setPeliculasFiltradas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modoDescripcion, setModoDescripcion] = useState(false);
  const [recomendacion, setRecomendacion] = useState('');
  const [peliculaAEditar, setPeliculaAEditar] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/peliculas`)
      .then(res => res.json())
      .then(data => {
        setPeliculas(data);
        setPeliculasFiltradas(data);
      })
      .catch(err => console.error('Error al obtener películas:', err));
  }, []);

  // Búsqueda tradicional
  const handleBuscar = (e) => {
    e.preventDefault();
    const texto = busqueda.toLowerCase();
    const resultado = peliculas.filter(p =>
      p.titulo.toLowerCase().includes(texto) ||
      p.genero?.toLowerCase().includes(texto) ||
      p.titulo.toLowerCase().startsWith(texto)
    );
    setPeliculasFiltradas(resultado);
    setRecomendacion('');
  };

  // Búsqueda por IA
  const handleBuscarPorDescripcion = async () => {
    try {
      const res = await fetch(`${API_URL}/api/recomendaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: `Dame una recomendación basada en esta descripción: ${busqueda}. Usa solo películas de este catálogo: ${peliculas.map(p => p.titulo).join(', ')}.` 
        })
      });
      const data = await res.json();
      setRecomendacion(data.recomendacion);
      
      const seleccionadas = peliculas.filter(p =>
        data.recomendacion.toLowerCase().includes(p.titulo.toLowerCase())
      );
      if (seleccionadas.length > 0) {
        setPeliculasFiltradas(seleccionadas);
      }
    } catch (err) {
      console.error('Error con IA:', err);
    }
  };

  // Callback al guardar desde el formulario
  const handleGuardarPelicula = (pelicula, accion) => {
    if (accion === 'agregar') {
      const nuevaLista = [...peliculas, pelicula];
      setPeliculas(nuevaLista);
      setPeliculasFiltradas(nuevaLista);
    } else if (accion === 'editar') {
      const listaActualizada = peliculas.map(p => p._id === pelicula._id ? pelicula : p);
      setPeliculas(listaActualizada);
      setPeliculasFiltradas(listaActualizada);
      setPeliculaAEditar(null);
    }
  };

  return (
    <div className="App">
      <h1 className="titulo">CECYFLIX</h1>

      {/* Formulario para Agregar / Editar */}
      <FormularioAgregar 
        peliculaAEditar={peliculaAEditar} 
        alGuardar={handleGuardarPelicula} 
        cancelarEdicion={() => setPeliculaAEditar(null)} 
      />

      {/* Buscador */}
      <form className="buscador" onSubmit={handleBuscar}>
        <input
          type="text"
          placeholder={modoDescripcion ? 'Describe la peli que buscas...' : 'Busca por título o género'}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {!modoDescripcion ? (
          <button type="submit">Buscar</button>
        ) : (
          <button type="button" className="btn-ia" onClick={handleBuscarPorDescripcion}>
            Buscar con IA 🤖
          </button>
        )}
        <button 
          type="button" 
          onClick={() => setModoDescripcion(!modoDescripcion)}
          style={{ backgroundColor: '#444' }}
        >
          {modoDescripcion ? 'Modo Normal' : 'Modo IA'}
        </button>
      </form>

      {/* Recomendación IA */}
      {recomendacion && (
        <div className="bloque-recomendaciones">
          <h2>IA sugiere:</h2>
          <p>{recomendacion}</p>
        </div>
      )}

      {/* Galería de películas */}
      <div className="galeria">
        <h2>Catálogo de Películas</h2>
        <div className="grid">
          {peliculasFiltradas.map((p) => (
            <div key={p._id} className="tarjeta">
              <img src={p.poster} alt={p.titulo} />
              <div className="info">
                <h3>{p.titulo}</h3>
                <p>{p.genero}</p>
                <span>{p.descripcion?.slice(0, 60)}...</span>
                <button 
                  onClick={() => setPeliculaAEditar(p)}
                  style={{ marginTop: '10px', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  ✏️ Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;