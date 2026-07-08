4.3.1 Módulo de Autenticación

El módulo de autenticación constituye uno de los componentes más importantes de la API, ya que es el encargado de verificar la identidad de los usuarios que interactúan con el sistema y controlar el acceso a los recursos protegidos. Mediante este conjunto de endpoints se implementan las operaciones relacionadas con el inicio y cierre de sesión, la verificación del estado de autenticación y la administración de los tokens utilizados durante la sesión del usuario.

El desarrollo de este módulo tuvo como objetivo garantizar que únicamente los usuarios con credenciales válidas puedan acceder a las funcionalidades correspondientes a su perfil. Para ello se implementó un flujo de autenticación basado en JSON Web Token (JWT), permitiendo mantener sesiones seguras y evitando el acceso no autorizado a la información del sistema.

Cada endpoint perteneciente a este módulo sigue el mismo flujo general de procesamiento. Inicialmente se reciben las credenciales enviadas por el cliente, las cuales son sometidas a un proceso de validación para verificar que la información requerida se encuentre presente y cumpla con el formato esperado. Posteriormente, el sistema consulta la información correspondiente al usuario dentro de la base de datos y verifica la autenticidad de las credenciales proporcionadas.

Una vez confirmada la identidad del usuario, el sistema genera un token de autenticación que contiene la información necesaria para identificar al usuario durante las solicitudes posteriores. Finalmente, el endpoint devuelve una respuesta indicando el resultado del proceso de autenticación junto con la información necesaria para establecer la sesión correspondiente.

Las siguientes subsecciones describen detalladamente cada uno de los endpoints implementados dentro del módulo de autenticación, así como el flujo de procesamiento utilizado durante cada operación.

--------------------------------------------------------------------------------

4.3.1.1 Inicio de sesión de administradores y clientes

Endpoint: POST /api/auth/login

El endpoint de inicio de sesión permite autenticar tanto a los usuarios administradores del sistema como a los clientes registrados. Su principal función consiste en validar las credenciales proporcionadas por el usuario y, en caso de ser correctas, generar una sesión autenticada que permita acceder a los recursos protegidos de la aplicación.

Cuando el cliente envía una solicitud de autenticación, el endpoint recibe las credenciales mediante una petición HTTP de tipo POST. Como primer paso, la información es validada utilizando el esquema correspondiente para verificar que los campos requeridos se encuentren presentes y cumplan con el formato establecido.

Características:
- No requiere autenticación previa
- Rate limiting: 5 solicitudes por minuto por IP
- Esquema de validación: loginSchema (Zod)

Flujo de procesamiento:
1. Rate limiting por IP
2. Parseo del cuerpo JSON
3. Validación con loginSchema
4. Búsqueda del usuario por correo en tabla usuarios
5. Si no se encuentra, búsqueda en tabla clientes
6. Verificación de cuenta activa
7. Comparación de contraseña con bcrypt
8. Generación de token JWT
9. Establecimiento de cookie HttpOnly
10. Respuesta con datos del usuario

4.3.1.1.1 Implementación del endpoint de inicio de sesión

[Código del Endpoint: src/pages/api/auth/login.ts (líneas 1-87)]

4.3.1.1.2 Servicio de autenticación de administradores y clientes

[Código del Servicio: src/services/authServices.ts (líneas 1-139)]
[Funciones principales: login() línea 76, validateUserSession() línea 14, validateClientSession() línea 46]

4.3.1.1.3 Consulta del usuario en la base de datos

[Código del Repositorio User: src/repositories/userRepository.ts (líneas 1-56)]
[Código del Repositorio Client: src/repositories/clientRespository.ts (líneas 1-59)]

4.3.1.1.4 Llamada a la API y respuesta

Solicitud:

POST /api/auth/login
Content-Type: application/json

{
  "correo": "admin@example.com",
  "password": "miContraseña123"
}

Respuesta exitosa (Administrador):

{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "nombre": "Admin Principal",
      "correo": "admin@example.com",
      "rol": "Administrador"
    }
  }
}

Respuesta exitosa (Cliente):

{
  "success": true,
  "data": {
    "user": {
      "id": 5,
      "nombre": "Juan",
      "correo": "cliente@example.com"
    }
  }
}

Respuesta con credenciales inválidas (HTTP 401):

{
  "success": false,
  "error": "INVALID_CREDENTIALS"
}

Respuesta con cuenta desactivada (HTTP 401):

{
  "success": false,
  "error": "ACCOUNT_DISABLED"
}

Respuesta con validación fallida (HTTP 400):

{
  "success": false,
  "error": "VALIDATION_ERROR",
  "details": [
    {
      "path": ["correo"],
      "message": "Correo inválido"
    }
  ]
}

Respuesta con rate limit excedido (HTTP 429):

{
  "success": false,
  "error": "TOO_MANY_REQUESTS",
  "message": "Demasiados intentos. Intenta de nuevo en un minuto."
}

