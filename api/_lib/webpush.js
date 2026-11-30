// Web Push sem dependências (RFC 8291 + VAPID RFC 8292), só com node:crypto.
// As chaves VAPID saem de VAPID_PRIVATE_KEY (base64url, 32 bytes) ou, se ela não
// existir, são derivadas da chave secreta do Supabase (sempre a mesma enquanto ela não mudar).
import crypto from 'node:crypto';

const b64u = (b) => Buffer.from(b).toString('base64url');
const deb64u = (s) => Buffer.from(String(s), 'base64url');

let CHAVES = null;
export function chavesVapid() {
  if (CHAVES) return CHAVES;
  const base = process.env.VAPID_PRIVATE_KEY
    ? deb64u(process.env.VAPID_PRIVATE_KEY)
    : crypto.createHmac('sha256', process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SESSION_SECRET || 'lifemaxxing').update('lifemaxxing-vapid-v1').digest();
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.setPrivateKey(base);
  const pub = ecdh.getPublicKey(); // 65 bytes, não comprimida
  const privada = crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: b64u(base), x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) } });
  CHAVES = { publica: b64u(pub), privada };
  return CHAVES;
}

function jwtVapid(endpoint, sujeito) {
  const { privada } = chavesVapid();
  const cab = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const corpo = b64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: sujeito }));
  const assin = crypto.sign('sha256', Buffer.from(`${cab}.${corpo}`), { key: privada, dsaEncoding: 'ieee-p1363' });
  return `${cab}.${corpo}.${b64u(assin)}`;
}

// Criptografa a mensagem para o navegador (aes128gcm)
export function criptografar(inscricao, texto) {
  const uaPub = deb64u(inscricao.keys.p256dh), auth = deb64u(inscricao.keys.auth);
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const asPub = ecdh.getPublicKey(), segredo = ecdh.computeSecret(uaPub);
  const sal = crypto.randomBytes(16);
  const hk = (ikm, salt, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));
  const ikm = hk(segredo, auth, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32);
  const cek = hk(ikm, sal, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
  const nonce = hk(ikm, sal, Buffer.from('Content-Encoding: nonce\0'), 12);
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const cifrado = Buffer.concat([c.update(Buffer.concat([Buffer.from(texto), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([sal, rs, Buffer.from([asPub.length]), asPub, cifrado]);
}

// Envia; devolve o status HTTP (404/410 = inscrição morta)
export async function enviarPush(inscricao, dados, sujeito) {
  const corpo = criptografar(inscricao, JSON.stringify(dados));
  const r = await fetch(inscricao.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `vapid t=${jwtVapid(inscricao.endpoint, sujeito)}, k=${chavesVapid().publica}`,
      'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
      TTL: '3600', Urgency: 'high'
    },
    body: corpo
  });
  if (!r.ok) console.error('push', r.status, (await r.text().catch(() => '')).slice(0, 200));
  return r.status;
}
