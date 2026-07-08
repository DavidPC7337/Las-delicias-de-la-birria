# Documentación de la API — Las Delicias de la Birria

## 4.3.1 Módulo de Autenticación

El módulo de autenticación constituye uno de los componentes más importantes de la API, ya que es el encargado de verificar la identidad de los usuarios que interactúan con el sistema y controlar el acceso a los recursos protegidos. Mediante este conjunto de endpoints se implementan las operaciones relacionadas con el inicio y cierre de sesión, la verificación del estado de autenticación y la administración de los tokens utilizados durante la sesión del usuario.

El desarrollo de este módulo tuvo como objetivo garantizar que únicamente los usuarios con credenciales válidas puedan acceder a las funcionalidades correspondientes a su perfil. Para ello se implementó un flujo de autenticación basado en JSON Web Token (JWT), permitiendo mantener sesiones seguras y evitando el acceso no autorizado a la información del sistema.

Cada endpoint perteneciente a este módulo sigue el mismo flujo general de procesamiento. Inicialmente se reciben las credenciales enviadas por el cliente, las cuales son sometidas a un proceso de validación para verificar que la información requerida se encuentre presente y cumpla con el formato esperado. Posteriormente, el sistema consulta la información correspondiente al usuario dentro de la base de datos y verifica la autenticidad de las credenciales proporcionadas.

Una vez confirmada la identidad del usuario, el sistema genera un token de autenticación que contiene la información necesaria para identificar al usuario durante las solicitudes posteriores. Finalmente, el endpoint devuelve una respuesta indicando el resultado del proceso de autenticación junto con la información necesaria para establecer la sesión correspondiente.

Las siguientes subsecciones describen detalladamente cada uno de los endpoints implementados dentro del módulo de autenticación, así como el flujo de procesamiento utilizado durante cada operación.

---

### 4.3.1.1 Inicio de sesión de administradores y clientes

**Endpoint:** `POST /api/auth/login`

El endpoint de inicio de sesión permite autenticar tanto a los usuarios administradores del sistema como a los clientes registrados. Su principal función consiste en validar las credenciales proporcionadas por el usuario y, en caso de ser correctas, generar una sesión autenticada que permita acceder a los recursos protegidos de la aplicación.

Cuando el cliente envía una solicitud de autenticación, el endpoint recibe las credenciales mediante una petición HTTP de tipo POST. Como primer paso, la información es validada utilizando el esquema correspondiente para verificar que los campos requeridos se encuentren presentes y cumplan con el formato establecido.

#### 4.3.1.1.1 Endpoint — Implementación del inicio de sesión

**Endpoint: `POST /api/auth/login`**
- **Autenticación:** No requiere
- **Rate limiting:** 5 solicitudes por minuto por IP
- **Esquema de validación:** `loginSchema`

*Código del endpoint de inicio de sesión*