Cookie establecida:

Set-Cookie: token=<JWT>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400

Con la implementación de este endpoint se logró establecer un mecanismo de autenticación seguro para el acceso al panel administrativo y la plataforma de clientes, garantizando que únicamente los usuarios con credenciales válidas puedan utilizar las funcionalidades protegidas del sistema. Asimismo, la utilización de una arquitectura basada en servicios y repositorios permitió mantener una adecuada separación de responsabilidades y facilitar el mantenimiento del código conforme evolucionó el proyecto.

--------------------------------------------------------------------------------

4.3.1.2 Registro de clientes

Endpoint: POST /api/auth/register

El endpoint de registro permite la creación de nuevas cuentas de cliente en el sistema. Valida que la información cumpla con los requisitos establecidos, verifica que no exista una cuenta previa con el mismo correo electrónico, crea el registro en la base de datos y genera una sesión autenticada para el nuevo usuario.

Características:
- No requiere autenticación previa
- Rate limiting: 3 solicitudes por cada 10 minutos por IP
- Esquema de validación: registerSchema (Zod)

4.3.1.2.1 Implementación del endpoint de registro

[Código del Endpoint: src/pages/api/auth/register.ts (líneas 1-78)]

4.3.1.2.2 Servicio de creación de cliente

[Código del Servicio: src/services/clientsServices.ts (líneas 1-46)]
[Función principal: createClient() línea 28]

4.3.1.2.3 Repositorio de inserción de cliente

[Código del Repositorio: src/repositories/clientRespository.ts (líneas 45-59)]

4.3.1.2.4 Llamada a la API y respuesta

Solicitud:

POST /api/auth/register
Content-Type: application/json

{
  "nombre": "Juan",
  "apellidoPaterno": "Pérez",
  "apellidoMaterno": "López",
  "telefono": "5512345678",
  "correo": "juan@example.com",
  "password": "MiPassword123",
  "confirmPassword": "MiPassword123"
}

Respuesta exitosa (HTTP 201):

{
  "success": true,
  "data": {
    "user": {
      "id": 10,
      "nombre": "Juan",
      "correo": "juan@example.com"
    }
  }
}

Respuesta con correo duplicado (HTTP 409):

{
  "success": false,
  "error": "DUPLICATE_EMAIL"
}

--------------------------------------------------------------------------------

4.3.1.3 Cierre de sesión

Endpoint: POST /api/auth/logout

El endpoint de cierre de sesión permite finalizar la sesión activa del usuario. Su funcionamiento consiste en eliminar la cookie HttpOnly que contiene el token JWT, invalidando de esta forma la sesión del lado del cliente.

4.3.1.3.1 Implementación del endpoint de cierre de sesión

[Código del Endpoint: src/pages/api/auth/logout.ts (líneas 1-15)]

Solicitud:

POST /api/auth/logout

Respuesta:

{
  "success": true,
  "data": null
}

--------------------------------------------------------------------------------

4.3.1.4 Verificación de sesión

Endpoint: GET /api/auth/session

El endpoint de verificación de sesión permite consultar el estado actual de la autenticación del usuario. No rechaza la solicitud si no hay token, sino que devuelve un estado indicando que el usuario no está autenticado.

4.3.1.4.1 Implementación del endpoint de verificación de sesión

[Código del Endpoint: src/pages/api/auth/session.ts (líneas 1-37)]

4.3.1.4.2 Middleware de autenticación JWT

[Código del Middleware: src/middlewares/authMiddleware.ts (líneas 1-31)]

4.3.1.4.3 Servicio de obtención de cuenta actual

[Código del Servicio: src/services/authServices.ts (líneas 92-139)]

Solicitud:

GET /api/auth/session
Cookie: token=<JWT>

Respuesta con sesión activa:

{
  "success": true,
  "data": {
    "authenticated": true,
    "accountType": "user",
    "id": 1,
    "rol": "Administrador",
    "user": {
      "id": 1,
      "nombre": "Admin Principal",
      "correo": "admin@example.com",
      "rol": "Administrador",
      "estaActivo": true
    }
  }
}

Respuesta sin sesión activa:

{
  "success": true,
  "data": {
    "authenticated": false
  }
}

--------------------------------------------------------------------------------

4.3.1.5 Perfil del usuario autenticado

Endpoint: GET /api/auth/me

Obtiene la información detallada del usuario actualmente autenticado. Requiere autenticación válida.

4.3.1.5.1 Implementación del endpoint de perfil

[Código del Endpoint: src/pages/api/auth/me.ts (líneas 1-19)]

Solicitud:

GET /api/auth/me
Cookie: token=<JWT>
Authorization: Bearer <JWT>

Respuesta exitosa (Administrador):

{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Admin Principal",
    "correo": "admin@example.com",
    "rol": "Administrador",
    "estaActivo": true
  }
}

