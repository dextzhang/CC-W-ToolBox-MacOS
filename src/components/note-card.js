class NoteCard extends HTMLElement {
  constructor() {
    super();
    this._data = { title: '', content: '' };
  }

  set data(val) {
    this._data = val;
    this.render();
  }

  get data() {
    return this._data;
  }

  connectedCallback() {
    this.render();
  }

  render() {
    if (!this._data) return;
    const { title, content } = this._data;
    const cleanContent = window.DOMPurify ? window.DOMPurify.sanitize(content) : content;

    this.className = 'block p-4 bg-yellow-50/90 dark:bg-yellow-900/20 border border-yellow-200/50 dark:border-yellow-800/30 rounded-lg shadow-sm hover:shadow-md transition duration-200 relative group overflow-hidden';
    this.innerHTML = `
      <div class="flex justify-between items-start mb-2">
        <h3 class="text-sm font-semibold text-yellow-900 dark:text-yellow-100 truncate pr-12">${title}</h3>
        <div class="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="edit-btn p-1 bg-yellow-200/60 hover:bg-yellow-200 text-yellow-800 rounded text-xs transition" title="编辑">
            ✏️
          </button>
          <button class="delete-btn p-1 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded text-xs hover:bg-red-200 transition" title="删除">
            🗑️
          </button>
        </div>
      </div>
      <div class="text-xs text-yellow-800/80 dark:text-yellow-200/80 overflow-y-auto max-h-24 pr-1 leading-relaxed whitespace-pre-wrap">${cleanContent}</div>
    `;

    // Bind event listeners
    const editBtn = this.querySelector('.edit-btn');
    const deleteBtn = this.querySelector('.delete-btn');

    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent('edit-note', { bubbles: true, detail: this._data }));
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent('delete-note', { bubbles: true, detail: this._data }));
      });
    }
  }
}

customElements.define('note-card', NoteCard);