```typescript
// src/pages/api/auth/login.ts
import type { APIRoute } from "astro";
import { login } from "../../../services/authServices";
import { loginSchema } from "../../../schemas/authSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getTokenMaxAge } from "../../../lib/jwt";
import { checkRateLimit, getClientIp } from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`login:${clientIp}`, {
    maxRequests: 5,
    windowMs: 60_000,
  });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for login", { ip: clientIp });
    return new Response(
      JSON.stringify(
        errorResponse("TOO_MANY_REQUESTS", "Demasiados intentos. Intenta de nuevo en un minuto."),
      ),
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in login body", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const resultSchema = loginSchema.safeParse(body);

  if (!resultSchema.success) {
    logger.warn("Login validation failed", { issues: resultSchema.error.issues, ip: clientIp });
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues.map((i) => ({
          path: i.path,
          message: i.message,
        }))),
      ),
      { status: 400 },
    );
  }

  const { correo, password } = resultSchema.data;
  const result = await login(correo, password);

  if (!result.success) {
    logger.warn("Login failed", { error: result.error, ip: clientIp });
    return new Response(JSON.stringify(errorResponse(result.error!)));
  }

  logger.info("Login successful", { ip: clientIp });

  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    `token=${result.token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${getTokenMaxAge()}`,
  );

  return new Response(
    JSON.stringify(successResponse({ user: result.user })),
    { status: 200, headers },
  );
};
```

Como se observa en el código anterior, el endpoint recibe la información enviada por el cliente y realiza las validaciones iniciales antes de delegar el procesamiento hacia la capa de servicios. Esta estrategia mantiene la responsabilidad del endpoint limitada al manejo de la solicitud HTTP, mientras que la lógica del negocio permanece desacoplada en componentes especializados. Una vez validada la información, el endpoint invoca el servicio encargado de procesar la autenticación del usuario.

**Esquema de validación (Zod):**

```typescript
// src/schemas/authSchema.ts
export const loginSchema = z.object({
  correo: correoSchema,
  password: z.string().min(1, "La contraseña es requerida"),
});
```

#### 4.3.1.1.2 Servicio — Lógica de autenticación

*Código del servicio de autenticación*

```typescript
// src/services/authServices.ts
import { generateToken } from "../lib/jwt";
import { findClientByEmail } from "../repositories/clientRespository";
import { findUserByEmail } from "../repositories/userRepository";
import bcrypt from "bcrypt";

export const login = async (correo: string, password: string) => {
  const user = await findUserByEmail(correo);

  if (user) {
    return validateUserSession(user, password);
  }

  const client = await findClientByEmail(correo);

  if (client) {
    return validateClientSession(client, password);
  }

  return { success: false, error: "INVALID_CREDENTIALS" };
};

export const validateUserSession = async (user, password: string) => {
  if (user.estaActivo !== true) {
    return { success: false, error: "ACCOUNT_DISABLED" };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return { success: false, error: "INVALID_CREDENTIALS" };
  }

  const token = generateToken({
    id: user.idUsuario,
    accountType: "user",
    rol: user.rol,
  });

  return {
    success: true,
    token,
    user: {
      id: user.idUsuario,
      nombre: user.nombre,
      correo: user.correo,
      rol: user.rol,
    },
  };
};

export const validateClientSession = async (client, password: string) => {
  if (!client.estaActivo) {
    return { success: false, error: "ACCOUNT_DISABLED" };
  }

  const isValid = await bcrypt.compare(password, client.passwordHash);

  if (!isValid) {
    return { success: false, error: "INVALID_CREDENTIALS" };
  }

  const token = generateToken({
    id: client.idCliente,
    accountType: "client",
  });

  return {
    success: true,
    token,
    user: {
      id: client.idCliente,
      nombre: client.nombre,
      correo: client.correo,
    },
  };
};
```

Dentro del servicio se implementa la lógica principal del proceso de autenticación. En esta etapa se consulta la información del usuario registrada en la base de datos, se verifica la existencia de la cuenta y posteriormente se comparan las credenciales proporcionadas con la información almacenada utilizando mecanismos de cifrado para proteger las contraseñas.

Cuando las credenciales son válidas, el servicio genera un token JWT que contiene la información necesaria para identificar al usuario durante su sesión. Dicho token es firmado digitalmente para impedir modificaciones no autorizadas y posteriormente es devuelto al endpoint junto con los datos necesarios para la autenticación.

**Generación del token JWT:**

```typescript
// src/lib/jwt.ts
import jwt from "jsonwebtoken";

const JWT_SECRET = import.meta.env.JWT_SECRET;
const JWT_EXPIRES = import.meta.env.JWT_EXPIRES;

export const generateToken = (payload: { id: number; accountType: "user" | "client"; rol?: string }) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};

export const getTokenMaxAge = (): number => {
  const match = JWT_EXPIRES.match(/^(\d+)([dhms])$/);
  if (!match) return 86400;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { d: 86400, h: 3600, m: 60, s: 1 };
  return value * (multipliers[unit] || 86400);
};
```

#### 4.3.1.1.3 Repositorio — Consulta del usuario en la base de datos

*Código del repositorio de usuarios*

```typescript
// src/repositories/userRepository.ts
import { db } from "../db";
import { usuarios } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findUserByEmail = async (correo: string) => {
  const [user] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.correo, correo));
  return user;
};

export const findUserById = async (id: number) => {
  const [user] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.idUsuario, id));
  return user;
};
```

*Código del repositorio de clientes*

```typescript
// src/repositories/clientRespository.ts
import { db } from "../db";
import { clientes } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findClientByEmail = async (correo: string) => {
  const [client] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.correo, correo));
  return client;
};

export const findClientById = async (id: number) => {
  const [client] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.idCliente, id));
  return client;
};
```

Como puede observarse, el repositorio concentra exclusivamente las operaciones relacionadas con el acceso a la información almacenada, manteniendo separadas las consultas de la lógica implementada dentro del servicio. Esta organización facilita el mantenimiento del código y permite reutilizar las operaciones de acceso a datos en diferentes módulos de la aplicación.

#### 4.3.1.1.4 Llamada a la API y respuesta

**Solicitud:**

```http
POST /api/auth/login
Content-Type: application/json

{
  "correo": "admin@example.com",
  "password": "miContraseña123"
}
```

**Respuesta exitosa (Administrador):**

```json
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
```

**Respuesta exitosa (Cliente):**

```json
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
```

**Respuesta con error de validación:**

```json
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
```

**Respuesta con credenciales inválidas (HTTP 401):**

```json
{
  "success": false,
  "error": "INVALID_CREDENTIALS"
}
```

**Respuesta con cuenta desactivada (HTTP 401):**

```json
{
  "success": false,
  "error": "ACCOUNT_DISABLED"
}
```

**Respuesta con rate limit excedido (HTTP 429):**

```json
{
  "success": false,
  "error": "TOO_MANY_REQUESTS",
  "message": "Demasiados intentos. Intenta de nuevo en un minuto."
}
```

**Cookie establecida:**

```http
Set-Cookie: token=<JWT>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

Con la implementación de este endpoint se logró establecer un mecanismo de autenticación seguro para el acceso al panel administrativo y la plataforma de clientes, garantizando que únicamente los usuarios con credenciales válidas puedan utilizar las funcionalidades protegidas del sistema. Asimismo, la utilización de una arquitectura basada en servicios y repositorios permitió mantener una adecuada separación de responsabilidades y facilitar el mantenimiento del código conforme evolucionó el proyecto.

---

### 4.3.1.2 Registro de clientes

**Endpoint:** `POST /api/auth/register`

El endpoint de registro permite la creación de nuevas cuentas de cliente en el sistema. Su función principal consiste en recibir los datos del nuevo cliente, validar que la información cumpla con los requisitos establecidos, verificar que no exista una cuenta previa con el mismo correo electrónico y, finalmente, crear el registro en la base de datos generando una sesión autenticada para el nuevo usuario.

#### 4.3.1.2.1 Endpoint — Implementación del registro de clientes

**Endpoint: `POST /api/auth/register`**
- **Autenticación:** No requiere
- **Rate limiting:** 3 solicitudes por cada 10 minutos por IP
- **Esquema de validación:** `registerSchema`

*Código del endpoint de registro de clientes*

```typescript
// src/pages/api/auth/register.ts
import type { APIRoute } from "astro";
import { registerSchema } from "../../../schemas/authSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createClient } from "../../../services/clientsServices";
import { findClientByEmail } from "../../../repositories/clientRespository";
import { generateToken, getTokenMaxAge } from "../../../lib/jwt";
import { safeSerialize } from "../../../lib/serialize";
import { checkRateLimit, getClientIp } from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`register:${clientIp}`, { maxRequests: 3, windowMs: 600_000 });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for register", { ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("TOO_MANY_REQUESTS", "Demasiados registros. Intenta de nuevo en 10 minutos.")),
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in register body", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const resultSchema = registerSchema.safeParse(body);

  if (!resultSchema.success) {
    logger.warn("Register validation failed", { issues: resultSchema.error.issues, ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", resultSchema.error.issues.map(i => ({ path: i.path, message: i.message })))),
      { status: 400 },
    );
  }

  const { confirmPassword: _, ...data } = resultSchema.data;

  const existing = await findClientByEmail(data.correo);
  if (existing) {
    logger.warn("Register duplicate email", { correo: data.correo, ip: clientIp });
    return new Response(JSON.stringify(errorResponse("DUPLICATE_EMAIL")), { status: 409 });
  }

  const client = await createClient(data, 1);

  const token = generateToken({ id: client.idCliente, accountType: "client" });

  const headers = new Headers();
  headers.append("Set-Cookie", `token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${getTokenMaxAge()}`);

  logger.info("Register successful", { clientId: client.idCliente, ip: clientIp });

  return new Response(
    JSON.stringify(successResponse(safeSerialize({
      user: {
        id: client.idCliente,
        nombre: client.nombre,
        correo: client.correo,
      },
    }))),
    { status: 201, headers },
  );
};
```

**Esquema de validación (Zod):**

```typescript
// src/schemas/authSchema.ts
export const registerSchema = z.object({
  nombre: nombreSchema,
  apellidoPaterno: apellidoSchema,
  apellidoMaterno: apellidoSchema.optional(),
  telefono: telefonoSchema,
  correo: correoSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  estaActivo: estaActivoSchema,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});