Respuesta exitosa (Cliente):

{
  "success": true,
  "data": {
    "id": 5,
    "nombre": "Juan",
    "apellidoPaterno": "Pérez",
    "apellidoMaterno": "López",
    "telefono": "5512345678",
    "correo": "juan@example.com",
    "estaActivo": true,
    "direcciones": [
      {
        "idDireccion": 1,
        "aliasDireccion": "Casa",
        "calle": "Av. Principal",
        "numeroExterior": "123",
        "colonia": "Centro",
        "codigoPostal": "06600",
        "esPrincipal": true
      }
    ]
  }
}

Respuesta con token inválido (HTTP 401):

{
  "valid": false,
  "error": "INVALID_TOKEN"
}

================================================================================

4.3.2 Módulo de Clientes

El módulo de clientes agrupa los endpoints encargados de la administración de los clientes registrados en el sistema. A través de este módulo se implementan operaciones como la consulta del listado de clientes, la actualización del estado de activación y la gestión de las direcciones asociadas a cada cliente.

4.3.2.1 Gestión de clientes

Endpoints: GET /api/clients | POST /api/clients

GET: Lista todos los clientes registrados. Requiere rol Administrador.
POST: Crea un nuevo cliente.

[Código del Endpoint: src/pages/api/clients/index.ts (líneas 1-58)]

Solicitud GET:

GET /api/clients
Cookie: token=<JWT_ADMIN>

Respuesta GET:

{
  "success": true,
  "data": [
    {
      "idCliente": 1,
      "nombre": "Juan",
      "apellidoPaterno": "Pérez",
      "apellidoMaterno": "López",
      "telefono": "5512345678",
      "correo": "juan@example.com",
      "estaActivo": true
    }
  ]
}

Solicitud POST:

POST /api/clients
Content-Type: application/json

{
  "nombre": "María",
  "apellidoPaterno": "García",
  "telefono": "5598765432",
  "correo": "maria@example.com",
  "password": "Password123"
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idCliente": 11,
    "nombre": "María",
    "apellidoPaterno": "García",
    "telefono": "5598765432",
    "correo": "maria@example.com",
    "estaActivo": true
  }
}

4.3.2.2 Estado del cliente

Endpoint: PATCH /api/clients/[id]/status

Permite activar o desactivar la cuenta de un cliente. Requiere rol Administrador.

[Código del Endpoint: src/pages/api/clients/[id]/status.ts (líneas 1-65)]

Solicitud:

PATCH /api/clients/5/status
Content-Type: application/json

{
  "estaActivo": false
}

Respuesta:

{
  "success": true,
  "data": {
    "idCliente": 5,
    "nombre": "Juan",
    "estaActivo": false
  }
}

4.3.2.3 Direcciones del cliente

Endpoints:
- GET /api/clients/[id]/address
- POST /api/clients/[id]/address
- PATCH /api/clients/[id]/address

Permite consultar, crear y cambiar la dirección principal de un cliente.

[Código del Endpoint: src/pages/api/clients/[id]/address.ts (líneas 1-135)]

Solicitud GET:

GET /api/clients/5/address
Cookie: token=<JWT_CLIENTE_O_ADMIN>

Respuesta GET:

{
  "success": true,
  "data": [
    {
      "idDireccion": 1,
      "aliasDireccion": "Casa",
      "calle": "Av. Principal",
      "numeroExterior": "123",
      "numeroInterior": null,
      "colonia": "Centro",
      "codigoPostal": "06600",
      "esPrincipal": true
    }
  ]
}

Solicitud POST:

POST /api/clients/5/address
Content-Type: application/json

{
  "aliasDireccion": "Oficina",
  "calle": "Av. Reforma",
  "numeroExterior": "456",
  "numeroInterior": "Piso 3",
  "colonia": "Juárez",
  "codigoPostal": "06600"
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idDireccion": 2,
    "aliasDireccion": "Oficina",
    "calle": "Av. Reforma",
    "numeroExterior": "456",
    "colonia": "Juárez",
    "codigoPostal": "06600",
    "esPrincipal": false
  }
}

4.3.2.4 Dirección principal

Endpoint: PATCH /api/clients/[id]/address/main

[Código del Endpoint: src/pages/api/clients/[id]/address/main.ts (líneas 1-61)]

Solicitud:

PATCH /api/clients/5/address/main
Content-Type: application/json

{
  "addressId": 2
}

Respuesta:

{
  "success": true,
  "data": null
}

4.3.2.5 Eliminar dirección

Endpoint: DELETE /api/clients/[id]/address/[addressId]

[Código del Endpoint: src/pages/api/clients/[id]/address/[addressId].ts (líneas 1-52)]

Solicitud:

DELETE /api/clients/5/address/3
Cookie: token=<JWT_CLIENTE_O_ADMIN>

Respuesta:

{
  "success": true,
  "data": null
}

================================================================================

