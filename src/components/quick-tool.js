class QuickTool extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.className = 'inline-flex items-center space-x-2 bg-white/20 dark:bg-black/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-xs text-white';
    this.innerHTML = `
      <button id="addNote" class="hover:bg-white/20 px-2 py-0.5 rounded transition">📝 新建笔记</button>
      <span class="text-white/30">|</span>
      <button id="screenshot" class="hover:bg-white/20 px-2 py-0.5 rounded transition">📸 截图</button>
      <span class="text-white/30">|</span>
      <button id="toggleTheme" class="hover:bg-white/20 px-2 py-0.5 rounded transition">🌓 主题</button>
    `;

    this.querySelector('#addNote').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('add-note', { bubbles: true }));
    });
    this.querySelector('#screenshot').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('take-screenshot', { bubbles: true }));
    });
    this.querySelector('#toggleTheme').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('toggle-theme', { bubbles: true }));
    });
  }
}

customElements.define('quick-tool', QuickTool);