```

#### 4.3.1.2.2 Servicio — Creación de cliente

*Código del servicio de creación de clientes*

```typescript
// src/services/clientsServices.ts
import bcrypt from "bcrypt";
import { insertClient } from "../repositories/clientRespository";

export const createClient = async (data: CreateClient, userId: number) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  const clientData = {
    nombre: data.nombre,
    apellidoPaterno: data.apellidoPaterno,
    apellidoMaterno: data.apellidoMaterno,
    telefono: data.telefono,
    correo: data.correo,
    passwordHash,
    estaActivo: data.estaActivo ?? true,
    createUserId: userId,
    updateUserId: userId,
  };

  const client = await insertClient(clientData);
  return client;
};
```

#### 4.3.1.2.3 Repositorio — Inserción del cliente

*Código del repositorio de inserción de clientes*

```typescript
// src/repositories/clientRespository.ts
export const insertClient = async (data: {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  telefono: string;
  correo: string;
  passwordHash: string;
  estaActivo: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [client] = await db.insert(clientes).values(data).returning();
  return client;
};
```

#### 4.3.1.2.4 Llamada a la API y respuesta

**Solicitud:**

```http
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
```

**Respuesta exitosa (HTTP 201):**

```json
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
```

**Respuesta con correo duplicado (HTTP 409):**

```json
{
  "success": false,
  "error": "DUPLICATE_EMAIL"
}
```

---

### 4.3.1.3 Cierre de sesión

**Endpoint:** `POST /api/auth/logout`

El endpoint de cierre de sesión permite finalizar la sesión activa del usuario. Su funcionamiento consiste en eliminar la cookie HttpOnly que contiene el token JWT, invalidando de esta forma la sesión del lado del cliente.

#### 4.3.1.3.1 Endpoint — Implementación del cierre de sesión

**Endpoint: `POST /api/auth/logout`**
- **Autenticación:** No requiere

*Código del endpoint de cierre de sesión*

```typescript
// src/pages/api/auth/logout.ts
import type { APIRoute } from "astro";
import { successResponse } from "../../../lib/safeResponse";

export const POST: APIRoute = async () => {
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    "token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0",
  );

  return new Response(JSON.stringify(successResponse(null)), {
    status: 200,
    headers,
  });
};
```

#### 4.3.1.3.2 Llamada a la API y respuesta

**Solicitud:**

```http
POST /api/auth/logout
```

**Respuesta exitosa (HTTP 200):**

```json
{
  "success": true,
  "data": null
}
```

---

### 4.3.1.4 Verificación de sesión

**Endpoint:** `GET /api/auth/session`

El endpoint de verificación de sesión permite consultar el estado actual de la autenticación del usuario. A diferencia de otros endpoints protegidos, este endpoint no rechaza la solicitud cuando no se encuentra un token válido, sino que devuelve un estado indicando que el usuario no está autenticado, permitiendo así que la aplicación cliente pueda determinar si debe mostrar la interfaz de inicio de sesión o la interfaz de usuario autenticado.

#### 4.3.1.4.1 Endpoint — Implementación de verificación de sesión

**Endpoint: `GET /api/auth/session`**
- **Autenticación:** Opcional (graceful)

*Código del endpoint de verificación de sesión*

```typescript
// src/pages/api/auth/session.ts
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { getCurrentAccount } from "../../../services/authServices";
import { successResponse } from "../../../lib/safeResponse";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(
      JSON.stringify(successResponse({ authenticated: false })),
      { status: 200 },
    );
  }

  const result = await getCurrentAccount(auth.payload);

  if (!result.success) {
    return new Response(
      JSON.stringify(successResponse({ authenticated: false })),
      { status: 200 },
    );
  }

  return new Response(
    JSON.stringify(
      successResponse({
        authenticated: true,
        accountType: auth.payload.accountType,
        id: auth.payload.id,
        rol: "rol" in auth.payload ? auth.payload.rol : undefined,
        user: result.data,
      }),
    ),
    { status: 200 },
  );
};
```

#### 4.3.1.4.2 Middleware — Autenticación mediante JWT

*Código del middleware de autenticación*

```typescript
// src/middlewares/authMiddleware.ts
import { verifyToken } from "../lib/jwt";
import type { AuthResult, AuthType } from "../types/authTypes";

const getTokenFromCookie = (request: Request): string | null => {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? match[1] : null;
};

export const authMiddleware = (request: Request): AuthResult => {
  let token: string | null = getTokenFromCookie(request);

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    return { valid: false, error: "NO_TOKEN" };
  }

  try {
    const payload = verifyToken(token) as AuthType;
    return { valid: true, payload };
  } catch (err) {
    return { valid: false, error: "INVALID_TOKEN" };
  }
};
```

#### 4.3.1.4.3 Servicio — Obtención de la cuenta actual

*Código del servicio de obtención de cuenta actual*

```typescript
// src/services/authServices.ts
export const getCurrentAccount = async (payload: AuthType) => {
  if (payload.accountType === "user") {
    const user = await findUserById(payload.id);
    if (!user) return { success: false, error: "ACCOUNT_NOT_FOUND" };

    return {
      success: true,
      data: {
        id: user.idUsuario,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
        estaActivo: user.estaActivo,
      },
    };
  }

  const client = await findClientById(payload.id);
  if (!client) return { success: false, error: "ACCOUNT_NOT_FOUND" };

  const addresses = await findAddressesByClientId(client.idCliente);

  return {
    success: true,
    data: {
      id: client.idCliente,
      nombre: client.nombre,
      apellidoPaterno: client.apellidoPaterno,
      apellidoMaterno: client.apellidoMaterno,
      telefono: client.telefono,
      correo: client.correo,
      estaActivo: client.estaActivo,
      direcciones: addresses.map(mapAddress),
    },
  };
};
```

#### 4.3.1.4.4 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/auth/session
Cookie: token=<JWT>
```