4.3.3 Módulo de Usuarios (Administradores del sistema)

El módulo de usuarios administra las cuentas del personal del sistema, incluyendo administradores, repartidores y meseros.

4.3.3.1 Gestión de usuarios

Endpoints: GET /api/users | POST /api/users

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/users/index.ts (líneas 1-67)]

Solicitud POST:

POST /api/users
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Repartidor 1",
  "correo": "repartidor@example.com",
  "password": "Password123",
  "rol": "Repartidor"
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idUsuario": 3,
    "nombre": "Repartidor 1",
    "correo": "repartidor@example.com",
    "rol": "Repartidor",
    "estaActivo": true
  }
}

4.3.3.2 Usuario por ID

Endpoints: GET /api/users/[id] | PATCH /api/users/[id]

[Código del Endpoint: src/pages/api/users/[id].ts (líneas 1-90)]

Solicitud PATCH:

PATCH /api/users/1
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Admin Actualizado",
  "rol": "Administrador"
}

Respuesta:

{
  "success": true,
  "data": {
    "idUsuario": 1,
    "nombre": "Admin Actualizado",
    "correo": "admin@example.com",
    "rol": "Administrador",
    "estaActivo": true
  }
}

4.3.3.3 Cambio de contraseña

Endpoint: PATCH /api/users/[id]/password

El usuario puede cambiar su propia contraseña y los administradores pueden cambiar la de cualquier usuario.

[Código del Endpoint: src/pages/api/users/[id]/password.ts (líneas 1-55)]
[Código del Servicio: src/services/usersServices.ts (líneas 50-70)]

Solicitud:

PATCH /api/users/3/password
Content-Type: application/json
Cookie: token=<JWT_ADMIN_O_PROPIO>

{
  "passwordActual": "MiPasswordActual123",
  "passwordNueva": "MiNuevaPassword456",
  "confirmPassword": "MiNuevaPassword456"
}

Respuesta:

{
  "success": true,
  "data": {
    "message": "PASSWORD_UPDATED"
  }
}

================================================================================

4.3.4 Módulo de Menú (Público)

Endpoints públicos que no requieren autenticación, diseñados para la interfaz pública del restaurante.

4.3.4.1 Menú general

Endpoint: GET /api/menu

Devuelve los productos agrupados por categoría, filtrados opcionalmente por sucursal mediante el parámetro sucursalId.

[Código del Endpoint: src/pages/api/menu.ts (líneas 1-32)]
[Código del Servicio: src/services/productServices.ts (líneas 30-48)]

Solicitud:

GET /api/menu?sucursalId=1

Respuesta:

{
  "success": true,
  "data": [
    {
      "name": "Tacos",
      "items": [
        {
          "id": 1,
          "name": "Taco al Pastor",
          "description": "Taco de pastor con piña",
          "price": "25.00",
          "image": "https://res.cloudinary.com/...",
          "multimedia": [
            {
              "urlRecurso": "https://res.cloudinary.com/...",
              "altText": "Taco al Pastor"
            }
          ]
        }
      ]
    }
  ]
}

4.3.4.2 Combos del menú

Endpoint: GET /api/menu/combos

[Código del Endpoint: src/pages/api/menu/combos.ts (líneas 1-23)]
[Código del Servicio: src/services/comboServices.ts (líneas 25-42)]

Solicitud:

GET /api/menu/combos?sucursalId=1

Respuesta:

{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Combo Familiar",
      "description": "10 tacos + 4 bebidas",
      "price": "250.00",
      "image": "https://res.cloudinary.com/...",
      "detalles": [
        {
          "nombreProducto": "Taco al Pastor",
          "cantidad": 5,
          "idProducto": 1,
          "toppingGroups": []
        }
      ]
    }
  ]
}

4.3.4.3 Detalle de producto del menú

Endpoint: GET /api/menu/products/[id]

Devuelve el detalle de un producto específico, incluyendo sus grupos de toppings disponibles.

[Código del Endpoint: src/pages/api/menu/products/[id].ts (líneas 1-32)]
[Código del Servicio: src/services/productServices.ts (línea 62), src/services/toppingServices.ts (línea 173)]

Solicitud:

GET /api/menu/products/1

Respuesta:

{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Taco al Pastor",
    "descripcion": "Taco de pastor con piña",
    "precio": "25.00",
    "gramaje": "150g",
    "categoria": "Tacos",
    "multimedia": [],
    "toppingGroups": [
      {
        "id": 1,
        "nombre": "Salsas",
        "maxSeleccionados": 3,
        "toppings": [
          {
            "id": 1,
            "nombre": "Salsa Roja",
            "precioExtra": "0.00"
          }
        ]
      }
    ]
  }
}

================================================================================

4.3.5 Módulo de Productos (Administración)

El módulo de productos permite a los administradores gestionar el catálogo completo de productos ofrecidos por el restaurante.

4.3.5.1 Gestión de productos

