import { redisConnection } from '#src/modules/queue/redis.client.js';

// Revocación de refresh tokens respaldada por Redis (sobrevive a reinicios del
// servidor). Guarda usuario_id -> unix timestamp (segundos) del último logout.
// La clave expira cuando ya no puede existir un refresh token válido anterior.
const KEY = (usuario_id) => `revoked:${usuario_id}`;
const TIMEOUT_MS = 2000;

function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Redis no respondió a tiempo')), TIMEOUT_MS)
    ),
  ]);
}

export async function revokeUserTokens(usuario_id, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000);
  await withTimeout(redisConnection.set(KEY(usuario_id), now, 'EX', ttlSeconds));
}

// Devuelve true si el iat del token es anterior (o igual) al último logout del usuario.
export async function isRefreshTokenRevoked(usuario_id, iat) {
  const value = await withTimeout(redisConnection.get(KEY(usuario_id)));
  if (value === null) return false;
  return iat <= Number(value);
}
