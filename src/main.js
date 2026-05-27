// Global State
let activeWindows = {};
let topZIndex = 100;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme
  const savedTheme = loadTheme();
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  // Update Clock
  updateClock();
  setInterval(updateClock, 1000);

  // Setup Dock Events
  document.querySelectorAll('.dock-item').forEach(item => {
    item.addEventListener('click', () => {
      const windowId = item.getAttribute('data-window-id');
      const title = item.getAttribute('data-title');
      const emoji = item.getAttribute('data-emoji');
      
      let renderFn;
      switch(windowId) {
        case 'launchpad-window': renderFn = renderLaunchpadTool; break;
        case 'notes-window': renderFn = renderNotesTool; break;
        case 'todo-window': renderFn = renderTodoTool; break;
        case 'pomodoro-window': renderFn = renderPomodoroTool; break;
        case 'calendar-window': renderFn = renderCalendarTool; break;
        case 'clipboard-window': renderFn = renderClipboardTool; break;
        case 'shortcuts-window': renderFn = renderShortcutsTool; break;
      }
      
      if (renderFn) {
        openWindow(windowId, title, emoji, renderFn);
      }
    });
  });

  // Bind Global Event Listeners (from components / controls)
  document.addEventListener('add-note', () => {
    openWindow('notes-window', '笔记本', '📝', renderNotesTool);
    setTimeout(() => {
      const addNoteBtn = document.querySelector('#notes-window #add-note');
      if (addNoteBtn) addNoteBtn.click();
    }, 150);
  });

  document.addEventListener('take-screenshot', async () => {
    try {
      if (typeof html2canvas === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
        document.head.appendChild(script);
        await new Promise(resolve => script.onload = resolve);
      }
      
      const screenshotBtn = document.querySelector('.dock-item[data-window-id="screenshot-action"]');
      if (screenshotBtn) screenshotBtn.classList.add('running');
      
      html2canvas(document.body).then(canvas => {
        const link = document.createElement('a');
        link.download = 'macos-toolbox-screenshot.png';
        link.href = canvas.toDataURL();
        link.click();
        
        setTimeout(() => {
          if (screenshotBtn) screenshotBtn.classList.remove('running');
        }, 1000);
      });
    } catch (err) {
      console.error('Screenshot failed', err);
    }
  });

  document.addEventListener('toggle-theme', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    saveTheme(newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  });

  // Open Notes tool by default to showcase landing state
  openWindow('notes-window', '笔记本', '📝', renderNotesTool);
});

// Update System Menu Clock
function updateClock() {
  const timeEl = document.getElementById('menu-time');
  if (timeEl) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('zh-CN', { weekday: 'short', month: 'short', day: 'numeric' });
    const options = { hour: '2-digit', minute: '2-digit', hour12: false };
    const timeStr = now.toLocaleTimeString('zh-CN', options);
    timeEl.textContent = `${dateStr}  ${timeStr}`;
  }
}

// Window Management
function bringToFront(windowEl) {
  topZIndex++;
  windowEl.style.zIndex = topZIndex;
  document.querySelectorAll('.mac-window').forEach(w => w.classList.remove('focused'));
  windowEl.classList.add('focused');
}

function closeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (win) {
    win.classList.remove('active-win');
    const dockIcon = document.querySelector(`.dock-item[data-window-id="${windowId}"]`);
    if (dockIcon) dockIcon.classList.remove('running');
  }
}

function openWindow(windowId, title, emoji, renderFn) {
  let win = document.getElementById(windowId);
  
  if (!win) {
    const activeCount = Object.keys(activeWindows).length;
    win = document.createElement('div');
    win.id = windowId;
    win.className = 'mac-window';
    // Offset window placement cascade style
    win.style.left = `${60 + (activeCount % 5) * 30}px`;
    win.style.top = `${60 + (activeCount % 5) * 35}px`;
    
    win.innerHTML = `
      <div class="mac-window-titlebar">
        <div class="mac-window-controls">
          <button class="mac-window-btn close-btn" onclick="closeWindow('${windowId}')"></button>
          <button class="mac-window-btn min-btn" onclick="closeWindow('${windowId}')"></button>
          <button class="mac-window-btn max-btn" onclick="maximizeWindow('${windowId}')"></button>
        </div>
        <div class="mac-window-title">${emoji} ${title}</div>
        <div style="width: 52px;"></div>
      </div>
      <div class="mac-window-content style-scrollbar"></div>
    `;
    
    document.getElementById('desktop').appendChild(win);
    activeWindows[windowId] = win;
    
    // Setup drag logic
    const titleBar = win.querySelector('.mac-window-titlebar');
    makeDraggable(win, titleBar);
    
    // Focus bindings
    win.addEventListener('mousedown', () => bringToFront(win));
  }
  
  win.classList.add('active-win');
  bringToFront(win);
  
  const dockIcon = document.querySelector(`.dock-item[data-window-id="${windowId}"]`);
  if (dockIcon) dockIcon.classList.add('running');
  
  // Render tool content
  const contentEl = win.querySelector('.mac-window-content');
  renderFn(contentEl);
}

function maximizeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;
  
  if (win.style.width === '100vw' && win.style.height === 'calc(100vh - 24px)') {
    // Restore
    win.style.width = '650px';
    win.style.height = '450px';
    win.style.left = '100px';
    win.style.top = '100px';
  } else {
    // Maximize
    win.style.width = '100vw';
    win.style.height = 'calc(100vh - 24px)';
    win.style.left = '0';
    win.style.top = '24px';
  }
}

