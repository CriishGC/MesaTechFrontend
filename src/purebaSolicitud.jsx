import { useEffect, useState } from 'react';

function SolicitudesFalsas() {
    
    const [mensaje, setMensaje] = useState("Cargando...");

    useEffect(() => {
    fetch('http://localhost:4000/api/solicitudesFalsas')
      .then((res) => res.json())
      .then((data) => {
        setMensaje(JSON.stringify(data));
      });
  }, []);

  return (
    <div style={{border: '2px solid blue'}}>
      <h1>Prueba de conexión</h1>
      <p>{mensaje}</p>
    </div>
  );
}

export default SolicitudesFalsas;