Endpoints: GET /api/products | POST /api/products

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/products/index.ts (líneas 1-62)]
[Código del Servicio: src/services/productServices.ts (líneas 70-119)]
[Código del Repositorio: src/repositories/productRepository.ts]

Solicitud POST:

POST /api/products
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "idCategoria": 1,
  "nombre": "Taco de Suadero",
  "descripcion": "Taco de suadero estilo CDMX",
  "gramaje": "150g",
  "precio": 28.00,
  "vigenciaHasta": null,
  "multimedia": [
    {
      "urlRecurso": "https://res.cloudinary.com/...",
      "nombre": "taco_suadero.jpg",
      "tipoArchivo": "image/jpeg",
      "altText": "Taco de Suadero",
      "esPrincipal": true
    }
  ]
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "id": 5,
    "nombre": "Taco de Suadero",
    "precio": "28.00",
    "categoria": "Tacos",
    "multimedia": []
  }
}

4.3.5.2 Producto por ID

Endpoints: GET /api/products/[id] | PATCH /api/products/[id] | DELETE /api/products/[id]

[Código del Endpoint: src/pages/api/products/[id].ts (líneas 1-130)]

Solicitud PATCH:

PATCH /api/products/5
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "precio": 30.00,
  "descripcion": "Taco de suadero actualizado"
}

Respuesta:

{
  "success": true,
  "data": {
    "id": 5,
    "nombre": "Taco de Suadero",
    "precio": "30.00",
    "categoria": "Tacos"
  }
}

4.3.5.3 Grupos de toppings del producto

Endpoints: GET /api/products/[id]/topping-groups | PUT /api/products/[id]/topping-groups

Permite consultar y sincronizar los grupos de toppings asociados a un producto.

[Código del Endpoint: src/pages/api/products/[id]/topping-groups.ts (líneas 1-35)]
[Código del Servicio: src/services/toppingServices.ts (líneas 216-231)]

Solicitud PUT:

PUT /api/products/1/topping-groups
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "grupoIds": [1, 2, 3]
}

Respuesta:

{
  "success": true,
  "data": null
}

================================================================================

4.3.6 Módulo de Categorías

4.3.6.1 Gestión de categorías

Endpoints: GET /api/categories | POST /api/categories

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/categories/index.ts (líneas 1-86)]

Solicitud POST:

POST /api/categories
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Tortas",
  "descripcion": "Tortas de diversos estilos"
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idCategoria": 4,
    "nombre": "Tortas",
    "descripcion": "Tortas de diversos estilos"
  }
}

================================================================================

4.3.7 Módulo de Combos

4.3.7.1 Gestión de combos

Endpoints: GET /api/combos | POST /api/combos

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/combos/index.ts (líneas 1-62)]
[Código del Servicio: src/services/comboServices.ts (líneas 63-113)]

Solicitud POST:

POST /api/combos
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Combo Taco Supreme",
  "descripcion": "5 tacos surtidos + bebida",
  "precio": 199.00,
  "detalles": [
    { "idProducto": 1, "cantidad": 2 },
    { "idProducto": 2, "cantidad": 3 }
  ]
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "id": 2,
    "nombre": "Combo Taco Supreme",
    "precio": "199.00",
    "detalles": []
  }
}

4.3.7.2 Combo por ID

Endpoints: GET /api/combos/[id] | PATCH /api/combos/[id] | DELETE /api/combos/[id]

[Código del Endpoint: src/pages/api/combos/[id].ts (líneas 1-130)]

================================================================================

4.3.8 Módulo de Toppings y Grupos de Toppings

4.3.8.1 Grupos de toppings

Endpoints: GET /api/topping-groups | POST /api/topping-groups

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/topping-groups/index.ts (líneas 1-31)]
[Código del Servicio: src/services/toppingServices.ts (líneas 48-63)]

Solicitud POST:

POST /api/topping-groups
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Quesos",
  "descripcion": "Quesos para tus tacos",
  "maxSeleccionados": 2
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Quesos",
    "maxSeleccionados": 2,
    "toppings": []
  }
}

4.3.8.2 Grupo de toppings por ID

Endpoints: GET /api/topping-groups/[id] | PATCH /api/topping-groups/[id] | DELETE /api/topping-groups/[id]

[Código del Endpoint: src/pages/api/topping-groups/[id].ts (líneas 1-55)]

4.3.8.3 Toppings

Endpoints: GET /api/toppings?idGrupo=X | POST /api/toppings

Requiere rol Administrador.

[Código del Endpoint: src/pages/api/toppings/index.ts (líneas 1-36)]
[Código del Servicio: src/services/toppingServices.ts (líneas 115-138)]

Solicitud POST:

POST /api/toppings
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "idGrupo": 1,
  "nombre": "Queso Oaxaca",
  "precioExtra": 10.00
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "id": 1,
    "idGrupo": 1,
    "nombre": "Queso Oaxaca",
    "precioExtra": "10.00"
  }
}