// Window Dragging Logic
function makeDraggable(windowEl, titleBarEl) {
  let startX = 0, startY = 0, initialLeft = 0, initialTop = 0;
  let currentLeft = 0, currentTop = 0;
  let ticking = false;

  titleBarEl.onmousedown = dragMouseDown;

  function dragMouseDown(e) {
    e = e || window.event;
    if (e.target.closest('.mac-window-btn')) return;
    e.preventDefault();
    
    startX = e.clientX;
    startY = e.clientY;
    
    initialLeft = windowEl.offsetLeft;
    initialTop = windowEl.offsetTop;
    
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    bringToFront(windowEl);
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    
    currentLeft = initialLeft + deltaX;
    currentTop = initialTop + deltaY;
    
    if (currentTop < 24) currentTop = 24;
    
    if (!ticking) {
      window.requestAnimationFrame(updatePosition);
      ticking = true;
    }
  }

  function updatePosition() {
    windowEl.style.left = currentLeft + 'px';
    windowEl.style.top = currentTop + 'px';
    ticking = false;
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}


// Renderers: 1. Notes
function renderNotesTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">📝 笔记本</h2>
        <button id="add-note" class="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">+ 新建笔记</button>
      </div>
      <div id="notes-list" class="grid gap-4 grid-cols-1 sm:grid-cols-2 overflow-y-auto flex-1 pr-1 style-scrollbar"></div>
    </div>
  `;
  const notesList = container.querySelector('#notes-list');
  const load = () => {
    const notes = loadNotes();
    notesList.innerHTML = '';
    if (notes.length === 0) {
      notesList.innerHTML = `
        <div class="col-span-2 py-12 text-center text-gray-400 text-xs">
          没有笔记，点击右上角“新建笔记”创建一个吧
        </div>
      `;
      return;
    }
    notes.forEach((n, idx) => {
      const card = document.createElement('note-card');
      card.data = n;
      card.addEventListener('edit-note', () => {
        const newTitle = prompt('编辑笔记标题', n.title);
        const newContent = prompt('编辑笔记内容', n.content);
        if (newTitle !== null && newContent !== null) {
          notes[idx] = { title: newTitle, content: newContent };
          saveNotes(notes);
          load();
        }
      });
      card.addEventListener('delete-note', () => {
        if (confirm('确定要删除这条笔记吗？')) {
          notes.splice(idx, 1);
          saveNotes(notes);
          load();
        }
      });
      notesList.appendChild(card);
    });
  };
  
  load();
  container.querySelector('#add-note').onclick = () => {
    const title = prompt('新笔记标题');
    if (!title) return;
    const content = prompt('新笔记内容（支持换行）');
    if (content === null) return;
    const notes = loadNotes();
    notes.push({ title, content });
    saveNotes(notes);
    load();
  };
}

// Renderers: 2. Todo
function renderTodoTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">✅ 提醒事项</h2>
      </div>
      <div class="flex gap-2 mb-4">
        <input id="new-todo" type="text" placeholder="添加新任务..." class="flex-1 px-3 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
        <button id="add-todo" class="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">添加</button>
      </div>
      <ul id="todo-list" class="space-y-2 overflow-y-auto flex-1 style-scrollbar pr-1"></ul>
    </div>
  `;
  const listEl = container.querySelector('#todo-list');
  const inputEl = container.querySelector('#new-todo');
  const load = () => {
    const todos = JSON.parse(localStorage.getItem('cc2toolbox_todos') || '[]');
    listEl.innerHTML = '';
    if (todos.length === 0) {
      listEl.innerHTML = `<li class="text-center text-gray-400 py-12 text-xs">空空如也，添加点什么吧</li>`;
      return;
    }
    todos.forEach((t, idx) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between p-2.5 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg hover:bg-white/90 dark:hover:bg-black/40 transition cursor-pointer';
      
      const left = document.createElement('div');
      left.className = 'flex items-center space-x-2.5';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = t.done;
      checkbox.className = 'rounded text-blue-500 border-gray-300 focus:ring-blue-500 w-4 h-4 cursor-pointer';
      checkbox.onclick = (e) => {
        e.stopPropagation();
        t.done = checkbox.checked;
        localStorage.setItem('cc2toolbox_todos', JSON.stringify(todos));
        load();
      };
      
      const text = document.createElement('span');
      text.textContent = t.text;
      text.className = `text-xs text-gray-700 dark:text-gray-250 ${t.done ? 'line-through text-gray-400 dark:text-gray-500' : ''}`;
      
      left.appendChild(checkbox);
      left.appendChild(text);
      
      const del = document.createElement('button');
      del.innerHTML = '✖';
      del.className = 'text-xs text-red-400 hover:text-red-600 transition px-2 py-1';
      del.onclick = (e) => {
        e.stopPropagation();
        todos.splice(idx, 1);
        localStorage.setItem('cc2toolbox_todos', JSON.stringify(todos));
        load();
      };
      
      li.appendChild(left);
      li.appendChild(del);
      li.onclick = () => {
        t.done = !t.done;
        localStorage.setItem('cc2toolbox_todos', JSON.stringify(todos));
        load();
      };
      
      listEl.appendChild(li);
    });
  };
  
  load();
  container.querySelector('#add-todo').onclick = () => {
    const text = inputEl.value.trim();
    if (!text) return;
    const todos = JSON.parse(localStorage.getItem('cc2toolbox_todos') || '[]');
    todos.push({ text, done: false });
    localStorage.setItem('cc2toolbox_todos', JSON.stringify(todos));
    inputEl.value = '';
    load();
  };
  inputEl.onkeydown = (e) => {
    if (e.key === 'Enter') {
      container.querySelector('#add-todo').click();
    }
  };
}

// Renderers: 3. Pomodoro
function renderPomodoroTool(container) {
  container.innerHTML = `
    <div class="flex flex-col items-center justify-center h-full py-4">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100 mb-6">⏱️ 番茄计时器</h2>
      <div class="relative w-40 h-40 flex items-center justify-center rounded-full border-4 border-blue-500/20 dark:border-blue-500/10 mb-6 bg-white/20 dark:bg-black/20 backdrop-blur-md">
        <div id="timer" class="text-3xl font-bold font-mono text-gray-800 dark:text-white">25:00</div>
      </div>
      <div class="flex gap-4">
        <button id="start" class="px-5 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-xs font-semibold shadow-sm transition">开始</button>
        <button id="reset" class="px-5 py-1.5 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-full text-xs font-semibold shadow-sm transition">重置</button>
      </div>
    </div>
  `;
  
  let remaining = 25 * 60;
  let interval = null;
  const timerEl = container.querySelector('#timer');
  const startBtn = container.querySelector('#start');
  
  const update = () => {
    const m = String(Math.floor(remaining / 60)).padStart(2, '0');
    const s = String(remaining % 60).padStart(2, '0');
    timerEl.textContent = `${m}:${s}`;
  };
  
  startBtn.onclick = () => {
    if (interval) {
      clearInterval(interval);
      interval = null;
      startBtn.textContent = '开始';
      startBtn.className = startBtn.className.replace('bg-orange-500', 'bg-blue-500').replace('hover:bg-orange-600', 'hover:bg-blue-600');
    } else {
      startBtn.textContent = '暂停';
      startBtn.className = startBtn.className.replace('bg-blue-500', 'bg-orange-500').replace('hover:bg-blue-600', 'hover:bg-orange-600');
      interval = setInterval(() => {
        if (remaining <= 0) {
          clearInterval(interval);
          interval = null;
          startBtn.textContent = '开始';
          alert('番茄钟计时结束，可以起来活动一下！');
          remaining = 25 * 60;
          update();
          return;
        }
        remaining--;
        update();
      }, 1000);
    }
  };
  
  container.querySelector('#reset').onclick = () => {
    clearInterval(interval);
    interval = null;
    remaining = 25 * 60;
    startBtn.textContent = '开始';
    startBtn.className = 'px-5 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-xs font-semibold shadow-sm transition';
    update();
  };
  
  update();
}