**Respuesta con sesión activa:**

```json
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
```

**Respuesta sin sesión activa:**

```json
{
  "success": true,
  "data": {
    "authenticated": false
  }
}
```

---

### 4.3.1.5 Perfil del usuario autenticado

**Endpoint:** `GET /api/auth/me`

El endpoint de perfil permite obtener la información detallada del usuario actualmente autenticado. A diferencia del endpoint de sesión, este endpoint requiere una autenticación válida y devuelve un error si el token no es válido o ha expirado.

#### 4.3.1.5.1 Endpoint — Implementación del perfil

**Endpoint: `GET /api/auth/me`**
- **Autenticación:** Requerida (cualquier cuenta autenticada)

*Código del endpoint de perfil del usuario autenticado*

```typescript
// src/pages/api/auth/me.ts
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { getCurrentAccount } from "../../../services/authServices";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(auth), { status: 401 });
  }

  const result = await getCurrentAccount(auth.payload);

  if (!result.success) {
    return new Response(JSON.stringify(result), { status: 400 });
  }

  return new Response(JSON.stringify(result), { status: 200 });
};
```

#### 4.3.1.5.2 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/auth/me
Cookie: token=<JWT>
Authorization: Bearer <JWT>
```

**Respuesta exitosa (Administrador):**

```json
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
```

**Respuesta exitosa (Cliente):**

```json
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
```

**Respuesta con token inválido (HTTP 401):**

```json
{
  "valid": false,
  "error": "INVALID_TOKEN"
}
```

---

## 4.3.2 Módulo de Clientes

El módulo de clientes agrupa los endpoints encargados de la administración de los clientes registrados en el sistema. A través de este módulo se implementan operaciones como la consulta del listado de clientes, la actualización del estado de activación y la gestión de las direcciones asociadas a cada cliente.

### 4.3.2.1 Gestión de clientes

**Endpoints:** `GET /api/clients` | `POST /api/clients`

Este endpoint permite a los administradores consultar el listado completo de clientes registrados, así como crear nuevos clientes directamente desde el panel administrativo.

#### 4.3.2.1.1 Endpoint — Implementación de gestión de clientes

*Código del endpoint de gestión de clientes*

```typescript
// src/pages/api/clients/index.ts
import type { APIRoute } from "astro";
import { createClientSchema } from "../../../schemas/clientSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getClients, createClient } from "../../../services/clientsServices";
import { safeSerialize } from "../../../lib/serialize";
import { toClientDTO } from "../../../mappers/client.mapper";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });
  }

  const clients = await getClients();
  const dtoClients = clients.map(toClientDTO);

  return new Response(JSON.stringify(successResponse(safeSerialize(dtoClients))), { status: 200 });
};

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  const resultSchema = createClientSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", resultSchema.error.issues)),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const result = await createClient(data, 1);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(toClientDTO(result)))),
    { status: 201 },
  );
};
```

#### 4.3.2.1.2 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/clients
Cookie: token=<JWT_ADMIN>
```

**Respuesta GET:**

```json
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
```

**Solicitud POST:**

```http
POST /api/clients
Content-Type: application/json

{
  "nombre": "María",
  "apellidoPaterno": "García",
  "telefono": "5598765432",
  "correo": "maria@example.com",
  "password": "Password123"
}
```

**Respuesta POST (HTTP 201):**

```json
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
```

---

### 4.3.2.2 Estado del cliente

**Endpoint:** `PATCH /api/clients/[id]/status`

Permite activar o desactivar la cuenta de un cliente.

#### 4.3.2.2.1 Endpoint — Implementación de cambio de estado

*Código del endpoint de cambio de estado del cliente*

```typescript
// src/pages/api/clients/[id]/status.ts
export const PATCH: APIRoute = async ({ request, params }) => {
  // Validación de autenticación y rol de Administrador
  // Validación de ID
  // Validación del cuerpo con schema: { estaActivo: boolean }
  // Actualización del estado a través del servicio updateClientStatusService
  // Respuesta con el DTO del cliente actualizado
};
```

#### 4.3.2.2.2 Llamada a la API y respuesta

**Solicitud:**

```http
PATCH /api/clients/5/status
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "estaActivo": false
}
```

**Respuesta exitosa:**

```json
{
  "success": true,
  "data": {
    "idCliente": 5,
    "nombre": "Juan",
    "estaActivo": false
  }
}
```

---

### 4.3.2.3 Direcciones del cliente

**Endpoints:** `GET /api/clients/[id]/address` | `POST /api/clients/[id]/address` | `PATCH /api/clients/[id]/address`

Permite consultar, crear y cambiar la dirección principal de un cliente.

#### 4.3.2.3.1 Endpoint — Implementación de direcciones

*Código del endpoint de direcciones del cliente*

```typescript
// src/pages/api/clients/[id]/address.ts
export const POST: APIRoute = async ({ request, params }) => {
  // Autenticación requerida
  // Validación de que el cliente autenticado es el propietario o es administrador
  // Validación del cuerpo con createAddressSchema
  // Creación de la dirección a través del servicio createAddress
  // Respuesta con la dirección creada (HTTP 201)
};

export const GET: APIRoute = async ({ request, params }) => {
  // Autenticación requerida
  // Validación de propiedad
  // Obtención de todas las direcciones del cliente a través del servicio getAllAddresses
  // Respuesta con el listado de direcciones (HTTP 200)
};

export const PATCH: APIRoute = async ({ params, request }) => {
  // Autenticación requerida
  // Cambio de dirección principal a través del servicio changePrincipalAddress
  // Respuesta (HTTP 200)
};
```