4.3.8.4 Topping por ID

Endpoints: PATCH /api/toppings/[id] | DELETE /api/toppings/[id]

[Código del Endpoint: src/pages/api/toppings/[id].ts (líneas 1-41)]

================================================================================

4.3.9 Módulo de Promociones

4.3.9.1 Gestión de promociones

Endpoints: GET /api/promociones | POST /api/promociones

GET no requiere autenticación (público) y acepta filtro por sucursalId.
POST requiere rol Administrador.

[Código del Endpoint: src/pages/api/promociones/index.ts (líneas 1-64)]
[Código del Servicio: src/services/promocionServices.ts (líneas 90-145)]

Solicitud POST:

POST /api/promociones
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Descuento de Verano",
  "descripcion": "15% de descuento en todos los combos",
  "tipoDescuento": "Porcentaje",
  "valorDescuento": 15,
  "vigenciaInicio": "2026-06-01T00:00:00Z",
  "vigenciaFin": "2026-08-31T23:59:59Z",
  "detalles": [
    { "idProducto": 1, "cantidad": 1 }
  ]
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Descuento de Verano",
    "tipoDescuento": "Porcentaje",
    "valorDescuento": "15",
    "multimedia": [],
    "detalles": []
  }
}

4.3.9.2 Promoción por ID

Endpoints: GET /api/promociones/[id] | PATCH /api/promociones/[id] | DELETE /api/promociones/[id]

GET no requiere autenticación. PATCH y DELETE requieren rol Administrador.

[Código del Endpoint: src/pages/api/promociones/[id].ts (líneas 1-117)]
[Código del Servicio: src/services/promocionServices.ts (líneas 147-210)]

================================================================================

4.3.10 Módulo de Sucursales

4.3.10.1 Gestión de sucursales

Endpoints: GET /api/sucursales | POST /api/sucursales

GET acepta el parámetro opcional tipo=public para devolver el listado público de sucursales activas sin requerir autenticación.
POST requiere rol Administrador.

[Código del Endpoint: src/pages/api/sucursales/index.ts (líneas 1-81)]
[Código del Servicio: src/services/sucursalServices.ts (líneas 58-111)]

Solicitud GET pública:

GET /api/sucursales?tipo=public

Respuesta pública:

{
  "success": true,
  "data": [
    { "id": 1, "nombre": "Sucursal Centro" }
  ]
}

Solicitud POST:

POST /api/sucursales
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "idEmpresa": 1,
  "nombre": "Sucursal Norte",
  "whatsapp": "5512345678",
  "calle": "Av. Norte 123",
  "colonia": "Industrial",
  "codigoPostal": "07700"
}

4.3.10.2 Sucursal por ID

Endpoints: GET /api/sucursales/[id] | PATCH /api/sucursales/[id] | DELETE /api/sucursales/[id]

Requieren rol Administrador.

[Código del Endpoint: src/pages/api/sucursales/[id].ts (líneas 1-125)]

================================================================================

4.3.11 Módulo de Empresas

4.3.11.1 Gestión de empresas

Endpoints: GET /api/empresas | POST /api/empresas

Requieren rol Administrador.

[Código del Endpoint: src/pages/api/empresas/index.ts (líneas 1-62)]
[Código del Servicio: src/services/empresaServices.ts (líneas 47-64)]

Solicitud POST:

POST /api/empresas
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombreComercial": "Las Delicias de la Birria",
  "razonSocial": "Delicias de la Birria S.A. de C.V.",
  "rfc": "DBR123456XYZ",
  "whatsapp": "5512345678"
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idEmpresa": 1,
    "nombreComercial": "Las Delicias de la Birria",
    "sucursales": []
  }
}

4.3.11.2 Empresa por ID

Endpoints: GET /api/empresas/[id] | PATCH /api/empresas/[id] | DELETE /api/empresas/[id]

[Código del Endpoint: src/pages/api/empresas/[id].ts (líneas 1-125)]

================================================================================

4.3.12 Módulo de Pedidos

El módulo de pedidos es uno de los componentes centrales del sistema, ya que gestiona todo el ciclo de vida de las órdenes realizadas por los clientes, desde su creación hasta su entrega.

4.3.12.1 Gestión de pedidos

Endpoints: GET /api/orders | POST /api/orders

GET: Si el usuario autenticado es cliente, devuelve solo sus pedidos. Si es administrador, repartidor o mesero, devuelve todos los pedidos.

POST: Rate limiting de 10 solicitudes por minuto por IP. Soporta el header Idempotency-Key para evitar duplicados. Requiere autenticación.

[Código del Endpoint: src/pages/api/orders/index.ts (líneas 1-110)]
[Código del Servicio: src/services/orderServices.ts (líneas 86-226)]

Solicitud POST:

POST /api/orders
Content-Type: application/json
Cookie: token=<JWT_CLIENTE>
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000

