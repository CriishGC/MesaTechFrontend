# MesaTech Frontend · EP2

React con MSAL conserva el acceso de EP1: React → API Gateway → BFF → microservicios.
El navegador no conecta directamente a las EC2, RDS ni RabbitMQ.

## Configuración y ejecución local

Se validó con Node.js 24.22.1 y npm 11.6.2, usando las versiones de
`package-lock.json` sin actualizar dependencias.

1. Crear `.env.local` a partir de `.env.example` y asignar a
   `REACT_APP_API_BASE_URL` la URL HTTPS de API Gateway, sin barra final.
2. La API del laboratorio verificada es
   `https://1w3u79qi19.execute-api.us-east-1.amazonaws.com`.
3. Ejecutar `npm ci`, luego `npm start` y abrir `http://localhost:3000/`.
4. Para compilar: `npm run build`. Para pruebas: `npm test -- --watchAll=false`.
5. Detener el frontend local con Ctrl+C. Reiniciar `npm start` después de cambiar
   variables: Create React App incorpora esos valores durante el arranque/build.

`src/authConfig.js` conserva tenant, client ID, scope y redirect URI de EP1.
El redirect URI y CORS de Gateway y BFF deben corresponder al origen de React.
La configuración actual permite `http://localhost:3000`. No subir tokens,
contraseñas, claves privadas ni archivos de configuración reales al repositorio.

## Flujo de categorías y solicitudes

- El administrador crea categorías mediante `POST /v1/catalogo/categorias`.
- Guardar/publicar no significa que el consumidor haya terminado de persistir.
- Nueva solicitud consulta `GET /v1/solicitudes/categorias`: muestra únicamente
  la copia local recibida por Solicitudes, identificada por `categoriaId`.
- **Actualizar categorías disponibles** vuelve a consultar la copia. Si el
  consumidor está detenido, una categoría pendiente no aparece hasta consumirse.
- La creación envía `titulo`, `descripcion`, `categoriaId` numérico y `prioridad`
  a `POST /v1/solicitudes`. Las prioridades se consultan desde Catálogo.
- Un 409 vuelve a consultar las categorías e informa que aún no están disponibles.
- Ante `PUBLICACION_NO_CONFIRMADA`, se muestran el guardado, `categoriaId` y
  `eventId`; se bloquea repetir el envío desde ese formulario. Comprobar con el
  equipo el registro y el mensaje antes de volver a crear una categoría.
- Ante un resultado incierto del servicio, verificar el catálogo antes de repetir
  la creación. No existe un reenvío automático del POST.

Se mantienen las pantallas de EP1 y la consulta de v2. Los permisos y las reglas
de estado deben ser validados también por el BFF y el microservicio.

## Validación

Las pruebas de componentes cubren categoría pendiente, actualización manual,
envío de `categoriaId`, 409 y publicación no confirmada. No sustituyen P1–P8.
Las pruebas de evaluación deben registrar usuarios/roles, categoría y evento,
HTTP, registros de ambos RDS y estado de RabbitMQ. P2 debe partir de React con
un administrador autenticado; P3–P7 requieren coordinar las interrupciones de
consumidor, aplicaciones y broker con el equipo.

La compilación conserva advertencias preexistentes por variables sin uso en
`AllSolicitudes.js`; no se actualizaron dependencias ni se rediseñó esa pantalla.