#### 4.3.2.3.2 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/clients/5/address
Cookie: token=<JWT_CLIENTE_O_ADMIN>
```

**Respuesta GET:**

```json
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
```

**Solicitud POST:**

```http
POST /api/clients/5/address
Content-Type: application/json
Cookie: token=<JWT_CLIENTE_O_ADMIN>

{
  "aliasDireccion": "Oficina",
  "calle": "Av. Reforma",
  "numeroExterior": "456",
  "numeroInterior": "Piso 3",
  "colonia": "Juárez",
  "codigoPostal": "06600"
}
```

**Respuesta POST (HTTP 201):**

```json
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
```

---

### 4.3.2.4 Dirección principal

**Endpoint:** `PATCH /api/clients/[id]/address/main`

Permite establecer una dirección como principal para un cliente.

```http
PATCH /api/clients/5/address/main
Content-Type: application/json
Cookie: token=<JWT_CLIENTE_O_ADMIN>

{
  "addressId": 2
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": null
}
```

---

### 4.3.2.5 Eliminar dirección

**Endpoint:** `DELETE /api/clients/[id]/address/[addressId]`

Permite eliminar una dirección específica de un cliente.

```http
DELETE /api/clients/5/address/3
Cookie: token=<JWT_CLIENTE_O_ADMIN>
```

**Respuesta:**

```json
{
  "success": true,
  "data": null
}
```

---

## 4.3.3 Módulo de Usuarios (Administradores del sistema)

El módulo de usuarios administra las cuentas del personal del sistema, incluyendo administradores, repartidores y meseros. Las operaciones disponibles permiten la gestión completa del ciclo de vida de los usuarios.

### 4.3.3.1 Gestión de usuarios

**Endpoints:** `GET /api/users` | `POST /api/users`

#### 4.3.3.1.1 Endpoint — Implementación de gestión de usuarios

*Código del endpoint de gestión de usuarios*

```typescript
// src/pages/api/users/index.ts
export const GET: APIRoute = async ({ request }) => {
  // Autenticación requerida (Administrador)
  // Obtención de todos los usuarios a través del servicio getUsers
  // Transformación a DTO y respuesta (HTTP 200)
};

export const POST: APIRoute = async ({ request }) => {
  // Autenticación requerida (Administrador)
  // Validación del cuerpo con createUserSchema
  // Creación del usuario a través del servicio createUser
  // Respuesta con el usuario creado (HTTP 201)
};
```

#### 4.3.3.1.2 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/users
Cookie: token=<JWT_ADMIN>
```

**Respuesta GET:**

```json
{
  "success": true,
  "data": [
    {
      "idUsuario": 1,
      "nombre": "Admin Principal",
      "correo": "admin@example.com",
      "rol": "Administrador",
      "estaActivo": true
    }
  ]
}
```

**Solicitud POST:**

```http
POST /api/users
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Repartidor 1",
  "correo": "repartidor@example.com",
  "password": "Password123",
  "rol": "Repartidor"
}
```

**Respuesta POST (HTTP 201):**

```json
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
```

---

### 4.3.3.2 Usuario por ID

**Endpoints:** `GET /api/users/[id]` | `PATCH /api/users/[id]`

#### 4.3.3.2.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/users/1
Cookie: token=<JWT_ADMIN>
```

**Respuesta GET:**

```json
{
  "success": true,
  "data": {
    "idUsuario": 1,
    "nombre": "Admin Principal",
    "correo": "admin@example.com",
    "rol": "Administrador",
    "estaActivo": true
  }
}
```

**Solicitud PATCH:**

```http
PATCH /api/users/1
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Admin Actualizado",
  "rol": "Administrador"
}
```

**Respuesta PATCH:**

```json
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
```

---

### 4.3.3.3 Cambio de contraseña

**Endpoint:** `PATCH /api/users/[id]/password`

Permite cambiar la contraseña de un usuario. El usuario puede cambiar su propia contraseña, y los administradores pueden cambiar la de cualquier usuario.

#### 4.3.3.3.1 Llamada a la API y respuesta

**Solicitud:**

```http
PATCH /api/users/3/password
Content-Type: application/json
Cookie: token=<JWT_ADMIN_O_PROPIO_USUARIO>

{
  "passwordActual": "MiPasswordActual123",
  "passwordNueva": "MiNuevaPassword456",
  "confirmPassword": "MiNuevaPassword456"
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "message": "PASSWORD_UPDATED"
  }
}
```

---

## 4.3.4 Módulo de Menú (Público)

El módulo de menú agrupa los endpoints públicos que permiten consultar los productos y combos disponibles en el sistema. Estos endpoints no requieren autenticación y están diseñados para ser consumidos desde la interfaz pública del restaurante.

### 4.3.4.1 Menú general

**Endpoint:** `GET /api/menu`

Endpoint público que devuelve los productos del menú agrupados por categoría, filtrados opcionalmente por sucursal.

#### 4.3.4.1.1 Endpoint — Implementación del menú general

*Código del endpoint del menú general*

```typescript
// src/pages/api/menu.ts
import type { APIRoute } from "astro";
import { successResponse } from "../../lib/safeResponse";
import { safeSerialize } from "../../lib/serialize";
import { getProducts } from "../../services/productServices";

export const GET: APIRoute = async ({ url }) => {
  const sucursalId = Number(url.searchParams.get("sucursalId")) || undefined;
  const products = await getProducts(sucursalId);

  const grouped: Record<string, { ... }[]> = {};

  for (const p of products) {
    if (!grouped[p.nombreCategoria]) grouped[p.nombreCategoria] = [];
    grouped[p.nombreCategoria].push({
      id: p.id,
      name: p.nombre,
      description: p.descripcion,
      price: p.precio,
      image: p.imagen,
      multimedia: p.multimedia.map((m) => ({ urlRecurso: m.urlRecurso, altText: m.altText })),
    });
  }

  const data = Object.entries(grouped).map(([name, items]) => ({ name, items }));

  return new Response(JSON.stringify(successResponse(safeSerialize(data))), { status: 200 });
};
```

#### 4.3.4.1.2 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/menu?sucursalId=1
```

