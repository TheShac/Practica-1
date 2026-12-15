import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "#src/config/db.js";
import { env } from "#src/config/env.js";
import { AppError } from "#src/utils/app-error.js";
import type { AuthUser, Rol } from "#src/middlewares/auth.middleware.js";
import { rol, usuario } from "#src/modules/users/user/schema/user.schema.js";
import type { CambiarClaveBody, LoginBody } from "#src/modules/users/auth/validations/auth.validation.js";
import {
  IDLE_SEGUNDOS_SESION, buscarPorRefresh, crearSesion, nuevoRefreshToken, revocarOtrasSesiones, revocarSesion,
  rotarSesion,
  type Cliente,
} from "#src/modules/users/auth/services/sesion.service.js";

const credencialesInvalidas = () => new AppError(401, "Credenciales inválidas");
const sesionInvalida = (code: string, message: string) => new AppError(401, message, code);

// Configuración que el frontend necesita para su temporizador de inactividad
const configSesion = () => ({ idleMinutes: env.SESSION_IDLE_MINUTES, maxHours: env.SESSION_MAX_HOURS });

async function datosUsuario(campo: "rut" | "usuario_id", valor: string | number) {
  const [row] = await db
    .select({
      usuario_id: usuario.usuario_id,
      rut: usuario.rut,
      primer_nombre: usuario.primer_nombre,
      primer_apellido: usuario.primer_apellido,
      contrasena: usuario.contrasena,
      rol_nombre: rol.nombre,
    })
    .from(usuario)
    .innerJoin(rol, eq(rol.rol_id, usuario.rol_id))
    .where(campo === "rut" ? eq(usuario.rut, String(valor)) : eq(usuario.usuario_id, Number(valor)))
    .limit(1);
  return row ?? null;
}

type Usuario = NonNullable<Awaited<ReturnType<typeof datosUsuario>>>;

function firmarAccessToken(user: Usuario, sesionId: number) {
  const payload: AuthUser = { usuario_id: user.usuario_id, rol: user.rol_nombre as Rol, sid: sesionId };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] });
}

const usuarioPublico = (user: Usuario) => ({
  usuario_id: user.usuario_id,
  rut: user.rut,
  nombre: `${user.primer_nombre} ${user.primer_apellido}`,
  rol: user.rol_nombre,
});

// ── Login: valida credenciales y abre una sesión ───────────────────────────
export async function login({ rut, password }: LoginBody, cliente: Cliente) {
  const user = await datosUsuario("rut", String(rut));
  if (!user) throw credencialesInvalidas();

  const ok = await bcrypt.compare(String(password), user.contrasena);
  if (!ok) throw credencialesInvalidas();

  const refreshToken = nuevoRefreshToken();
  const sesionId = await crearSesion(user.usuario_id, refreshToken, cliente);

  return {
    refreshToken,
    body: {
      token: firmarAccessToken(user, sesionId),
      user: usuarioPublico(user),
      sesion: configSesion(),
    },
  };
}

// ── Refresh: entrega un access token nuevo si la sesión sigue activa ──────
export async function refresh(refreshToken: string | undefined, segundosSinInteraccion: number) {
  if (!refreshToken) throw sesionInvalida("SESION_INVALIDA", "No hay sesión activa");

  const ses = await buscarPorRefresh(refreshToken);
  if (!ses || ses.revocada) throw sesionInvalida("SESION_INVALIDA", "La sesión ya no es válida");

  if (ses.vencida) {
    await revocarSesion(ses.sesion_id);
    throw sesionInvalida("SESION_EXPIRADA", "La sesión alcanzó su duración máxima");
  }

  // Inactiva según el servidor (última actividad registrada) o según el navegador
  if (ses.segundos_inactivo > IDLE_SEGUNDOS_SESION || segundosSinInteraccion >= IDLE_SEGUNDOS_SESION) {
    await revocarSesion(ses.sesion_id);
    throw sesionInvalida("SESION_INACTIVA", "La sesión se cerró por inactividad");
  }

  // Rol y datos actuales desde la BD (si el admin le cambió el rol, se aplica aquí)
  const user = await datosUsuario("usuario_id", ses.usuario_id);
  if (!user) {
    await revocarSesion(ses.sesion_id);
    throw sesionInvalida("SESION_INVALIDA", "El usuario ya no existe");
  }

  // Si llegó el token anterior (otra pestaña ya rotó), no se rota de nuevo
  let nuevoToken: string | null = null;
  if (!ses.es_token_anterior) {
    nuevoToken = nuevoRefreshToken();
    await rotarSesion(ses.sesion_id, refreshToken, nuevoToken, segundosSinInteraccion);
  }

  return {
    refreshToken: nuevoToken,
    body: {
      token: firmarAccessToken(user, ses.sesion_id),
      user: usuarioPublico(user),
      sesion: configSesion(),
    },
  };
}

// ── Logout: cierra la sesión (por refresh token o por el sid del access token) ─
export async function logout(refreshToken: string | undefined, sesionId?: number) {
  if (refreshToken) {
    const ses = await buscarPorRefresh(refreshToken);
    if (ses) await revocarSesion(ses.sesion_id);
  }
  if (sesionId) await revocarSesion(sesionId);
  return { message: "Sesión cerrada" };
}

// ── Cambio de contraseña del propio usuario ────────────────────────────────
// Verifica la clave actual, guarda la nueva y cierra sus otras sesiones (la actual sigue).
export async function cambiarClave(reqUser: AuthUser, { actual, nueva }: CambiarClaveBody) {
  const user = await datosUsuario("usuario_id", reqUser.usuario_id);
  if (!user) throw new AppError(404, "Usuario no encontrado");

  const ok = await bcrypt.compare(actual, user.contrasena);
  if (!ok) throw new AppError(400, "La clave actual no es correcta", "CLAVE_ACTUAL_INCORRECTA");

  const contrasena = await bcrypt.hash(nueva, env.BCRYPT_SALT_ROUNDS);
  await db.update(usuario).set({ contrasena }).where(eq(usuario.usuario_id, reqUser.usuario_id));

  const cerradas = await revocarOtrasSesiones(reqUser.usuario_id, reqUser.sid);
  return { message: "Contraseña actualizada", sesionesCerradas: cerradas };
}
