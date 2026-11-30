const input = document.getElementById('noteInput');
const list = document.getElementById('notesList');
const statusEl = document.getElementById('status');

// Relative URL: the request goes to the same host (the ALB), and Nginx forwards /api/ to the backend
async function loadNotes() {
  try {
    const res = await fetch('/api/notes');
    if (!res.ok) throw new Error('API returned ' + res.status);
    const notes = await res.json();
    list.innerHTML = '';
    notes.forEach((n) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = n.content;
      const btn = document.createElement('button');
      btn.textContent = 'Delete';
      btn.className = 'del';
      btn.onclick = () => deleteNote(n.id);
      li.append(span, btn);
      list.appendChild(li);
    });
    statusEl.textContent = '';
  } catch (err) {
    statusEl.textContent = 'Cannot reach backend: ' + err.message;
  }
}

async function addNote() {
  const content = input.value.trim();
  if (!content) return;
  await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  input.value = '';
  loadNotes();
}

async function deleteNote(id) {
  await fetch('/api/notes/' + id, { method: 'DELETE' });
  loadNotes();
}

document.getElementById('addBtn').addEventListener('click', addNote);
input.addEventListener('keydown', (e) => e.key === 'Enter' && addNote());
loadNotes();