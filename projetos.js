  const grid = document.getElementById('grid');
  const addBtn = document.getElementById('add-project-btn');
  const overlay = document.getElementById('modal-overlay');
  const closeBtn = document.getElementById('modal-close');
  const form = document.getElementById('project-form');

  const STATUS_LABEL = {
    progress: 'em desenvolvimento',
    live: 'em uso',
    done: 'concluído'
  };

  const STORAGE_KEY = 'projetos-custom';

  function getButtons(){ return document.querySelectorAll('.filter-btn'); }
  function getCards(){ return document.querySelectorAll('.card:not(.add-card)'); }

  function bindCardHover(card){
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  }

  function applyActiveFilter(){
    const activeBtn = document.querySelector('.filter-btn.active');
    const filter = activeBtn ? activeBtn.dataset.filter : 'todos';
    getCards().forEach(card => {
      if(filter === 'todos' || card.dataset.cat === filter){
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  }

  function bindFilters(){
    getButtons().forEach(btn => {
      btn.addEventListener('click', () => {
        getButtons().forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyActiveFilter();
      });
    });
  }

  function buildCard(data){
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.cat = data.cat;

    const tagsHtml = data.tags
      .map(t => `<span class="tag">${t}</span>`)
      .join('');

    const linkHtml = data.link
      ? `<a class="card-link" href="${data.link}" target="_blank" rel="noopener">
           Ver detalhes
           <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
             <line x1="5" y1="12" x2="19" y2="12"></line>
             <polyline points="12 5 19 12 12 19"></polyline>
           </svg>
         </a>`
      : `<span class="card-link" style="opacity:.5;cursor:default;">Sem link cadastrado</span>`;

    card.innerHTML = `
      <div class="card-top">
        <div class="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3"></rect>
            <path d="M8 12h8"></path>
            <path d="M12 8v8"></path>
          </svg>
        </div>
        <span class="status-pill ${data.status}">${STATUS_LABEL[data.status]}</span>
      </div>
      <h3>${data.title}</h3>
      <p>${data.desc}</p>
      <div class="tags">${tagsHtml}</div>
      ${linkHtml}
    `;

    bindCardHover(card);
    return card;
  }

  function addCardToGrid(data, save){
    const card = buildCard(data);
    grid.insertBefore(card, addBtn);
    applyActiveFilter();
    if(save){
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      stored.push(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    }
  }

  function loadStoredProjects(){
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    stored.forEach(data => addCardToGrid(data, false));
  }

  function openModal(){
    overlay.classList.add('open');
    document.getElementById('pf-title').focus();
  }
  function closeModal(){
    overlay.classList.remove('open');
    form.reset();
  }

  addBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if(e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('pf-title').value.trim();
    const desc = document.getElementById('pf-desc').value.trim();
    const cat = document.getElementById('pf-cat').value;
    const status = document.getElementById('pf-status').value;
    const link = document.getElementById('pf-link').value.trim();
    const tagsRaw = document.getElementById('pf-tags').value.trim();
    const tags = tagsRaw
      ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    if(!title || !desc) return;

    addCardToGrid({ title, desc, cat, status, link, tags }, true);
    closeModal();
  });

  // inicialização
  getCards().forEach(bindCardHover);
  bindFilters();
  loadStoredProjects();