**Respuesta:**

```json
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
```

---

### 4.3.4.2 Combos del menú

**Endpoint:** `GET /api/menu/combos`

Endpoint público que devuelve los combos disponibles, filtrados opcionalmente por sucursal.

#### 4.3.4.2.1 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/menu/combos?sucursalId=1
```

**Respuesta:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Combo Familiar",
      "description": "10 tacos + 4 bebidas",
      "price": "250.00",
      "image": "https://res.cloudinary.com/...",
      "multimedia": [...],
      "detalles": [
        {
          "nombreProducto": "Taco al Pastor",
          "cantidad": 5,
          "idProducto": 1,
          "toppingGroups": [...]
        }
      ]
    }
  ]
}
```

---

### 4.3.4.3 Detalle de producto del menú

**Endpoint:** `GET /api/menu/products/[id]`

Endpoint público que devuelve el detalle de un producto específico, incluyendo sus grupos de toppings disponibles.

#### 4.3.4.3.1 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/menu/products/1
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Taco al Pastor",
    "descripcion": "Taco de pastor con piña",
    "precio": "25.00",
    "gramaje": "150g",
    "categoria": "Tacos",
    "multimedia": [...],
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
```

---

## 4.3.5 Módulo de Productos (Administración)

El módulo de productos permite a los administradores gestionar el catálogo completo de productos ofrecidos por el restaurante.

### 4.3.5.1 Gestión de productos

**Endpoints:** `GET /api/products` | `POST /api/products`

#### 4.3.5.1.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/products
Cookie: token=<JWT_ADMIN>
```

**Solicitud POST:**

```http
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
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "id": 5,
    "nombre": "Taco de Suadero",
    "precio": "28.00",
    "categoria": "Tacos",
    "multimedia": [...]
  }
}
```

---

### 4.3.5.2 Producto por ID

**Endpoints:** `GET /api/products/[id]` | `PATCH /api/products/[id]` | `DELETE /api/products/[id]`

#### 4.3.5.2.1 Llamada a la API y respuesta

**Solicitud PATCH:**

```http
PATCH /api/products/5
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "precio": 30.00,
  "descripcion": "Taco de suadero actualizado"
}
```

**Respuesta PATCH:**

```json
{
  "success": true,
  "data": {
    "id": 5,
    "nombre": "Taco de Suadero",
    "precio": "30.00",
    "categoria": "Tacos"
  }
}
```

**Solicitud DELETE:**

```http
DELETE /api/products/5
Cookie: token=<JWT_ADMIN>
```

**Respuesta DELETE:**

```json
{
  "success": true,
  "data": null
}
```

---

### 4.3.5.3 Grupos de toppings del producto

**Endpoints:** `GET /api/products/[id]/topping-groups` | `PUT /api/products/[id]/topping-groups`

Permite consultar y sincronizar los grupos de toppings asociados a un producto.

#### 4.3.5.3.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/products/1/topping-groups
Cookie: token=<JWT_ADMIN>
```

**Solicitud PUT (sincronizar):**

```http
PUT /api/products/1/topping-groups
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "grupoIds": [1, 2, 3]
}
```

**Respuesta PUT:**

```json
{
  "success": true,
  "data": null
}
```

---

## 4.3.6 Módulo de Categorías

### 4.3.6.1 Gestión de categorías

**Endpoints:** `GET /api/categories` | `POST /api/categories`

#### 4.3.6.1.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/categories
Cookie: token=<JWT_ADMIN>
```

**Solicitud POST:**

```http
POST /api/categories
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Tortas",
  "descripcion": "Tortas de diversos estilos"
}
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "idCategoria": 4,
    "nombre": "Tortas",
    "descripcion": "Tortas de diversos estilos"
  }
}
```

---

## 4.3.7 Módulo de Combos

### 4.3.7.1 Gestión de combos

**Endpoints:** `GET /api/combos` | `POST /api/combos`

