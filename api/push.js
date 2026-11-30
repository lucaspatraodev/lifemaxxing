// Avisos push (missão com tempo terminou com o app fechado).
// GET  /api/push                      → { chave } (chave pública VAPID)
// POST /api/push { acao: 'inscrever', inscricao }        guarda o aparelho
// POST /api/push { acao: 'agendar', id, quando, titulo, corpo }   agenda um aviso
// POST /api/push { acao: 'cancelar', id }                 cancela
// GET  /api/push?enviar=1  → envia os avisos vencidos. Chamado pelo pg_cron do
//   Supabase a cada 20 s; não precisa de login porque só envia o que já venceu, uma vez.
import { exigirLogin } from './_lib/sessao.js';
import { rest } from './_lib/supabase.js';
import { chavesVapid, enviarPush } from './_lib/webpush.js';

const enc = encodeURIComponent;

async function enviarVencidos(req) {
  // marca como enviado e devolve na mesma chamada (evita mandar duas vezes)
  const agora = new Date().toISOString();
  const avisos = await rest(`avisos?enviado_em=is.null&quando=lte.${enc(agora)}`, { method: 'PATCH', body: { enviado_em: agora }, prefer: 'return=representation' });
  if (!avisos.length) return 0;
  const inscricoes = await rest('push_inscricoes?select=endpoint,dados');
  const sujeito = `https://${req.headers.host || 'lifemaxxing.vercel.app'}`;
  let n = 0;
  for (const a of avisos) {
    for (const i of inscricoes) {
      try {
        const st = await enviarPush(i.dados, { titulo: a.titulo, corpo: a.corpo, tag: a.id }, sujeito);
        if (st === 404 || st === 410) await rest(`push_inscricoes?endpoint=eq.${enc(i.endpoint)}`, { method: 'DELETE' });
        else if (st < 300) n++;
      } catch (e) { console.error(e); }
    }
  }
  // limpa avisos antigos
  await rest(`avisos?enviado_em=lt.${enc(new Date(Date.now() - 7 * 864e5).toISOString())}`, { method: 'DELETE' }).catch(() => {});
  return n;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET' && req.query && req.query.enviar) return res.status(200).json({ enviados: await enviarVencidos(req) });
    if (!exigirLogin(req, res)) return;
    if (req.method === 'GET') return res.status(200).json({ chave: chavesVapid().publica });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).end(); }
    const b = req.body || {};
    if (b.acao === 'inscrever') {
      const s = b.inscricao;
      if (!s || !s.endpoint || !s.keys || !s.keys.p256dh || !s.keys.auth) return res.status(400).json({ erro: 'inscrição inválida' });
      await rest('push_inscricoes?on_conflict=endpoint', { method: 'POST', body: { endpoint: s.endpoint, dados: { endpoint: s.endpoint, keys: s.keys } }, prefer: 'resolution=merge-duplicates' });
      return res.status(200).json({ ok: true });
    }
    if (b.acao === 'agendar') {
      const quando = new Date(Number(b.quando));
      if (!b.id || isNaN(quando)) return res.status(400).json({ erro: 'Envie id e quando' });
      await rest('avisos?on_conflict=id', { method: 'POST', body: { id: String(b.id), quando: quando.toISOString(), titulo: String(b.titulo || 'Lifemaxxing').slice(0, 120), corpo: String(b.corpo || '').slice(0, 300), enviado_em: null }, prefer: 'resolution=merge-duplicates' });
      return res.status(200).json({ ok: true });
    }
    if (b.acao === 'cancelar') {
      if (!b.id) return res.status(400).json({ erro: 'Envie id' });
      await rest(`avisos?id=eq.${enc(String(b.id))}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ erro: 'ação desconhecida' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: e.message });
  }
}