{
  "idSucursal": 1,
  "idDireccion": 1,
  "tipoEntrega": "Domicilio",
  "numeroComensales": 2,
  "detalles": [
    {
      "idProducto": 1,
      "cantidad": 3,
      "precioUnitario": 25.00,
      "toppings": [
        { "idTopping": 1, "cantidad": 1, "precioUnitario": 5.00 }
      ]
    }
  ]
}

Respuesta POST (HTTP 201):

{
  "success": true,
  "data": {
    "idOrden": 10,
    "subtotal": "75.00",
    "descuento": "0.00",
    "total": "75.00",
    "estadoOrden": "Pendiente",
    "tipoEntrega": "Domicilio",
    "detalles": [],
    "direccion": null
  }
}

4.3.12.2 Pedido de invitado

Endpoint: POST /api/orders/guest

Crea pedidos sin necesidad de autenticación, generando automáticamente un cliente temporal.

[Código del Endpoint: src/pages/api/orders/guest.ts (líneas 1-146)]

Solicitud:

POST /api/orders/guest
Content-Type: application/json
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440001

{
  "nombre": "Carlos",
  "telefono": "5512345678",
  "tipoEntrega": "Domicilio",
  "direccion": {
    "calle": "Av. Siempre Viva",
    "numeroExterior": "742",
    "colonia": "Springfield",
    "codigoPostal": "07700"
  },
  "items": [
    {
      "id": 1,
      "quantity": 2,
      "price": 25.00,
      "selectedToppings": []
    }
  ]
}

Respuesta (HTTP 201):

{
  "success": true,
  "data": {
    "order": {
      "idOrden": 11,
      "total": "50.00",
      "estadoOrden": "Pendiente"
    }
  }
}

4.3.12.3 Pedido por ID

Endpoints: GET /api/orders/[id] | PATCH /api/orders/[id] | DELETE /api/orders/[id]

GET y PATCH: Accesibles para Administradores y Repartidores.
DELETE: Solo para Administradores.

[Código del Endpoint: src/pages/api/orders/[id]/index.ts (líneas 1-125)]

4.3.12.4 Estado del pedido

Endpoint: PATCH /api/orders/[id]/status

Accesible para Administradores, Repartidores y Meseros.

[Código del Endpoint: src/pages/api/orders/[id]/status.ts (líneas 1-49)]

Solicitud:

PATCH /api/orders/10/status
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "estadoOrden": "En preparación"
}

Respuesta:

{
  "success": true,
  "data": {
    "idOrden": 10,
    "estadoOrden": "En preparación",
    "total": "75.00"
  }
}

================================================================================

4.3.13 Módulo de Administración

4.3.13.1 Disponibilidad por sucursal

Endpoints: GET /api/admin/disponibilidad | PUT /api/admin/disponibilidad

Permite consultar y actualizar la disponibilidad de productos, combos, promociones y toppings en las diferentes sucursales. Requiere rol Administrador.

[Código del Endpoint: src/pages/api/admin/disponibilidad.ts (líneas 1-86)]

Solicitud GET:

GET /api/admin/disponibilidad?tipo=producto&id=1
Cookie: token=<JWT_ADMIN>

Respuesta GET:

{
  "success": true,
  "data": {
    "idSucursales": [1, 2, 3]
  }
}

Solicitud PUT:

PUT /api/admin/disponibilidad
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "tipo": "producto",
  "id": 1,
  "idSucursales": [1, 2]
}

Respuesta PUT:

{
  "success": true,
  "data": {
    "message": "DISPONIBILIDAD_UPDATED"
  }
}

================================================================================

4.3.14 Módulo de Estadísticas

4.3.14.1 Dashboard de estadísticas

Endpoint: GET /api/stats

Devuelve las estadísticas del dashboard administrativo: ventas mensuales, ventas por categoría, pedidos por estado, clientes por mes, productos más vendidos y resumen general. Requiere rol Administrador.

[Código del Endpoint: src/pages/api/stats/index.ts (líneas 1-53)]
[Código del Servicio: src/services/statsServices.ts (líneas 1-150)]

Solicitud:

GET /api/stats
Cookie: token=<JWT_ADMIN>

Respuesta:

{
  "success": true,
  "data": {
    "monthlySales": [
      { "month": "ene", "total": 15000 },
      { "month": "feb", "total": 22000 }
    ],
    "salesByCategory": [
      { "category": "Tacos", "total": 45000 }
    ],
    "ordersByStatus": [
      { "status": "Pendiente", "count": 15 },
      { "status": "Entregada", "count": 120 }
    ],
    "clientsPerMonth": [
      { "month": "ene", "count": 30 }
    ],
    "topProducts": [
      { "name": "Taco al Pastor", "quantity": 150, "total": 3750 }
    ],
    "summary": {
      "totalSales": 120000,
      "totalOrders": 450,
      "totalClients": 200,
      "totalProducts": 25
    }
  }
}

