export class QuickTool extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    const wrapper = document.createElement('div');
    wrapper.setAttribute('class', 'flex space-x-2');
    wrapper.innerHTML = `
      <button id="addNote" class="px-3 py-1 bg-blue-500 text-white rounded">+ 笔记</button>
      <button id="screenshot" class="px-3 py-1 bg-green-500 text-white rounded">截图</button>
    `;
    shadow.appendChild(wrapper);
    this.shadowRoot.getElementById('addNote').addEventListener('click', () => this.dispatchEvent(new CustomEvent('add-note')));
    this.shadowRoot.getElementById('screenshot').addEventListener('click', () => this.dispatchEvent(new CustomEvent('take-screenshot')));
  }
}

customElements.define('quick-tool', QuickTool);
