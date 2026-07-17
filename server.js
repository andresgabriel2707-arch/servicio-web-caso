const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = process.env.PORT || 3000;
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pruebita_1'
};

let db = null;
let server = null;

// Middleware para leer datos JSON enviados en las peticiones
app.use(express.json());

// Función para inicializar la base de datos y crear la tabla de usuarios
async function initializeDatabase() {
  if (db) {
    return db;
  }

  // Crear la conexión con MySQL
  db = await mysql.createConnection(dbConfig);

  // Crear la tabla de usuarios si aún no existe
  await db.execute(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      usuario VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(100) NOT NULL
    )
  `);

  return db;
}

// Función para cerrar correctamente la base de datos y el servidor
async function closeServer() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }

  if (db) {
    await db.end();
    db = null;
  }
}

// Ruta para servir la página HTML de administración
app.get('/admin', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Panel de Autenticación</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Arial', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 10px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
          width: 100%;
          max-width: 400px;
        }
        h1 {
          text-align: center;
          color: #333;
          margin-bottom: 30px;
          font-size: 24px;
        }
        .form-group {
          margin-bottom: 20px;
        }
        label {
          display: block;
          margin-bottom: 5px;
          color: #555;
          font-weight: bold;
        }
        input {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 5px;
          font-size: 14px;
        }
        input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 5px rgba(102, 126, 234, 0.5);
        }
        .button-group {
          display: flex;
          gap: 10px;
          margin-top: 30px;
        }
        button {
          flex: 1;
          padding: 12px;
          border: none;
          border-radius: 5px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: 0.3s;
        }
        .btn-registro {
          background: #667eea;
          color: white;
        }
        .btn-registro:hover {
          background: #5568d3;
        }
        .btn-login {
          background: #764ba2;
          color: white;
        }
        .btn-login:hover {
          background: #653a82;
        }
        .mensaje {
          margin-top: 20px;
          padding: 15px;
          border-radius: 5px;
          text-align: center;
          display: none;
          font-weight: bold;
        }
        .mensaje.exito {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
          display: block;
        }
        .mensaje.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
          display: block;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔐 Autenticación</h1>
        <div class="form-group">
          <label for="usuario">Usuario:</label>
          <input type="text" id="usuario" placeholder="Ingresa tu usuario">
        </div>
        <div class="form-group">
          <label for="password">Contraseña:</label>
          <input type="password" id="password" placeholder="Ingresa tu contraseña">
        </div>
        <div class="button-group">
          <button class="btn-registro" onclick="registro()">Registrarse</button>
          <button class="btn-login" onclick="login()">Iniciar Sesión</button>
        </div>
        <div id="mensaje" class="mensaje"></div>
      </div>

      <script>
        // Función para registrar un nuevo usuario
        function registro() {
          const usuario = document.getElementById('usuario').value;
          const password = document.getElementById('password').value;

          if (!usuario || !password) {
            mostrarMensaje('Por favor completa todos los campos', 'error');
            return;
          }

          // Enviar la petición de registro al servidor
          fetch('/registro', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
          })
          .then(async (response) => {
            const data = await response.json();
            return { response, data };
          })
          .then(({ response, data }) => {
            mostrarMensaje(data.mensaje, response.ok ? 'exito' : 'error');
            if (response.ok) {
              document.getElementById('usuario').value = '';
              document.getElementById('password').value = '';
            }
          })
          .catch(error => mostrarMensaje('Error en la conexión: ' + error, 'error'));
        }

        // Función para iniciar sesión
        function login() {
          const usuario = document.getElementById('usuario').value;
          const password = document.getElementById('password').value;

          if (!usuario || !password) {
            mostrarMensaje('Por favor completa todos los campos', 'error');
            return;
          }

          // Enviar la petición de login al servidor
          fetch('/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
          })
          .then(async (response) => {
            const data = await response.json();
            return { response, data };
          })
          .then(({ response, data }) => {
            mostrarMensaje(data.mensaje, response.ok ? 'exito' : 'error');
            if (response.ok) {
              document.getElementById('usuario').value = '';
              document.getElementById('password').value = '';
            }
          })
          .catch(error => mostrarMensaje('Error en la conexión: ' + error, 'error'));
        }

        // Función auxiliar para mostrar mensajes de éxito o error
        function mostrarMensaje(texto, tipo) {
          const mensajeDiv = document.getElementById('mensaje');
          mensajeDiv.textContent = texto;
          mensajeDiv.className = 'mensaje ' + tipo;
          setTimeout(() => {
            mensajeDiv.className = 'mensaje';
          }, 5000);
        }

        // Permitir enviar con Enter al presionar la tecla Enter
        document.getElementById('password').addEventListener('keypress', function(event) {
          if (event.key === 'Enter') {
            login();
          }
        });
      </script>
    </body>
    </html>
  `);
});

// Ruta para registrar un usuario en la base de datos
app.post('/registro', async (req, res) => {
  const { usuario, password } = req.body;

  // Validación básica de datos
  if (!usuario || !password) {
    return res.status(400).json({ mensaje: 'El usuario y la contraseña son obligatorios' });
  }

  try {
    const dbConnection = await initializeDatabase();

    // Insertar el nuevo usuario en la tabla usuarios
    await dbConnection.execute('INSERT INTO usuarios (usuario, password) VALUES (?, ?)', [usuario, password]);

    return res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
  } catch (error) {
    // Manejar errores de usuario duplicado
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El usuario ya está registrado' });
    }

    console.error(error);
    return res.status(500).json({ mensaje: 'Error al registrar el usuario' });
  }
});

// Ruta para iniciar sesión consultando la base de datos
app.post('/login', async (req, res) => {
  const { usuario, password } = req.body;

  // Validación básica de datos
  if (!usuario || !password) {
    return res.status(400).json({ mensaje: 'El usuario y la contraseña son obligatorios' });
  }

  const dbConnection = await initializeDatabase();

  // Buscar el usuario y comprobar si coincide con la contraseña
  const [rows] = await dbConnection.execute('SELECT id FROM usuarios WHERE usuario = ? AND password = ?', [usuario, password]);

  if (rows.length > 0) {
    return res.status(200).json({ mensaje: 'Autenticación satisfactoria' });
  }

  return res.status(401).json({ mensaje: 'Error en la autenticación' });
});

// Ruta de prueba para verificar que el servicio responde
app.get('/', (req, res) => {
  res.send('Servicio de autenticación funcionando');
});

// Iniciar el servidor solo cuando se ejecuta directamente este archivo
if (require.main === module) {
  (async () => {
    await initializeDatabase();
    server = app.listen(port, () => {
      console.log(`Servidor corriendo en http://localhost:${port}`);
    });
  })();
}

module.exports = {
  app,
  initializeDatabase,
  closeServer
};
