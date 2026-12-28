// The key travels in the fragment, which the browser omits from HTTP requests.
export async function openConfig(envelope) {
  if (envelope.format !== 'studio-aes-gcm-v1') return envelope;
  const keyText = new URLSearchParams(location.hash.slice(1)).get('ukazka');
  if (!keyText || !/^[\w-]{43}$/.test(keyText)) throw new Error('private-preview');
  const decode = text => {
    const plain = atob(text.replaceAll('-', '+').replaceAll('_', '/')), bytes = new Uint8Array(plain.length);
    for (let i = 0; i < plain.length; i++) bytes[i] = plain.charCodeAt(i);
    return bytes;
  };
  try {
    const key = await crypto.subtle.importKey('raw', decode(keyText), 'AES-GCM', false, ['decrypt']);
    const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv:decode(envelope.iv)}, key, decode(envelope.data));
    // Measured solids are packed before they are encrypted; earlier envelopes carry plain text.
    if (envelope.gz) return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error('private-preview');
  }
}

