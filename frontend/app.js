const API = 'http://localhost:3000';
const MAX_SIZE_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

document.getElementById('uploadBtn').addEventListener('click', async () => {
  const file = document.getElementById('file').files[0];
  if (!file) return alert('Selecciona un archivo');

  if (!ALLOWED.includes(file.type))
    return alert('Tipo no permitido');
  if (file.size > MAX_SIZE_MB * 1024 * 1024)
    return alert('Archivo demasiado grande');

  document.getElementById('status').textContent = 'Subiendo...';

  try {
    const res = await fetch(`${API}/api/upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size
      })
    });
    const { uploadUrl, key } = await res.json();

    const uploadRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file
    });

    if (uploadRes.ok) {
      document.getElementById('status').textContent = '✅ Subida completa!';
      document.getElementById('file').value = '';
      setTimeout(() => loadGallery(), 1000);
    } else {
      document.getElementById('status').textContent = '❌ Error al subir';
    }
  } catch (err) {
    console.error(err);
    document.getElementById('status').textContent = '❌ Error: ' + err.message;
  }
});

async function loadGallery() {
  try {
    const res = await fetch(`${API}/api/images`);
    const items = await res.json();
    const gallery = document.getElementById('gallery');

    if (items.length === 0) {
      gallery.innerHTML = '<p>No hay imágenes aún.</p>';
      return;
    }

    gallery.innerHTML = items.map(i =>
  `<div class="card">
    <img src="${i.url}" alt="imagen" onload="this.style.opacity=1" style="opacity:0; transition: opacity 0.3s;">
    <div class="card-info">
      <p class="img-name">${i.key.split('/').pop()}</p>
      <button onclick="del('${encodeURIComponent(i.key)}')">🗑️ Eliminar</button>
    </div>
  </div>`
).join('');
  } catch (err) {
    console.error('Error cargando galería:', err);
  }
}

async function del(encodedKey) {
  if (!confirm('¿Eliminar esta imagen?')) return;
  const key = decodeURIComponent(encodedKey);
  await fetch(`${API}/api/images/${encodeURIComponent(key)}`, { method: 'DELETE' });
  loadGallery();
}

loadGallery();