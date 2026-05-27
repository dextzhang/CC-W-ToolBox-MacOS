import './components/note-card.js';
import './components/quick-tool.js';
import { loadNotes, saveNotes } from './utils/storage.js';

const notesContainer = document.getElementById('notes');
const quickTool = document.querySelector('quick-tool');

function renderNotes() {
  notesContainer.innerHTML = '';
  const notes = loadNotes();
  notes.forEach(({ title, content }) => {
    const noteEl = document.createElement('note-card');
    noteEl.data = { title, content };
    notesContainer.appendChild(noteEl);
  });
}

function addNote() {
  const title = prompt('笔记标题:');
  if (!title) return;
  const content = prompt('笔记内容（支持 HTML）:');
  if (content === null) return;
  const notes = loadNotes();
  notes.push({ title, content });
  saveNotes(notes);
  renderNotes();
}

function takeScreenshot() {
  // Dynamically load html2canvas from CDN
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
  script.onload = () => {
    html2canvas(document.body).then(canvas => {
      const link = document.createElement('a');
      link.download = `screenshot-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  };
  document.body.appendChild(script);
}

quickTool.addEventListener('add-note', addNote);
quickTool.addEventListener('take-screenshot', takeScreenshot);

// Initial render
renderNotes();
