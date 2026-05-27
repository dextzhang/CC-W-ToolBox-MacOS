export class NoteCard extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    const wrapper = document.createElement('div');
    wrapper.setAttribute('class', 'p-4 bg-white rounded shadow');
    wrapper.innerHTML = `
      <h3 class="text-lg font-medium"></h3>
      <p class="mt-2 text-sm text-gray-600"></p>
    `;
    shadow.appendChild(wrapper);
  }

  set data({ title, content }) {
    const h3 = this.shadowRoot.querySelector('h3');
    const p = this.shadowRoot.querySelector('p');
    h3.textContent = title;
    // sanitize content to avoid XSS
    p.innerHTML = DOMPurify.sanitize(content);
  }
}

customElements.define('note-card', NoteCard);
