import bcrypt from 'bcrypt';
import jwt    from 'jsonwebtoken';
import { findUserByRut, findUserByCorreoOrganizacional, findUserById, linkGoogleId } from './auth.model.js';
import { validateRut }        from '#src/utils/rut.js';
import { isRefreshTokenRevoked } from '#src/core/tokenRevocationStore.js';
import { validarDominioPermitido } from '#src/utils/dominio.util.js';

const ACCESS_EXPIRES  = process.env.JWT_EXPIRES_IN         || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || '30m';

// Convierte '30m', '2h', '7d', '45s' (o un número en segundos) a segundos.
function durationToSeconds(value) {
  const match = /^(\d+)\s*([smhd])?$/.exec(String(value).trim());
  if (!match) throw new Error(`Duración inválida: ${value}`);
  const units = { s: 1, m: 60, h: 3600, d: 86400 };
  return Number(match[1]) * units[match[2] || 's'];
}

// Vida del refresh token (ventana de inactividad del servidor: se renueva en cada /refresh).
export const REFRESH_TTL_SECONDS = durationToSeconds(REFRESH_EXPIRES);
// Tope absoluto de una sesión desde el login, aunque haya actividad continua.
export const SESSION_MAX_SECONDS = Number(process.env.SESSION_MAX_HOURS || 12) * 3600;
// Un refresh token revocado ya no puede ser válido pasado este tiempo.
export const REVOCATION_TTL_SECONDS = SESSION_MAX_SECONDS + REFRESH_TTL_SECONDS;

function signAccessToken({ usuario_id, rol }) {
  return jwt.sign({ usuario_id, rol }, process.env.JWT_SECRET, { expiresIn: ACCESS_EXPIRES });
}

// authTime = momento del login original; se conserva al renovar para aplicar el tope absoluto.
function signRefreshToken({ usuario_id, rol }, authTime) {
  return jwt.sign({ usuario_id, rol, authTime }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES,
  });
}

function generateTokens(payload) {
  const authTime = Math.floor(Date.now() / 1000);
  return {
    accessToken:  signAccessToken(payload),
    refreshToken: signRefreshToken(payload, authTime),
  };
}

export async function loginService({ rut, password }) {
  if (!rut || !password) {
    const err = new Error('RUT y contraseña son requeridos');
    err.status = 400;
    throw err;
  }

  // Validar formato y dígito verificador del RUT
  if (!validateRut(rut)) {
    const err = new Error('RUT inválido');
    err.status = 400;
    throw err;
  }

  const user = await findUserByRut(rut);
  if (!user) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }

  if (!user.contrasena) {
    const err = new Error('Esta cuenta no tiene contraseña configurada. Inicia sesión con Google.');
    err.status = 400;
    throw err;
  }

  const passwordMatch = await bcrypt.compare(password, user.contrasena);
  if (!passwordMatch) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }

  const payload = {
    usuario_id: user.usuario_id,
    rol:        user.rol_nombre,
  };

  const { accessToken, refreshToken } = generateTokens(payload);

  return {
    accessToken,
    refreshToken,
    user: {
      usuario_id: user.usuario_id,
      rut:        user.rut,
      nombre:     `${user.primer_nombre} ${user.primer_apellido}`,
      rol:        user.rol_nombre,
    },
  };
}

export async function loginGoogleService(profile) {
  const email = profile?.emails?.[0]?.value?.toLowerCase();
  const googleId = profile?.id;

  if (!email || !googleId) {
    const err = new Error('No se pudo obtener el correo desde Google');
    err.status = 400;
    throw err;
  }

  const dominioValido = await validarDominioPermitido(email);
  if (!dominioValido) {
    const err = new Error('Tu cuenta de Google no pertenece a un dominio institucional permitido');
    err.status = 403;
    throw err;
  }

  const user = await findUserByCorreoOrganizacional(email);
  if (!user) {
    const err = new Error('Este correo no está registrado en el sistema');
    err.status = 403;
    throw err;
  }

  if (!user.correo_verificado) {
    const err = new Error('Debes verificar tu correo organizacional antes de iniciar sesión con Google');
    err.status = 403;
    throw err;
  }

  if (!user.google_id) {
    await linkGoogleId(user.usuario_id, googleId);
  } else if (user.google_id !== googleId) {
    // No debería pasar nunca (google_id es único), pero se cubre por si acaso.
    const err = new Error('Esta cuenta de Google no coincide con la registrada para este correo');
    err.status = 403;
    throw err;
  }

  const payload = {
    usuario_id: user.usuario_id,
    rol:        user.rol_nombre,
  };

  const { accessToken, refreshToken } = generateTokens(payload);

  return {
    accessToken,
    refreshToken,
    user: {
      usuario_id: user.usuario_id,
      rut:        user.rut,
      nombre:     `${user.primer_nombre} ${user.primer_apellido}`,
      rol:        user.rol_nombre,
    },
  };
}

export async function getUsuarioActualService(usuarioId) {
  const user = await findUserById(usuarioId);
  if (!user) {
    const err = new Error('Usuario no encontrado');
    err.status = 404;
    throw err;
  }
 
  return {
    usuario_id: user.usuario_id,
    rut:        user.rut,
    nombre:     `${user.primer_nombre} ${user.primer_apellido}`,
    rol:        user.rol_nombre,
  };
}

// Renueva la sesión: emite un access token nuevo y un refresh token nuevo
// (ventana deslizante), respetando el tope absoluto de la sesión.
export async function refreshTokenService(refreshToken) {
  if (!refreshToken) {
    const err = new Error('Refresh token requerido');
    err.status = 401;
    throw err;
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    const err = new Error('Refresh token inválido o expirado');
    err.status = 401;
    throw err;
  }

  let revoked;
  try {
    revoked = await isRefreshTokenRevoked(payload.usuario_id, payload.iat);
  } catch (e) {
    console.error('[Auth] No se pudo consultar la revocación:', e.message);
    const err = new Error('Servicio de sesión no disponible');
    err.status = 503;
    throw err;
  }
  if (revoked) {
    const err = new Error('Refresh token revocado');
    err.status = 401;
    throw err;
  }

  const now = Math.floor(Date.now() / 1000);
  const authTime = payload.authTime ?? payload.iat;
  if (now - authTime > SESSION_MAX_SECONDS) {
    const err = new Error('La sesión alcanzó su duración máxima');
    err.status = 401;
    throw err;
  }

  // Revalida al usuario: toma el rol actual y descarta cuentas que ya no existen.
  const user = await findUserById(payload.usuario_id);
  if (!user) {
    const err = new Error('Usuario no encontrado');
    err.status = 401;
    throw err;
  }

  const current = { usuario_id: user.usuario_id, rol: user.rol_nombre };
  return {
    accessToken:  signAccessToken(current),
    refreshToken: signRefreshToken(current, authTime),
  };
}

// Devuelve el usuario_id de un refresh token válido (aunque esté por expirar), o null.
export function getUserIdFromRefreshToken(refreshToken) {
  if (!refreshToken) return null;
  try {
    return jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET).usuario_id ?? null;
  } catch {
    return null;
  }
}