================================================================================

4.3.15 Módulo de Carga Multimedia

4.3.15.1 Carga de imágenes

Endpoint: POST /api/upload

Permite a los administradores cargar imágenes a Cloudinary para su uso en productos, combos, promociones y sucursales. Acepta archivos JPEG, PNG, WebP y AVIF hasta 5MB.

[Código del Endpoint: src/pages/api/upload.ts (líneas 1-66)]

Solicitud:

POST /api/upload
Content-Type: multipart/form-data
Cookie: token=<JWT_ADMIN>

--boundary--
Content-Disposition: form-data; name="image"; filename="taco.jpg"
Content-Type: image/jpeg

<datos binarios>
--boundary--

Respuesta:

{
  "success": true,
  "data": {
    "url": "https://res.cloudinary.com/..."
  }
}

================================================================================

4.3.16 Roles y permisos

La siguiente tabla resume los roles del sistema y los endpoints a los que cada uno tiene acceso:

Endpoint                                Método          Sin auth    Cliente   Admin   Repartidor   Mesero
/api/auth/login                         POST              X
/api/auth/register                      POST              X
/api/auth/logout                        POST              X
/api/auth/session                       GET               X
/api/auth/me                            GET                          X         X        X            X
/api/menu                               GET               X
/api/menu/combos                        GET               X
/api/menu/products/[id]                 GET               X
/api/clients                            GET                                   X
/api/clients/[id]/status                PATCH                                  X
/api/clients/[id]/address               GET/POST/PATCH               X         X
/api/clients/[id]/address/main          PATCH                          X       X
/api/clients/[id]/address/[addressId]   DELETE                         X       X
/api/users                              GET/POST                                 X
/api/users/[id]                         GET/PATCH                                X
/api/users/[id]/password                PATCH                                   X
/api/categories                         GET/POST                                 X
/api/products                           GET/POST                                 X
/api/products/[id]                      GET/PATCH/DELETE                          X
/api/products/[id]/topping-groups       GET/PUT                                  X
/api/combos                             GET/POST                                 X
/api/combos/[id]                        GET/PATCH/DELETE                          X
/api/topping-groups                     GET/POST                                 X
/api/topping-groups/[id]                GET/PATCH/DELETE                          X
/api/toppings                           GET/POST                                 X
/api/toppings/[id]                      PATCH/DELETE                              X
/api/promociones                        GET               X
/api/promociones                        POST                                     X
/api/promociones/[id]                   GET               X
/api/promociones/[id]                   PATCH/DELETE                              X
/api/sucursales                         GET               X
/api/sucursales                         POST                                     X
/api/sucursales/[id]                    GET/PATCH/DELETE                           X
/api/empresas                           GET/POST                                 X
/api/empresas/[id]                      GET/PATCH/DELETE                           X
/api/orders                             GET                          X         X        X            X
/api/orders                             POST                         X         X        X            X
/api/orders/guest                       POST              X
/api/orders/[id]                        GET/PATCH                                X        X
/api/orders/[id]                        DELETE                                   X
/api/orders/[id]/status                 PATCH                                   X        X            X
/api/admin/disponibilidad               GET/PUT                                  X
/api/stats                              GET                                      X
/api/upload                             POST                                     X

================================================================================

Formato de respuesta estándar

Todas las respuestas de la API siguen una estructura uniforme:

Respuesta exitosa:
{ "success": true, "data": { ... } }

Respuesta con error:
{ "success": false, "error": "ERROR_CODE" }

Respuesta con error y detalles de validación:
{ "success": false, "error": "VALIDATION_ERROR", "details": [...] }

================================================================================

Autenticación (JWT)

La API utiliza JSON Web Token (JWT) para la autenticación. El token se transmite mediante:

1. Cookie HttpOnly (método principal):
   Set-Cookie: token=<JWT>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=<segundos>

2. Header Authorization (fallback):
   Authorization: Bearer <JWT>

El token incluye en su payload:
- id: ID del usuario o cliente
- accountType: "user" para administradores/repartidores/meseros, "client" para clientes
- rol: presente solo cuando accountType es "user"

[Código de JWT: src/lib/jwt.ts (líneas 1-29)]

================================================================================

Rate limiting

Login:               5 solicitudes por minuto por IP
Register:            3 solicitudes por cada 10 minutos por IP
Orders:              10 solicitudes por minuto por IP
Guest orders:        5 solicitudes por minuto por IP

[Código de Rate Limiter: src/services/rateLimiterService.ts (líneas 1-53)]

================================================================================

Idempotencia

Los endpoints de creación de pedidos (POST /api/orders y POST /api/orders/guest) soportan el header Idempotency-Key para evitar duplicados. La clave se almacena en memoria durante 60 segundos.

Header: Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000

[Código de Idempotencia: src/services/idempotencyService.ts (líneas 1-23)]