// Renderers: 4. Calendar
function renderCalendarTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full justify-between">
      <div id="calendar" class="w-full"></div>
    </div>
  `;
  const calEl = container.querySelector('#calendar');
  let current = new Date();
  const render = () => {
    const year = current.getFullYear();
    const month = current.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let html = `<div class="flex justify-between items-center mb-4">` +
      `<button id="prev" class="p-1 hover:bg-gray-250 dark:hover:bg-gray-800 rounded transition text-xs font-semibold">◀</button>` +
      `<span class="text-sm font-bold text-gray-850 dark:text-gray-100">${year}年 ${month + 1}月</span>` +
      `<button id="next" class="p-1 hover:bg-gray-255 dark:hover:bg-gray-800 rounded transition text-xs font-semibold">▶</button>` +
      `</div>`;
    html += `<table class="w-full text-center text-xs">`;
    const week = ['日','一','二','三','四','五','六'];
    html += '<thead class="text-gray-400 font-medium"><tr>' + week.map(d => `<th class="pb-2">${d}</th>`).join('') + '</tr></thead><tbody class="text-gray-700 dark:text-gray-300">';
    
    html += '<tr>';
    for(let i=0; i<firstDay; i++) html += '<td></td>';
    
    const today = new Date();
    for(let d=1; d<=daysInMonth; d++) {
      if ((firstDay + d - 1) % 7 === 0 && d !== 1) html += '</tr><tr>';
      
      const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
      const activeClass = isToday 
        ? 'bg-blue-500 text-white font-bold rounded-full shadow-sm' 
        : 'hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full';
        
      html += `<td class="p-1.5"><div class="w-7 h-7 flex items-center justify-center cursor-pointer transition ${activeClass}">${d}</div></td>`;
    }
    html += '</tr></tbody></table>';
    calEl.innerHTML = html;
    
    container.querySelector('#prev').onclick = () => { current.setMonth(current.getMonth() - 1); render(); };
    container.querySelector('#next').onclick = () => { current.setMonth(current.getMonth() + 1); render(); };
  };
  render();
}

// Renderers: 5. Clipboard
function renderClipboardTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full">
      <div class="flex justify-between items-center mb-3">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">📋 剪切板历史 (最多10条)</h2>
        <button id="clear-clip" class="px-2.5 py-1 bg-red-100 dark:bg-red-950 text-red-650 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900 rounded text-xs transition">清空</button>
      </div>
      <p class="text-xxs text-gray-400 mb-3">当页面获取焦点时，系统会尝试自动读取并保存剪贴板历史（浏览器安全要求点击授权或再次聚焦页面）。</p>
      <ul id="clip-list" class="space-y-2 overflow-y-auto flex-1 style-scrollbar pr-1"></ul>
    </div>
  `;
  const list = container.querySelector('#clip-list');
  const clearBtn = container.querySelector('#clear-clip');
  
  const load = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          let history = JSON.parse(localStorage.getItem('cc2toolbox_clipboard') || '[]');
          if (!history.includes(text)) {
            history.unshift(text);
            history = history.slice(0, 10);
            localStorage.setItem('cc2toolbox_clipboard', JSON.stringify(history));
          }
        }
      }
    } catch(e) {
      // Fail silently (normal behavior when page is out of focus or user denied clip read)
    }
    
    const history = JSON.parse(localStorage.getItem('cc2toolbox_clipboard') || '[]');
    list.innerHTML = '';
    if (history.length === 0) {
      list.innerHTML = `<li class="text-center text-gray-400 py-12 text-xs">暂无剪贴板内容</li>`;
      return;
    }
    
    history.forEach((t, idx) => {
      const li = document.createElement('li');
      li.className = 'p-2.5 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg hover:bg-white/80 dark:hover:bg-black/35 transition cursor-pointer flex items-center justify-between';
      
      const textSpan = document.createElement('span');
      textSpan.className = 'text-xs text-gray-700 dark:text-gray-300 truncate flex-1 mr-4';
      textSpan.textContent = t;
      
      const copyBtn = document.createElement('button');
      copyBtn.textContent = '复制';
      copyBtn.className = 'text-xxs px-2.5 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 rounded hover:bg-blue-200 transition';
      copyBtn.onclick = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(t);
        alert('已成功复制！');
      };
      
      li.appendChild(textSpan);
      li.appendChild(copyBtn);
      li.onclick = () => {
        navigator.clipboard.writeText(t);
        alert('已成功复制！');
      };
      list.appendChild(li);
    });
  };
  
  clearBtn.onclick = () => {
    localStorage.setItem('cc2toolbox_clipboard', '[]');
    load();
  };
  
  load();
  
  // Refresh clipboard every 3s
  const interval = setInterval(load, 3000);
  
  // Clean interval if container leaves DOM
  const observer = new MutationObserver(() => {
    if (!document.body.contains(container)) {
      clearInterval(interval);
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// Renderers: 6. Shortcuts
function renderShortcutsTool(container) {
  const links = [
    { name: 'Google', url: 'https://www.google.com', desc: '全球网络搜索引擎', emoji: '🔍' },
    { name: 'GitHub', url: 'https://github.com', desc: '软件开发与代码托管平台', emoji: '🐙' },
    { name: 'Claude', url: 'https://claude.ai', desc: '新一代人工智能助手', emoji: '🤖' },
    { name: 'Tailwind CSS', url: 'https://tailwindcss.com', desc: '组件化 CSS 排版文档', emoji: '🎨' },
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org', desc: 'Web 技术权威文档', emoji: '📖' },
    { name: 'Bilibili', url: 'https://www.bilibili.com', desc: '弹幕视频播放与创作平台', emoji: '📺' }
  ];
  
  container.innerHTML = `
    <div class="flex flex-col h-full">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100 mb-4">🔗 常用导航</h2>
      <div class="grid grid-cols-2 gap-3 overflow-y-auto flex-1 pr-1 style-scrollbar">
        ${links.map(l => `
          <a href="${l.url}" target="_blank" class="p-3 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-xl hover:bg-white dark:hover:bg-black/45 hover:shadow-sm transition flex items-center space-x-3 group">
            <div class="text-2.5xl p-1 bg-white/80 dark:bg-black/30 rounded-lg shadow-xxs">${l.emoji}</div>
            <div class="overflow-hidden">
              <div class="text-xs font-semibold text-gray-800 dark:text-gray-200 group-hover:text-blue-500 transition">${l.name}</div>
              <div class="text-xxs text-gray-400 dark:text-gray-500 truncate mt-0.5">${l.desc}</div>
            </div>
          </a>
        `).join('')}
      </div>
    </div>
  `;
}

// Renderers: 7. Launchpad
function renderLaunchpadTool(container) {
  const apps = [
    { id: 'notes-window', title: '笔记本', emoji: '📝', gradient: 'from-amber-500 to-yellow-350', renderFn: 'renderNotesTool' },
    { id: 'todo-window', title: '提醒事项', emoji: '✅', gradient: 'from-sky-450 to-blue-500', renderFn: 'renderTodoTool' },
    { id: 'pomodoro-window', title: '番茄计时', emoji: '⏱️', gradient: 'from-rose-500 to-orange-400', renderFn: 'renderPomodoroTool' },
    { id: 'calendar-window', title: '日历', emoji: '📅', gradient: 'from-red-505 to-rose-450', renderFn: 'renderCalendarTool' },
    { id: 'clipboard-window', title: '剪贴板', emoji: '📋', gradient: 'from-emerald-500 to-teal-400', renderFn: 'renderClipboardTool' },
    { id: 'shortcuts-window', title: '常用导航', emoji: '🔗', gradient: 'from-cyan-500 to-blue-450', renderFn: 'renderShortcutsTool' },
    { id: 'password-gen-window', title: '密保助手', emoji: '🔑', gradient: 'from-slate-600 to-gray-400', renderFn: 'renderPasswordGenTool' },
    { id: 'converter-window', title: '进制换算', emoji: '🧮', gradient: 'from-amber-600 to-orange-400', renderFn: 'renderConverterTool' },
    { id: 'counter-window', title: '字数统计', emoji: '✍️', gradient: 'from-emerald-600 to-green-400', renderFn: 'renderCounterTool' },
    { id: 'json-window', title: 'JSON 解析', emoji: '🌐', gradient: 'from-cyan-600 to-teal-500', renderFn: 'renderJsonTool' },
    { id: 'coder-window', title: '编解码器', emoji: '🛠️', gradient: 'from-blue-700 to-indigo-500', renderFn: 'renderCoderTool' },
    { id: 'color-window', title: '调色配调', emoji: '🎨', gradient: 'from-pink-500 via-red-400 to-yellow-300', renderFn: 'renderColorTool' },
    { id: 'days-matter-window', title: '倒数纪念', emoji: '⏳', gradient: 'from-fuchsia-600 to-pink-400', renderFn: 'renderDaysMatterTool' },
    { id: 'ambient-window', title: '白噪音', emoji: '🌧️', gradient: 'from-indigo-500 to-sky-450', renderFn: 'renderAmbientTool' },
    { id: 'scratchpad-window', title: '手写涂鸦', emoji: '🖌️', gradient: 'from-purple-500 to-pink-400', renderFn: 'renderScratchpadTool' },
    { id: 'network-window', title: '网络状态', emoji: '🔌', gradient: 'from-teal-650 to-emerald-450', renderFn: 'renderNetworkTool' }
  ];

  container.innerHTML = `
    <div class="flex flex-col h-full font-sans">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100 mb-5 font-display">🚀 启动台 Applications</h2>
      <div class="grid grid-cols-4 gap-6 overflow-y-auto flex-1 pr-1 style-scrollbar text-center py-2">
        ${apps.map(app => `
          <div class="flex flex-col items-center justify-center p-2 rounded-2xl hover:bg-white/45 dark:hover:bg-black/35 hover:shadow-xs transition duration-200 cursor-pointer group" onclick="closeWindow('launchpad-window'); openWindow('${app.id}', '${app.title}', '${app.emoji}', window['${app.renderFn}']);">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-tr ${app.gradient} text-white shadow-md flex items-center justify-center text-2xl transition duration-200 group-hover:scale-105 group-hover:shadow-lg">${app.emoji}</div>
            <div class="text-xxs font-semibold text-gray-700 dark:text-gray-250 truncate w-full mt-2 font-sans">${app.title}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Renderers: 8. Password Generator
function renderPasswordGenTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🔑 随机密码与 UUID 生成器</h2>
      
      <div class="p-3 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg space-y-3">
        <div>
          <label class="text-xxs text-gray-400 block mb-1">密码长度: <span id="pwd-len-val" class="font-bold">16</span> 位</label>
          <input id="pwd-length" type="range" min="6" max="32" value="16" class="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" />
        </div>
        
        <div class="grid grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300">
          <label class="flex items-center space-x-2 cursor-pointer">
            <input type="checkbox" id="pwd-upper" checked class="rounded text-blue-500 border-gray-300 w-4 h-4" />
            <span>大写字母 (A-Z)</span>
          </label>
          <label class="flex items-center space-x-2 cursor-pointer">
            <input type="checkbox" id="pwd-lower" checked class="rounded text-blue-500 border-gray-300 w-4 h-4" />
            <span>小写字母 (a-z)</span>
          </label>
          <label class="flex items-center space-x-2 cursor-pointer">
            <input type="checkbox" id="pwd-nums" checked class="rounded text-blue-500 border-gray-300 w-4 h-4" />
            <span>数字 (0-9)</span>
          </label>
          <label class="flex items-center space-x-2 cursor-pointer">
            <input type="checkbox" id="pwd-symbols" checked class="rounded text-blue-500 border-gray-300 w-4 h-4" />
            <span>特殊符号</span>
          </label>
        </div>
      </div>
      
      <div class="flex gap-2">
        <button id="gen-pwd-btn" class="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">生成密码</button>
        <button id="gen-uuid-btn" class="flex-1 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">生成 UUID</button>
      </div>

      <div class="relative">
        <textarea id="pwd-output" readonly class="w-full h-16 p-2.5 border border-gray-200/85 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs font-mono outline-none resize-none dark:text-white" placeholder="生成的密码将显示在这里..."></textarea>
        <button id="copy-pwd-btn" class="absolute bottom-2 right-2 px-2.5 py-1 bg-gray-200/80 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-650 text-gray-700 dark:text-gray-200 rounded text-xxs font-semibold transition">复制</button>
      </div>
    </div>
  `;

  const lenSlider = container.querySelector('#pwd-length');
  const lenVal = container.querySelector('#pwd-len-val');
  lenSlider.oninput = () => lenVal.textContent = lenSlider.value;

  const output = container.querySelector('#pwd-output');

  container.querySelector('#gen-pwd-btn').onclick = () => {
    const len = parseInt(lenSlider.value);
    const upper = container.querySelector('#pwd-upper').checked;
    const lower = container.querySelector('#pwd-lower').checked;
    const nums = container.querySelector('#pwd-nums').checked;
    const symbols = container.querySelector('#pwd-symbols').checked;

    let chars = '';
    if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (nums) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!chars) {
      output.value = '错误：请至少选择一种字符类型！';
      return;
    }

    let result = '';
    for (let i = 0; i < len; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    output.value = result;
  };

  container.querySelector('#gen-uuid-btn').onclick = () => {
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    output.value = uuid;
  };

  container.querySelector('#copy-pwd-btn').onclick = () => {
    if (!output.value) return;
    navigator.clipboard.writeText(output.value);
    alert('已复制到剪贴板！');
  };
}

// Renderers: 9. Converter
function renderConverterTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🧮 进制与单位换算器</h2>
      
      <div class="space-y-2">
        <div class="text-xs font-bold text-gray-400">进制换算 (在任意框中输入)</div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">10 进制 (Dec)</label>
            <input type="text" id="base-10" class="w-full px-2.5 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">16 进制 (Hex)</label>
            <input type="text" id="base-16" class="w-full px-2.5 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">2 进制 (Bin)</label>
            <input type="text" id="base-2" class="w-full px-2.5 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">8 进制 (Oct)</label>
            <input type="text" id="base-8" class="w-full px-2.5 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
          </div>
        </div>
      </div>
      
      <hr class="border-gray-200 dark:border-gray-800 my-1" />
      
      <div class="space-y-2">
        <div class="text-xs font-bold text-gray-400">存储单位换算 (输入字节数)</div>
        <div class="grid grid-cols-2 gap-2">
          <div class="col-span-2">
            <label class="text-xxs text-gray-400 block mb-0.5">字节 (Bytes)</label>
            <input type="number" id="unit-bytes" class="w-full px-2.5 py-1.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 dark:text-white" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">KB</label>
            <input type="text" id="unit-kb" readonly class="w-full px-2.5 py-1.5 bg-white/20 dark:bg-black/10 text-gray-500 dark:text-gray-400 rounded-lg text-xs border border-gray-250/20" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">MB</label>
            <input type="text" id="unit-mb" readonly class="w-full px-2.5 py-1.5 bg-white/20 dark:bg-black/10 text-gray-500 dark:text-gray-400 rounded-lg text-xs border border-gray-250/20" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">GB</label>
            <input type="text" id="unit-gb" readonly class="w-full px-2.5 py-1.5 bg-white/20 dark:bg-black/10 text-gray-500 dark:text-gray-400 rounded-lg text-xs border border-gray-250/20" />
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-0.5">TB</label>
            <input type="text" id="unit-tb" readonly class="w-full px-2.5 py-1.5 bg-white/20 dark:bg-black/10 text-gray-500 dark:text-gray-400 rounded-lg text-xs border border-gray-250/20" />
          </div>
        </div>
      </div>
    </div>
  `;

  const b2 = container.querySelector('#base-2');
  const b8 = container.querySelector('#base-8');
  const b10 = container.querySelector('#base-10');
  const b16 = container.querySelector('#base-16');

  const updateBases = (val, fromBase) => {
    if (val === '') {
      b2.value = ''; b8.value = ''; b10.value = ''; b16.value = '';
      return;
    }
    try {
      const num = parseInt(val, fromBase);
      if (isNaN(num)) return;
      if (fromBase !== 2) b2.value = num.toString(2);
      if (fromBase !== 8) b8.value = num.toString(8);
      if (fromBase !== 10) b10.value = num.toString(10);
      if (fromBase !== 16) b16.value = num.toString(16).toUpperCase();
    } catch(e) {}
  };

  b2.oninput = () => updateBases(b2.value, 2);
  b8.oninput = () => updateBases(b8.value, 8);
  b10.oninput = () => updateBases(b10.value, 10);
  b16.oninput = () => updateBases(b16.value, 16);

  const bytesInput = container.querySelector('#unit-bytes');
  const kbVal = container.querySelector('#unit-kb');
  const mbVal = container.querySelector('#unit-mb');
  const gbVal = container.querySelector('#unit-gb');
  const tbVal = container.querySelector('#unit-tb');

  bytesInput.oninput = () => {
    const bytes = parseFloat(bytesInput.value);
    if (isNaN(bytes) || bytes === '') {
      kbVal.value = ''; mbVal.value = ''; gbVal.value = ''; tbVal.value = '';
      return;
    }
    kbVal.value = (bytes / 1024).toFixed(3);
    mbVal.value = (bytes / Math.pow(1024, 2)).toFixed(6);
    gbVal.value = (bytes / Math.pow(1024, 3)).toFixed(9);
    tbVal.value = (bytes / Math.pow(1024, 4)).toFixed(12);
  };
}

// Renderers: 10. Counter
function renderCounterTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">✍️ 字数统计与分析</h2>
      <textarea id="text-input" class="w-full flex-1 p-2.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 resize-none dark:text-white style-scrollbar" placeholder="在此粘贴或输入需要统计的文本..."></textarea>
      
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">总字数(含空格)</div>
          <div id="stat-total" class="text-xs font-bold text-gray-700 dark:text-gray-205">0</div>
        </div>
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">字符数(无空格)</div>
          <div id="stat-nospace" class="text-xs font-bold text-gray-700 dark:text-gray-205">0</div>
        </div>
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">中文汉字</div>
          <div id="stat-cn" class="text-xs font-bold text-gray-700 dark:text-gray-205">0</div>
        </div>
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">英文单词</div>
          <div id="stat-en" class="text-xs font-bold text-gray-700 dark:text-gray-205">0</div>
        </div>
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">数字个数</div>
          <div id="stat-num" class="text-xs font-bold text-gray-700 dark:text-gray-205">0</div>
        </div>
        <div class="p-2 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-lg">
          <div class="text-xxs text-gray-400">段落 / 行数</div>
          <div id="stat-lines" class="text-xs font-bold text-gray-700 dark:text-gray-205">0 / 0</div>
        </div>
      </div>
      
      <button id="clear-text-btn" class="w-full py-1.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-650 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold shadow-sm transition">清空文本</button>
    </div>
  `;

  const input = container.querySelector('#text-input');
  const tTotal = container.querySelector('#stat-total');
  const tNoSpace = container.querySelector('#stat-nospace');
  const tCn = container.querySelector('#stat-cn');
  const tEn = container.querySelector('#stat-en');
  const tNum = container.querySelector('#stat-num');
  const tLines = container.querySelector('#stat-lines');

  input.oninput = () => {
    const text = input.value;
    tTotal.textContent = text.length;
    tNoSpace.textContent = text.replace(/\s/g, '').length;
    
    const cnMatches = text.match(/[\u4e00-\u9fa5]/g);
    tCn.textContent = cnMatches ? cnMatches.length : 0;
    
    const enMatches = text.match(/[a-zA-Z]+/g);
    tEn.textContent = enMatches ? enMatches.length : 0;
    
    const numMatches = text.match(/[0-9]/g);
    tNum.textContent = numMatches ? numMatches.length : 0;
    
    const lines = text ? text.split('\n').length : 0;
    const paras = text ? text.split('\n').filter(p => p.trim() !== '').length : 0;
    tLines.textContent = `${paras} / ${lines}`;
  };

  container.querySelector('#clear-text-btn').onclick = () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
  };
}

// Renderers: 11. JSON Parser
function renderJsonTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <div class="flex justify-between items-center">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🌐 JSON 格式化与解析</h2>
        <div class="flex space-x-1">
          <button id="json-format" class="px-2.5 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs transition font-semibold">格式化</button>
          <button id="json-minify" class="px-2.5 py-1 bg-purple-500 hover:bg-purple-600 text-white rounded text-xs transition font-semibold">压缩</button>
          <button id="json-clear" class="px-2.5 py-1 bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-650 hover:bg-gray-300 text-gray-750 dark:text-gray-200 rounded text-xs transition font-semibold">清空</button>
        </div>
      </div>
      
      <div class="grid grid-cols-2 gap-3 flex-1 overflow-hidden">
        <textarea id="json-input" class="p-2.5 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs font-mono outline-none resize-none dark:text-white style-scrollbar" placeholder="在此粘贴原始 JSON..."></textarea>
        <textarea id="json-output" readonly class="p-2.5 border border-gray-200/85 dark:border-gray-700/85 bg-white/70 dark:bg-black/35 rounded-lg text-xs font-mono outline-none resize-none dark:text-white style-scrollbar" placeholder="结果展示..."></textarea>
      </div>
      
      <div id="json-alert" class="text-xxs px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 border border-gray-200/30 dark:border-gray-800/30 font-mono">状态: 等待输入 JSON</div>
    </div>
  `;

  const input = container.querySelector('#json-input');
  const output = container.querySelector('#json-output');
  const alertEl = container.querySelector('#json-alert');

  container.querySelector('#json-format').onclick = () => {
    const raw = input.value.trim();
    if (!raw) return;
    try {
      const obj = JSON.parse(raw);
      output.value = JSON.stringify(obj, null, 2);
      alertEl.className = 'text-xxs px-3 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/20 dark:text-green-300 dark:border-green-800/30 font-mono';
      alertEl.textContent = '状态: 解析成功！JSON 有效';
    } catch(e) {
      output.value = '';
      alertEl.className = 'text-xxs px-3 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-800/30 font-mono';
      alertEl.textContent = `解析失败: ${e.message}`;
    }
  };

  container.querySelector('#json-minify').onclick = () => {
    const raw = input.value.trim();
    if (!raw) return;
    try {
      const obj = JSON.parse(raw);
      output.value = JSON.stringify(obj);
      alertEl.className = 'text-xxs px-3 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/20 dark:text-green-300 dark:border-green-800/30 font-mono';
      alertEl.textContent = '状态: 压缩成功！';
    } catch(e) {
      output.value = '';
      alertEl.className = 'text-xxs px-3 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-800/30 font-mono';
      alertEl.textContent = `解析失败: ${e.message}`;
    }
  };

  container.querySelector('#json-clear').onclick = () => {
    input.value = '';
    output.value = '';
    alertEl.className = 'text-xxs px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 border border-gray-200/30 dark:border-gray-800/30 font-mono';
    alertEl.textContent = '状态: 等待输入 JSON';
  };
}

// Renderers: 12. Coder Tool
function renderCoderTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🛠️ Base64 / URL 编解码器</h2>
      
      <div class="grid grid-cols-2 gap-3 flex-1 overflow-hidden">
        <div class="flex flex-col space-y-1">
          <label class="text-xxs text-gray-400">输入 (Input)</label>
          <textarea id="coder-in" class="w-full flex-1 p-2 border border-gray-200/80 dark:border-gray-700/85 bg-white/70 dark:bg-black/30 rounded-lg text-xs outline-none focus:border-blue-500 resize-none dark:text-white style-scrollbar" placeholder="在此输入需要转换的字符串..."></textarea>
        </div>
        <div class="flex flex-col space-y-1">
          <label class="text-xxs text-gray-400">输出 (Output)</label>
          <textarea id="coder-out" readonly class="w-full flex-1 p-2 border border-gray-200/85 dark:border-gray-700/85 bg-white/70 dark:bg-black/35 rounded-lg text-xs font-mono outline-none resize-none dark:text-white style-scrollbar" placeholder="编解码结果将在此处生成..."></textarea>
        </div>
      </div>
      
      <div class="grid grid-cols-4 gap-2">
        <button id="btn-b64-enc" class="py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold transition">B64 编码</button>
        <button id="btn-b64-dec" class="py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold transition">B64 解码</button>
        <button id="btn-url-enc" class="py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded text-xs font-semibold transition">URL 编码</button>
        <button id="btn-url-dec" class="py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded text-xs font-semibold transition">URL 解码</button>
      </div>
      
      <button id="copy-coder-btn" class="w-full py-1.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-650 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold shadow-sm transition">复制输出结果</button>
    </div>
  `;

  const input = container.querySelector('#coder-in');
  const output = container.querySelector('#coder-out');

  container.querySelector('#btn-b64-enc').onclick = () => {
    try {
      output.value = btoa(unescape(encodeURIComponent(input.value)));
    } catch(e) { output.value = `编码错误: ${e.message}`; }
  };

  container.querySelector('#btn-b64-dec').onclick = () => {
    try {
      output.value = decodeURIComponent(escape(atob(input.value)));
    } catch(e) { output.value = `解码错误: ${e.message}`; }
  };

  container.querySelector('#btn-url-enc').onclick = () => {
    output.value = encodeURIComponent(input.value);
  };

  container.querySelector('#btn-url-dec').onclick = () => {
    try {
      output.value = decodeURIComponent(input.value);
    } catch(e) { output.value = `解码错误: ${e.message}`; }
  };

  container.querySelector('#copy-coder-btn').onclick = () => {
    if (!output.value) return;
    navigator.clipboard.writeText(output.value);
    alert('已复制到剪贴板！');
  };
}

// Renderers: 13. Color Picker
function renderColorTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-4">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🎨 调色板与色彩转换器</h2>
      
      <div class="flex gap-4 items-center">
        <input type="color" id="color-picker" value="#0070f3" class="w-16 h-16 rounded-xl border border-gray-200 dark:border-gray-800 cursor-pointer bg-transparent p-0" />
        <div class="flex-1 grid grid-cols-1 gap-2">
          <div class="flex items-center space-x-2">
            <span class="text-xxs text-gray-400 w-8">HEX</span>
            <input type="text" id="color-hex" readonly class="flex-1 px-2.5 py-1 bg-white/70 dark:bg-black/30 border border-gray-200 dark:border-gray-800 rounded text-xs dark:text-white" />
            <button id="copy-hex" class="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-xxs font-bold rounded transition">复制</button>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xxs text-gray-400 w-8">RGB</span>
            <input type="text" id="color-rgb" readonly class="flex-1 px-2.5 py-1 bg-white/70 dark:bg-black/30 border border-gray-200 dark:border-gray-800 rounded text-xs dark:text-white" />
            <button id="copy-rgb" class="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-xxs font-bold rounded transition">复制</button>
          </div>
        </div>
      </div>
      
      <div class="space-y-2">
        <div class="text-xs font-bold text-gray-500">搭配色推荐 (点击应用)</div>
        <div class="grid grid-cols-4 gap-2 text-center" id="color-palette"></div>
      </div>
    </div>
  `;

  const picker = container.querySelector('#color-picker');
  const hexIn = container.querySelector('#color-hex');
  const rgbIn = container.querySelector('#color-rgb');
  const palette = container.querySelector('#color-palette');

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const updateColors = (hex) => {
    hexIn.value = hex.toUpperCase();
    const rgb = hexToRgb(hex);
    if (rgb) {
      rgbIn.value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      
      palette.innerHTML = '';
      const scales = [
        { name: '深色调', offset: -0.2 },
        { name: '原色', offset: 0 },
        { name: '浅色调', offset: 0.2 },
        { name: '高亮', offset: 0.4 }
      ];
      
      scales.forEach(sc => {
        let r = Math.min(255, Math.max(0, Math.floor(rgb.r + (sc.offset * 255))));
        let g = Math.min(255, Math.max(0, Math.floor(rgb.g + (sc.offset * 255))));
        let b = Math.min(255, Math.max(0, Math.floor(rgb.b + (sc.offset * 255))));
        
        const scaleHex = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        
        const el = document.createElement('div');
        el.className = 'p-2 border border-gray-200/50 dark:border-gray-800/30 rounded-lg flex flex-col items-center cursor-pointer hover:scale-105 transition';
        el.innerHTML = `
          <div class="w-8 h-8 rounded mb-1 border border-black/10" style="background-color: ${scaleHex};"></div>
          <span class="text-xxs text-gray-500 truncate w-full font-mono">${scaleHex.toUpperCase()}</span>
        `;
        el.onclick = () => {
          picker.value = scaleHex;
          updateColors(scaleHex);
        };
        palette.appendChild(el);
      });
    }
  };

  picker.oninput = () => updateColors(picker.value);
  updateColors(picker.value);

  container.querySelector('#copy-hex').onclick = () => {
    navigator.clipboard.writeText(hexIn.value);
    alert('HEX 颜色已复制！');
  };

  container.querySelector('#copy-rgb').onclick = () => {
    navigator.clipboard.writeText(rgbIn.value);
    alert('RGB 颜色已复制！');
  };
}

// Renderers: 14. Days Matter
function renderDaysMatterTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-4">
      <div class="flex justify-between items-center">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">⏳ 倒数纪念日</h2>
        <button id="add-day-btn" class="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">+ 添加纪念日</button>
      </div>
      <div id="days-list" class="space-y-2 overflow-y-auto flex-1 style-scrollbar pr-1"></div>
    </div>
  `;

  const listEl = container.querySelector('#days-list');
  const load = () => {
    const items = JSON.parse(localStorage.getItem('cc2toolbox_days') || '[]');
    listEl.innerHTML = '';
    
    if (items.length === 0) {
      listEl.innerHTML = `<div class="text-center text-gray-400 py-12 text-xs">暂无倒数日，点击右上角添加一个吧</div>`;
      return;
    }

    items.forEach((item, idx) => {
      const target = new Date(item.date);
      const today = new Date();
      
      target.setHours(0,0,0,0);
      today.setHours(0,0,0,0);
      
      const diffTime = target - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      const el = document.createElement('div');
      el.className = 'p-3 bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-gray-800/30 rounded-xl flex items-center justify-between shadow-xxs';
      
      let badge = '';
      if (diffDays === 0) {
        badge = `<div class="text-xs font-bold bg-green-500 text-white px-2 py-0.5 rounded">就是今天 🎉</div>`;
      } else if (diffDays > 0) {
        badge = `<div class="text-xs font-bold text-blue-500"><span class="text-lg">${diffDays}</span> 天后</div>`;
      } else {
        badge = `<div class="text-xs font-bold text-gray-400">已过去 <span class="text-md">${Math.abs(diffDays)}</span> 天</div>`;
      }

      el.innerHTML = `
        <div class="flex flex-col">
          <span class="text-xs font-semibold text-gray-800 dark:text-gray-200">${item.title}</span>
          <span class="text-xxs text-gray-400 mt-0.5">目标日期: ${item.date}</span>
        </div>
        <div class="flex items-center space-x-3">
          ${badge}
          <button class="del-day text-xs text-red-400 hover:text-red-600 px-2 py-1">✖</button>
        </div>
      `;

      el.querySelector('.del-day').onclick = () => {
        items.splice(idx, 1);
        localStorage.setItem('cc2toolbox_days', JSON.stringify(items));
        load();
      };

      listEl.appendChild(el);
    });
  };

  container.querySelector('#add-day-btn').onclick = () => {
    const title = prompt('请输入事件名称 (如：期末考试，新年倒计时)');
    if (!title) return;
    const date = prompt('请输入目标日期 (格式: YYYY-MM-DD)', new Date().toISOString().split('T')[0]);
    if (!date) return;
    
    if (isNaN(Date.parse(date))) {
      alert('日期格式错误，正确格式如: 2026-10-01');
      return;
    }

    const items = JSON.parse(localStorage.getItem('cc2toolbox_days') || '[]');
    items.push({ title, date });
    localStorage.setItem('cc2toolbox_days', JSON.stringify(items));
    load();
  };

  load();
}

// Renderers: 15. Ambient
function renderAmbientTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-4">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🌧️ 白噪音专注播放器</h2>
      <p class="text-xxs text-gray-400">完全由本地浏览器声音发生器实时合成（纯离线，0 流量）</p>
      
      <div class="grid grid-cols-2 gap-3 flex-1 overflow-y-auto style-scrollbar pr-1">
        
        <!-- Ambient 1: Rain -->
        <div class="p-3 bg-white/40 dark:bg-black/20 border border-gray-250/50 dark:border-gray-800/30 rounded-xl flex flex-col justify-between" id="noise-rain">
          <div class="flex justify-between items-center mb-2">
            <span class="text-xs font-semibold dark:text-white">林间细雨 🌧️</span>
            <button class="play-toggle px-2.5 py-0.5 bg-blue-500 text-white rounded text-xxs font-bold transition">播放</button>
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-1">音量</label>
            <input type="range" class="vol-slider w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" min="0" max="100" value="50" />
          </div>
        </div>

        <!-- Ambient 2: Fire -->
        <div class="p-3 bg-white/40 dark:bg-black/20 border border-gray-250/50 dark:border-gray-800/30 rounded-xl flex flex-col justify-between" id="noise-fire">
          <div class="flex justify-between items-center mb-2">
            <span class="text-xs font-semibold dark:text-white">温暖营火 🔥</span>
            <button class="play-toggle px-2.5 py-0.5 bg-blue-500 text-white rounded text-xxs font-bold transition">播放</button>
          </div>
          <div>
            <label class="text-xxs text-gray-400 block mb-1">音量</label>
            <input type="range" class="vol-slider w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" min="0" max="100" value="50" />
          </div>
        </div>

      </div>
    </div>
  `;

  let audioCtx = null;
  let rainNode = null;
  let fireNode = null;
  
  const setupAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };

  const createNoiseNode = (type) => {
    setupAudio();
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'rain') {
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      } else {
        output[i] = (lastOut + (0.12 * white)) / 1.12;
        lastOut = output[i];
        if (Math.random() > 0.997) {
          output[i] += (Math.random() > 0.5 ? 1 : -1) * 0.8;
        }
        output[i] *= 2.0;
      }
    }

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.25;

    noiseSource.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    return { source: noiseSource, gain: gainNode };
  };

  const rainCard = container.querySelector('#noise-rain');
  const rainBtn = rainCard.querySelector('.play-toggle');
  const rainVol = rainCard.querySelector('.vol-slider');

  rainBtn.onclick = () => {
    setupAudio();
    if (rainNode) {
      rainNode.source.stop();
      rainNode = null;
      rainBtn.textContent = '播放';
      rainBtn.className = rainBtn.className.replace('bg-orange-500', 'bg-blue-500');
    } else {
      rainNode = createNoiseNode('rain');
      rainNode.gain.gain.value = parseFloat(rainVol.value) / 200;
      rainNode.source.start();
      rainBtn.textContent = '暂停';
      rainBtn.className = rainBtn.className.replace('bg-blue-500', 'bg-orange-500');
    }
  };

  rainVol.oninput = () => {
    if (rainNode) {
      rainNode.gain.gain.value = parseFloat(rainVol.value) / 200;
    }
  };

  const fireCard = container.querySelector('#noise-fire');
  const fireBtn = fireCard.querySelector('.play-toggle');
  const fireVol = fireCard.querySelector('.vol-slider');

  fireBtn.onclick = () => {
    setupAudio();
    if (fireNode) {
      fireNode.source.stop();
      fireNode = null;
      fireBtn.textContent = '播放';
      fireBtn.className = fireBtn.className.replace('bg-orange-500', 'bg-blue-500');
    } else {
      fireNode = createNoiseNode('fire');
      fireNode.gain.gain.value = parseFloat(fireVol.value) / 200;
      fireNode.source.start();
      fireBtn.textContent = '暂停';
      fireBtn.className = fireBtn.className.replace('bg-blue-500', 'bg-orange-500');
    }
  };

  fireVol.oninput = () => {
    if (fireNode) {
      fireNode.gain.gain.value = parseFloat(fireVol.value) / 200;
    }
  };

  const observer = new MutationObserver(() => {
    if (!document.body.contains(container)) {
      if (rainNode) rainNode.source.stop();
      if (fireNode) fireNode.source.stop();
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// Renderers: 16. Scratchpad
function renderScratchpadTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-3">
      <div class="flex justify-between items-center">
        <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🖌️ 手写涂鸦板</h2>
        <div class="flex items-center space-x-1.5">
          <button class="color-btn w-5 h-5 rounded-full bg-black border border-white/40 ring-offset-1 focus:ring-1" data-color="#000000"></button>
          <button class="color-btn w-5 h-5 rounded-full bg-red-500 border border-white/40" data-color="#ef4444"></button>
          <button class="color-btn w-5 h-5 rounded-full bg-blue-500 border border-white/40" data-color="#3b82f6"></button>
          <button class="color-btn w-5 h-5 rounded-full bg-green-500 border border-white/40" data-color="#10b981"></button>
          <span class="text-gray-300">|</span>
          <button id="draw-clear" class="px-2.5 py-0.5 bg-gray-200 dark:bg-gray-700 text-xxs font-bold rounded hover:bg-gray-300 dark:hover:bg-gray-650 transition text-gray-700 dark:text-gray-200">清空</button>
          <button id="draw-save" class="px-2.5 py-0.5 bg-blue-500 text-white text-xxs font-bold rounded hover:bg-blue-600 transition">保存</button>
        </div>
      </div>
      
      <div class="flex-1 border border-gray-250/80 dark:border-gray-800 rounded-lg overflow-hidden bg-white/70 dark:bg-black/30 relative">
        <canvas id="paint-canvas" class="w-full h-full cursor-crosshair"></canvas>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#paint-canvas');
  const ctx = canvas.getContext('2d');
  
  setTimeout(() => {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000000';
  }, 150);

  let drawing = false;

  const getMousePos = (evt) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  };

  const startDrawing = (e) => {
    drawing = true;
    const pos = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e) => {
    if (!drawing) return;
    const pos = getMousePos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    drawing = false;
    ctx.closePath();
  };

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);

  container.querySelectorAll('.color-btn').forEach(btn => {
    btn.onclick = () => {
      ctx.strokeStyle = btn.getAttribute('data-color');
      container.querySelectorAll('.color-btn').forEach(b => b.classList.remove('ring-offset-1', 'focus:ring-1'));
      btn.classList.add('ring-offset-1', 'focus:ring-1');
    };
  });

  container.querySelector('#draw-clear').onclick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  container.querySelector('#draw-save').onclick = () => {
    const link = document.createElement('a');
    link.download = 'scratchpad-sketch.png';
    link.href = canvas.toDataURL();
    link.click();
  };
}

