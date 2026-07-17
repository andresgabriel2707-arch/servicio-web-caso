# Documento técnico: Servicio web de registro e inicio de sesión

## 1. Introducción
Este proyecto consiste en un servicio web desarrollado con Node.js y Express que permite realizar el registro de usuarios y su autenticación mediante un inicio de sesión. El sistema recibe un usuario y una contraseña, valida las credenciales y responde con mensajes claros según el resultado de la operación.

## 2. Objetivo
Desarrollar un servicio web funcional que permita:
- Registrar nuevos usuarios.
- Iniciar sesión con credenciales válidas.
- Mostrar mensajes de autenticación satisfactoria o error en la autenticación.
- Guardar los datos de usuarios en una base de datos MySQL.

## 3. Tecnologías utilizadas
- Node.js
- Express
- MySQL
- mysql2
- JavaScript

## 4. Estructura del proyecto
El proyecto cuenta con los siguientes archivos principales:
- server.js: contiene la lógica del servidor, las rutas de registro y login, y la conexión a la base de datos.
- package.json: define las dependencias y scripts del proyecto.
- auth.test.js: archivo de prueba para verificar el funcionamiento del registro y login.

## 5. Funcionalidades implementadas
### 5.1 Registro de usuarios
La ruta POST /registro recibe un usuario y una contraseña. Si los datos son válidos, se insertan en la base de datos y se devuelve un mensaje de éxito.

### 5.2 Inicio de sesión
La ruta POST /login recibe un usuario y una contraseña. Si coinciden con un registro existente, devuelve el mensaje "Autenticación satisfactoria". En caso contrario, devuelve "Error en la autenticación".

### 5.3 Base de datos
Se utiliza MySQL con la base de datos llamada pruebita_1. La tabla usuarios almacena:
- id: identificador único
- usuario: nombre de usuario
- password: contraseña

## 6. Flujo de funcionamiento
1. El cliente envía una petición al endpoint /registro o /login.
2. El servidor valida los datos recibidos.
3. Se realiza la consulta o inserción en la base de datos MySQL.
4. El sistema responde con un mensaje JSON indicando el resultado.

## 7. Ejemplo de uso
### Registro
Request:
```json
{
  "usuario": "juan",
  "password": "1234"
}
```

Respuesta:
```json
{
  "mensaje": "Usuario registrado correctamente"
}
```

### Login
Request:
```json
{
  "usuario": "juan",
  "password": "1234"
}
```

Respuesta:
```json
{
  "mensaje": "Autenticación satisfactoria"
}
```

## 8. Pruebas realizadas
Se verificó el funcionamiento del sistema mediante pruebas de registro e inicio de sesión, confirmando que:
- El usuario puede registrarse correctamente.
- Las credenciales válidas autenticaron correctamente.
- Las credenciales incorrectas devolvieron error de autenticación.

## 9. Conclusión
El servicio web desarrollado cumple con los requisitos solicitados, permitiendo registrar usuarios y autenticar credenciales mediante una base de datos MySQL. Esto proporciona una solución funcional, escalable y fácil de mantener para el manejo de usuarios.