#### 4.3.7.1.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/combos
Cookie: token=<JWT_ADMIN>
```

**Solicitud POST:**

```http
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
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "id": 2,
    "nombre": "Combo Taco Supreme",
    "precio": "199.00",
    "detalles": [...]
  }
}
```

---

### 4.3.7.2 Combo por ID

**Endpoints:** `GET /api/combos/[id]` | `PATCH /api/combos/[id]` | `DELETE /api/combos/[id]`

---

## 4.3.8 Módulo de Toppings y Grupos de Toppings

### 4.3.8.1 Grupos de toppings

**Endpoints:** `GET /api/topping-groups` | `POST /api/topping-groups`

#### 4.3.8.1.1 Llamada a la API y respuesta

**Solicitud POST:**

```http
POST /api/topping-groups
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombre": "Quesos",
  "descripcion": "Quesos para tus tacos",
  "maxSeleccionados": 2
}
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Quesos",
    "maxSeleccionados": 2,
    "toppings": []
  }
}
```

---

### 4.3.8.2 Grupo de toppings por ID

**Endpoints:** `GET /api/topping-groups/[id]` | `PATCH /api/topping-groups/[id]` | `DELETE /api/topping-groups/[id]`

---

### 4.3.8.3 Toppings

**Endpoints:** `GET /api/toppings?idGrupo=X` | `POST /api/toppings`

#### 4.3.8.3.1 Llamada a la API y respuesta

**Solicitud POST:**

```http
POST /api/toppings
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "idGrupo": 1,
  "nombre": "Queso Oaxaca",
  "precioExtra": 10.00
}
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "idGrupo": 1,
    "nombre": "Queso Oaxaca",
    "precioExtra": "10.00"
  }
}
```

---

### 4.3.8.4 Topping por ID

**Endpoints:** `PATCH /api/toppings/[id]` | `DELETE /api/toppings/[id]`

---

## 4.3.9 Módulo de Promociones

### 4.3.9.1 Gestión de promociones

**Endpoints:** `GET /api/promociones` | `POST /api/promociones`

#### 4.3.9.1.1 Llamada a la API y respuesta

**Solicitud GET (público):**

```http
GET /api/promociones?sucursalId=1
```

**Solicitud POST (administrador):**

```http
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
    { "idProducto": 1, "cantidad": 1 },
    { "idCombo": null, "cantidad": 1 }
  ]
}
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Descuento de Verano",
    "tipoDescuento": "Porcentaje",
    "valorDescuento": "15",
    "precioCalculado": 0,
    "multimedia": [],
    "detalles": [...]
  }
}
```

---

### 4.3.9.2 Promoción por ID

**Endpoints:** `GET /api/promociones/[id]` | `PATCH /api/promociones/[id]` | `DELETE /api/promociones/[id]`

---

## 4.3.10 Módulo de Sucursales

### 4.3.10.1 Gestión de sucursales

**Endpoints:** `GET /api/sucursales` | `POST /api/sucursales`

El endpoint GET acepta el parámetro opcional `?tipo=public` para devolver únicamente el listado público de sucursales activas (sin requerir autenticación).

#### 4.3.10.1.1 Llamada a la API y respuesta

**Solicitud GET (público):**

```http
GET /api/sucursales?tipo=public
```

**Respuesta pública:**

```json
{
  "success": true,
  "data": [
    { "id": 1, "nombre": "Sucursal Centro" }
  ]
}
```

**Solicitud GET (administración):**

```http
GET /api/sucursales
Cookie: token=<JWT_ADMIN>
```

**Solicitud POST:**

```http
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
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "idSucursal": 2,
    "nombre": "Sucursal Norte",
    "estaActiva": true
  }
}
```

---

### 4.3.10.2 Sucursal por ID

**Endpoints:** `GET /api/sucursales/[id]` | `PATCH /api/sucursales/[id]` | `DELETE /api/sucursales/[id]`

---

## 4.3.11 Módulo de Empresas

### 4.3.11.1 Gestión de empresas

**Endpoints:** `GET /api/empresas` | `POST /api/empresas`

#### 4.3.11.1.1 Llamada a la API y respuesta

**Solicitud POST:**

```http
POST /api/empresas
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "nombreComercial": "Las Delicias de la Birria",
  "razonSocial": "Delicias de la Birria S.A. de C.V.",
  "rfc": "DBR123456XYZ",
  "whatsapp": "5512345678"
}
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "idEmpresa": 1,
    "nombreComercial": "Las Delicias de la Birria",
    "sucursales": []
  }
}
```

---

### 4.3.11.2 Empresa por ID

**Endpoints:** `GET /api/empresas/[id]` | `PATCH /api/empresas/[id]` | `DELETE /api/empresas/[id]`

---

## 4.3.12 Módulo de Pedidos

El módulo de pedidos es uno de los componentes centrales del sistema, ya que gestiona todo el ciclo de vida de las órdenes realizadas por los clientes, desde su creación hasta su entrega.

### 4.3.12.1 Gestión de pedidos

**Endpoints:** `GET /api/orders` | `POST /api/orders`

#### 4.3.12.1.1 Endpoint — Implementación de gestión de pedidos

*Código del endpoint de gestión de pedidos*

```typescript
// src/pages/api/orders/index.ts
export const GET: APIRoute = async ({ request }) => {
  // Autenticación requerida
  // Si es cliente: devuelve solo sus pedidos (getOrdersByClientId)
  // Si es admin/repartidor/mesero: devuelve todos los pedidos (getOrders)
};

export const POST: APIRoute = async ({ request }) => {
  // Rate limiting: 10 solicitudes por minuto por IP
  // Idempotency: soporta header Idempotency-Key
  // Autenticación requerida
  // Validación del cuerpo con createOrderSchema
  // Creación del pedido a través del servicio createOrder
  // Respuesta con el pedido creado (HTTP 201)
};
```

#### 4.3.12.1.2 Servicio — Creación y consulta de pedidos

*Código del servicio de pedidos*

```typescript
// src/services/orderServices.ts
export const createOrder = async (data, userId) => {
  // Expansión de detalles de promociones
  // Cálculo de subtotales
  // Aplicación de descuentos por promoción
  // Inserción de la orden con subtotal, descuento y total
  // Inserción de detalles de la orden (productos/combos + toppings)
  // Actualización del estado de la mesa a "Ocupada"
  // Enriquecimiento de la orden con relaciones
  // Retorno del DTO de la orden creada
};

export const getOrders = async () => {
  // Obtención de todas las órdenes
  // Enriquecimiento con relaciones y transformación a DTO
};

export const getOrdersByClientId = async (clientId) => {
  // Obtención de órdenes filtradas por ID de cliente
};

export const getOrderById = async (id) => {
  // Obtención de una orden específica
};

export const updateOrder = async (id, data) => {
  // Actualización de datos de la orden
  // Si incluye detalles, reemplazo completo de los detalles existentes
};

export const updateOrderStatus = async (id, estadoOrden) => {
  // Actualización del estado de la orden
  // Si se marca como "Entregada" o "Cancelada", liberación de la mesa
};

export const deleteOrder = async (id) => {
  // Eliminación de la orden
  // Liberación de la mesa si estaba asociada
};
```

#### 4.3.12.1.3 Llamada a la API y respuesta

**Solicitud POST:**

```http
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
```

**Respuesta POST (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "idOrden": 10,
    "subtotal": "75.00",
    "descuento": "0.00",
    "total": "75.00",
    "estadoOrden": "Pendiente",
    "tipoEntrega": "Domicilio",
    "detalles": [...],
    "direccion": {...}
  }
}
```

---

### 4.3.12.2 Pedido de invitado

**Endpoint:** `POST /api/orders/guest`

Permite crear pedidos sin necesidad de autenticación, creando automáticamente un cliente temporal.

#### 4.3.12.2.1 Llamada a la API y respuesta

**Solicitud:**

```http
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
```

**Respuesta (HTTP 201):**

```json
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
```

---

### 4.3.12.3 Pedido por ID

**Endpoints:** `GET /api/orders/[id]` | `PATCH /api/orders/[id]` | `DELETE /api/orders/[id]`

- **GET:** Administrador o Repartidor
- **PATCH:** Administrador o Repartidor
- **DELETE:** Solo Administrador

---

### 4.3.12.4 Estado del pedido

**Endpoint:** `PATCH /api/orders/[id]/status`