// Renderers: 17. Network Utility
function renderNetworkTool(container) {
  container.innerHTML = `
    <div class="flex flex-col h-full space-y-4">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">🔌 网络连接状态</h2>
      
      <div class="p-4 bg-white/40 dark:bg-black/20 border border-gray-250/50 dark:border-gray-800/30 rounded-xl space-y-4">
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">系统网络状态</span>
          <span id="net-status" class="text-xs font-bold">检测中...</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">网络测速 (Ping)</span>
          <span id="net-ping" class="text-xs font-bold text-gray-700 dark:text-gray-250">-- ms</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">分辨率 (Screen)</span>
          <span class="text-xs font-mono dark:text-white">${window.screen.width} x ${window.screen.height}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-xs text-gray-400">宿主浏览器 (Browser)</span>
          <span class="text-xs text-gray-600 dark:text-gray-400 truncate max-w-xs" id="net-agent">--</span>
        </div>
      </div>

      <button id="test-ping-btn" class="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition">运行 Latency 测试</button>
    </div>
  `;

  const statusEl = container.querySelector('#net-status');
  const pingEl = container.querySelector('#net-ping');
  const agentEl = container.querySelector('#net-agent');

  const updateOnlineStatus = () => {
    if (navigator.onLine) {
      statusEl.textContent = '在线 🟢';
      statusEl.className = 'text-xs font-bold text-green-600';
    } else {
      statusEl.textContent = '离线 🔴';
      statusEl.className = 'text-xs font-bold text-red-500';
    }
  };

  updateOnlineStatus();
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  const agent = navigator.userAgent;
  let browserName = 'Unknown Browser';
  if (agent.includes('Chrome')) browserName = 'Google Chrome';
  else if (agent.includes('Firefox')) browserName = 'Mozilla Firefox';
  else if (agent.includes('Safari') && !agent.includes('Chrome')) browserName = 'Apple Safari';
  else if (agent.includes('Edge')) browserName = 'Microsoft Edge';
  agentEl.textContent = browserName;

  container.querySelector('#test-ping-btn').onclick = async () => {
    pingEl.textContent = '测速中...';
    const startTime = Date.now();
    try {
      await fetch('https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png', {
        mode: 'no-cors',
        cache: 'no-store'
      });
      const duration = Date.now() - startTime;
      pingEl.textContent = `${duration} ms`;
    } catch(err) {
      const duration = Date.now() - startTime;
      pingEl.textContent = `${duration} ms (CDN Check)`;
    }
  };

  const observer = new MutationObserver(() => {
    if (!document.body.contains(container)) {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// Export functions to global context so that the inline HTML handlers can call them
window.closeWindow = closeWindow;
window.openWindow = openWindow;
window.maximizeWindow = maximizeWindow;
window.renderNotesTool = renderNotesTool;
window.renderTodoTool = renderTodoTool;
window.renderPomodoroTool = renderPomodoroTool;
window.renderCalendarTool = renderCalendarTool;
window.renderClipboardTool = renderClipboardTool;
window.renderShortcutsTool = renderShortcutsTool;
window.renderLaunchpadTool = renderLaunchpadTool;
window.renderPasswordGenTool = renderPasswordGenTool;
window.renderConverterTool = renderConverterTool;
window.renderCounterTool = renderCounterTool;
window.renderJsonTool = renderJsonTool;
window.renderCoderTool = renderCoderTool;
window.renderColorTool = renderColorTool;
window.renderDaysMatterTool = renderDaysMatterTool;
window.renderAmbientTool = renderAmbientTool;
window.renderScratchpadTool = renderScratchpadTool;
window.renderNetworkTool = renderNetworkTool;

