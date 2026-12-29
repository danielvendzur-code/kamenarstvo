// The key travels in the fragment, which the browser omits from HTTP requests.
// It is either the key itself (#ukazka=…, 43 characters) or a short code (#k7m2-x9qp-4trc), which unwraps the same key from `kod` in config.json.
const SHORT = /^[2-9a-hjkmnp-z]{4}-?[2-9a-hjkmnp-z]{4}-?[2-9a-hjkmnp-z]{4}$/i;
export function accessText() {
  const hash = location.hash.slice(1), text = new URLSearchParams(hash).get('ukazka') || hash;
  return /^[\w-]{43}$/.test(text) || SHORT.test(text) ? text : null;
}
const decode = text => {
  const plain = atob(text.replaceAll('-', '+').replaceAll('_', '/')), bytes = new Uint8Array(plain.length);
  for (let i = 0; i < plain.length; i++) bytes[i] = plain.charCodeAt(i);
  return bytes;
};
const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
let opened = null;
async function unwrap(code, wrapped) {
  const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.replaceAll('-', '').toLowerCase()), 'PBKDF2', false, ['deriveKey']);
  const outer = await crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt:decode(wrapped.salt), iterations:wrapped.n}, secret, {name:'AES-GCM', length:256}, false, ['decrypt']);
  return aes(await crypto.subtle.decrypt({name:'AES-GCM', iv:decode(wrapped.iv)}, outer, decode(wrapped.data)));
}
export async function openConfig(envelope) {
  if (envelope.format !== 'studio-aes-gcm-v1') return envelope;
  const text = accessText();
  if (!text) throw new Error('private-preview');
  try {
    // config.json is always the first file; the others reuse the key it unwrapped.
    if (opened?.text !== text) opened = {text, key:await (text.length === 43 ? aes(decode(text)) : unwrap(text, envelope.kod))};
    const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv:decode(envelope.iv)}, opened.key, decode(envelope.data));
    // Measured solids are packed before they are encrypted; earlier envelopes carry plain text.
    if (envelope.gz) return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error('private-preview');
  }
}