Permite actualizar el estado de una orden. Accesible para Administradores, Repartidores y Meseros.

#### 4.3.12.4.1 Llamada a la API y respuesta

**Solicitud:**

```http
PATCH /api/orders/10/status
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "estadoOrden": "En preparación"
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "idOrden": 10,
    "estadoOrden": "En preparación",
    "total": "75.00"
  }
}
```

---

## 4.3.13 Módulo de Administración

### 4.3.13.1 Disponibilidad por sucursal

**Endpoints:** `GET /api/admin/disponibilidad` | `PUT /api/admin/disponibilidad`

Permite consultar y actualizar la disponibilidad de productos, combos, promociones y toppings en las diferentes sucursales.

#### 4.3.13.1.1 Llamada a la API y respuesta

**Solicitud GET:**

```http
GET /api/admin/disponibilidad?tipo=producto&id=1
Cookie: token=<JWT_ADMIN>
```

**Respuesta GET:**

```json
{
  "success": true,
  "data": {
    "idSucursales": [1, 2, 3]
  }
}
```

**Solicitud PUT:**

```http
PUT /api/admin/disponibilidad
Content-Type: application/json
Cookie: token=<JWT_ADMIN>

{
  "tipo": "producto",
  "id": 1,
  "idSucursales": [1, 2]
}
```

**Respuesta PUT:**

```json
{
  "success": true,
  "data": {
    "message": "DISPONIBILIDAD_UPDATED"
  }
}
```

---

## 4.3.14 Módulo de Estadísticas

### 4.3.14.1 Dashboard de estadísticas

**Endpoint:** `GET /api/stats`

Devuelve las estadísticas del dashboard administrativo, incluyendo ventas mensuales, ventas por categoría, pedidos por estado, clientes por mes, productos más vendidos y resumen general.

#### 4.3.14.1.1 Llamada a la API y respuesta

**Solicitud:**

```http
GET /api/stats
Cookie: token=<JWT_ADMIN>
```

**Respuesta:**

```json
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
```

---

## 4.3.15 Módulo de Carga Multimedia

### 4.3.15.1 Carga de imágenes

**Endpoint:** `POST /api/upload`

Permite a los administradores cargar imágenes a Cloudinary para su uso en productos, combos, promociones y sucursales.

#### 4.3.15.1.1 Llamada a la API y respuesta

**Solicitud:**

```http
POST /api/upload
Content-Type: multipart/form-data
Cookie: token=<JWT_ADMIN>

--boundary
Content-Disposition: form-data; name="image"; filename="taco.jpg"
Content-Type: image/jpeg

<datos binarios>
--boundary--
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "url": "https://res.cloudinary.com/..."
  }
}
```

---

## 4.3.16 Roles y permisos

La siguiente tabla resume los roles del sistema y los endpoints a los que cada uno tiene acceso:

| Endpoint | Método | Sin auth | Cliente | Admin | Repartidor | Mesero |
|----------|--------|:--------:|:-------:|:-----:|:----------:|:------:|
| `/api/auth/login` | POST | ✓ | | | | |
| `/api/auth/register` | POST | ✓ | | | | |
| `/api/auth/logout` | POST | ✓ | | | | |
| `/api/auth/session` | GET | ✓ | | | | |
| `/api/auth/me` | GET | | ✓ | ✓ | ✓ | ✓ |
| `/api/menu` | GET | ✓ | | | | |
| `/api/menu/combos` | GET | ✓ | | | | |
| `/api/menu/products/[id]` | GET | ✓ | | | | |
| `/api/clients` | GET | | | ✓ | | |
| `/api/clients/[id]/status` | PATCH | | | ✓ | | |
| `/api/clients/[id]/address` | GET/POST/PATCH | | ✓ | ✓ | | |
| `/api/clients/[id]/address/main` | PATCH | | ✓ | ✓ | | |
| `/api/clients/[id]/address/[addressId]` | DELETE | | ✓ | ✓ | | |
| `/api/users` | GET/POST | | | ✓ | | |
| `/api/users/[id]` | GET/PATCH | | | ✓ | | |
| `/api/users/[id]/password` | PATCH | | | ✓ | | |
| `/api/categories` | GET/POST | | | ✓ | | |
| `/api/products` | GET/POST | | | ✓ | | |
| `/api/products/[id]` | GET/PATCH/DELETE | | | ✓ | | |
| `/api/products/[id]/topping-groups` | GET/PUT | | | ✓ | | |
| `/api/combos` | GET/POST | | | ✓ | | |
| `/api/combos/[id]` | GET/PATCH/DELETE | | | ✓ | | |
| `/api/topping-groups` | GET/POST | | | ✓ | | |
| `/api/topping-groups/[id]` | GET/PATCH/DELETE | | | ✓ | | |
| `/api/toppings` | GET/POST | | | ✓ | | |
| `/api/toppings/[id]` | PATCH/DELETE | | | ✓ | | |
| `/api/promociones` | GET | ✓ | | | | |
| `/api/promociones` | POST | | | ✓ | | |
| `/api/promociones/[id]` | GET | ✓ | | | | |
| `/api/promociones/[id]` | PATCH/DELETE | | | ✓ | | |
| `/api/sucursales` | GET | ✓ | | | | |
| `/api/sucursales` | POST | | | ✓ | | |
| `/api/sucursales/[id]` | GET/PATCH/DELETE | | | ✓ | | |
| `/api/empresas` | GET/POST | | | ✓ | | |
| `/api/empresas/[id]` | GET/PATCH/DELETE | | | ✓ | | |
| `/api/orders` | GET | | ✓ | ✓ | ✓ | ✓ |
| `/api/orders` | POST | | ✓ | ✓ | ✓ | ✓ |
| `/api/orders/guest` | POST | ✓ | | | | |
| `/api/orders/[id]` | GET/PATCH | | | ✓ | ✓ | |
| `/api/orders/[id]` | DELETE | | | ✓ | | |
| `/api/orders/[id]/status` | PATCH | | | ✓ | ✓ | ✓ |
| `/api/admin/disponibilidad` | GET/PUT | | | ✓ | | |
| `/api/stats` | GET | | | ✓ | | |
| `/api/upload` | POST | | | ✓ | | |
