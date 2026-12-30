const el = id => document.getElementById(id);
const socket = io();
function show(state) {
  el('entry').hidden = !!state;
  el('room').hidden = !state;
  el('msg').textContent = '';
  if (!state) return;
  el('key').textContent = state.code;
  el('status').textContent = state.full ? 'İki pilot bağlı' : 'Rakip bekleniyor';
  el('hint').textContent = state.full ? 'Bağlantı testi tamamlandı. Bu sürüm yalnızca lobiyi içerir.' : 'Kodu arkadaşınla paylaş.';
  ['white','black'].forEach((side,i) => {
    el(side).textContent = (state.players[i] ?? 'Boş') + (side === state.side ? ' (sen)' : '');
  });
}
function network() {
  el('net').textContent = socket.connected ? '● Çevrim içi' : '○ Yeniden bağlanıyor…';
  document.querySelectorAll('form button').forEach(b => b.disabled = !socket.connected);
}
socket.on('connect', network);
socket.on('connect_error', network);
socket.on('disconnect', () => {
  network();
  show(null);
  el('msg').textContent = 'Bağlantı kesildi. Bağlanınca odaya tekrar gir.';
});
socket.on('state', show);
socket.on('notice', msg => el('msg').textContent = msg);
el('entry').onsubmit = e => {
  e.preventDefault();
  if (!socket.connected) return;
  const mode = e.submitter?.value || 'create';
  const code = el('code').value.trim();
  if (mode === 'join' && code.length !== 6) {
    el('msg').textContent = '6 karakterli oda kodunu gir.';
    return;
  }
  socket.emit('enter', {mode, code, name: el('name').value});
};
el('code').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    el('entry').requestSubmit(document.querySelector('[value=join]'));
  }
};
el('leave').onclick = () => socket.emit('leave');
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('key').textContent);
    el('msg').textContent = 'Kod kopyalandı.';
  } catch {
    el('msg').textContent = 'Kodu seçip Ctrl+C ile kopyala.';
  }
};
