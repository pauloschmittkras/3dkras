const WHATSAPP_NUMBER = '5551991127149';
const EMAIL_ADDRESS = 'paulo.kras@gmail.com';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LOCAL_SHOWCASE_FALLBACK = [
  {
    name: 'Dragão articulado flexível',
    description: 'Impresso em uma peça só, sem montagem — as juntas imprimem já móveis direto na mesa.',
    detail: 'TPU 95A · 14h de impressão · 22 cm',
    material: 'TPU',
    category: 'Articulados',
    featured: true,
    images: ['imagens/dragao_articulado.png']
  },
  {
    name: 'Estudo de malha articulada',
    description: 'Modelagem própria no Blender com ajuste fino de folgas para movimento fluido sem atrito excessivo.',
    detail: 'PETG · 3h de impressão · 11 cm',
    material: 'PETG',
    category: 'Protótipos',
    featured: true,
    images: ['imagens/malha_articulado_Blender.png']
  },
  {
    name: 'Velociraptor articulado',
    description: 'Protótipo de teste para validar tolerância de juntas e equilíbrio das extremidades após o fatiamento.',
    detail: 'PLA · 2h de impressão · 8 cm',
    material: 'PLA',
    category: 'Articulados',
    featured: true,
    images: ['imagens/Velociraptor.png']
  }
];

const TELEMETRY_PRESETS = {
  pla: {
    status: 'calibrado',
    material: 'PLA Fosco / Seda',
    temp: '205 °C / 60 °C',
    layer: '0.16 mm',
    infill: '15% Giroide',
    use: 'Articulados e colecionáveis',
    job: 'simulação: velociraptor_v3.gcode',
    percent: 68,
    currentLayer: 142,
    note: 'Excelente definição de detalhes e superfícies limpas para peças decorativas e articuladas.'
  },
  petg: {
    status: 'alta resistência',
    material: 'PETG Técnico',
    temp: '240 °C / 80 °C',
    layer: '0.20 mm',
    infill: '25% Giroide',
    use: 'Suportes e peças funcionais',
    job: 'simulação: suporte_bancada.gcode',
    percent: 84,
    currentLayer: 198,
    note: 'Maior resistência mecânica e térmica que o PLA, indicado para uso diário, oficina e encaixes.'
  },
  tpu: {
    status: 'fluxo lento',
    material: 'TPU 95A Flexível',
    temp: '225 °C / 50 °C',
    layer: '0.20 mm',
    infill: '20% Retilíneo',
    use: 'Peças flexíveis e amortecedores',
    job: 'simulação: dragao_flex_95a.gcode',
    percent: 52,
    currentLayer: 125,
    note: 'Polímero elastomérico resistente a impactos e dobras, impresso em velocidade reduzida.'
  }
};

const MATERIAL_GUIDE = {
  pla: {
    title: 'PLA — Precisão e Acabamento Visual',
    desc: 'Biopolímero rígido com excelente estabilidade dimensional, quinas nítidas e ampla variedade de acabamentos (fosco, seda e cores sólidas). Ideal para peças decorativas, colecionáveis e brinquedos articulados.',
    rigidez: 85,
    flex: 20,
    temp: 45,
    finish: 95,
    uses: ['Brinquedos articulados', 'Miniaturas e bustos', 'Protótipos conceituais']
  },
  petg: {
    title: 'PETG — Equilíbrio Mecânico e Térmico',
    desc: 'Polímero resistente a impactos moderados, umidade e temperaturas mais elevadas que o PLA. Excelente adesão entre camadas para suportes, organizadores e peças funcionais.',
    rigidez: 78,
    flex: 42,
    temp: 75,
    finish: 80,
    uses: ['Suportes de bancada', 'Peças funcionais', 'Organizadores e encaixes']
  },
  tpu: {
    title: 'TPU 95A — Flexibilidade e Absorção de Impacto',
    desc: 'Filamento elastomérico semelhante a borracha firme. Suporta compressão, torção e quedas sem trincar, perfeito para peças flexíveis, protetores e articulações resilientes.',
    rigidez: 30,
    flex: 94,
    temp: 65,
    finish: 72,
    uses: ['Peças flexíveis', 'Pés antivibração', 'Capas e amortecedores']
  }
};

/* ---------- Utilitários de Dados e DOM ---------- */
function inferMaterial(item) {
  if (item.material && item.material.trim()) return item.material.trim().toUpperCase();
  const text = `${item.detail || ''} ${item.description || ''}`.toUpperCase();
  for (const mat of ['TPU', 'PETG', 'PLA', 'ABS', 'ASA']) {
    if (new RegExp(`\\b${mat}\\b`).test(text)) return mat;
  }
  return 'FDM';
}

function inferCategory(item) {
  if (item.category && item.category.trim()) return item.category.trim();
  const text = `${item.name || ''} ${item.description || ''}`.toLowerCase();
  if (text.includes('articulad') || text.includes('flex')) return 'Articulados';
  if (/(suporte|bancada|funcional|organizador)/.test(text)) return 'Funcionais';
  if (/(protótipo|prototipo|estudo|malha)/.test(text)) return 'Protótipos';
  return 'Colecionáveis';
}

function sanitizeDescription(desc) {
  const clean = (desc || '').replace(/\bpPETG\b/g, 'PETG').trim();
  if (!clean || clean.toLowerCase().startsWith('lorem ipsum')) {
    return 'Projeto em impressão 3D FDM com acabamento testado. Consulte medidas e cores disponíveis.';
  }
  return clean;
}

function isHiddenProduct(item) {
  const name = (item.name || '').trim().toLowerCase();
  if (!name) return true;
  if (/^x+$/.test(name)) return true;
  if (name.startsWith('protuto teste') || name.startsWith('produto teste') || name.startsWith('teste ')) {
    return true;
  }
  return false;
}

function normalizeProducts(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((item) => item && !isHiddenProduct(item))
    .map((item) => {
      const uniqueImages = Array.from(
        new Set((Array.isArray(item.images) ? item.images : []).map((u) => String(u).trim()).filter(Boolean))
      );
      return {
        name: String(item.name).trim(),
        description: sanitizeDescription(item.description),
        detail: String(item.detail || '').replace(/\bpPETG\b/g, 'PETG').trim() || 'Impressão 3D FDM',
        material: inferMaterial(item),
        category: inferCategory(item),
        featured: Boolean(item.featured),
        images: uniqueImages
      };
    });
}

function createFallbackVisual() {
  const wrap = document.createElement('div');
  wrap.className = 'work-media-fallback';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.innerHTML = '<path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path>';

  const label = document.createElement('span');
  label.textContent = 'foto real em preparação';

  wrap.append(svg, label);
  return wrap;
}

function createProjectCard(product, onSelect) {
  const article = document.createElement('article');
  article.className = 'work-card';
  article.tabIndex = 0;
  article.setAttribute('role', 'button');
  article.setAttribute('aria-label', `Ver detalhes de ${product.name}`);

  const media = document.createElement('div');
  media.className = 'work-media';

  if (product.images.length > 0) {
    const img = document.createElement('img');
    img.src = product.images[0];
    img.alt = product.name;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.replaceWith(createFallbackVisual());
    });
    media.appendChild(img);
  } else {
    media.appendChild(createFallbackVisual());
  }

  const badges = document.createElement('div');
  badges.className = 'work-badges';

  const matBadge = document.createElement('span');
  matBadge.className = 'work-badge work-badge--material';
  matBadge.textContent = product.material;

  const catBadge = document.createElement('span');
  catBadge.className = 'work-badge';
  catBadge.textContent = product.images.length > 1 ? `${product.images.length} fotos` : product.category;

  badges.append(matBadge, catBadge);
  media.appendChild(badges);

  const body = document.createElement('div');
  body.className = 'work-body';

  const title = document.createElement('h3');
  title.textContent = product.name;

  const desc = document.createElement('p');
  desc.textContent = product.description;

  const metaFooter = document.createElement('div');
  metaFooter.className = 'work-meta-footer';

  const stats = document.createElement('div');
  stats.className = 'work-stats mono';
  const statText = document.createElement('span');
  statText.textContent = product.detail;
  stats.appendChild(statText);

  const progress = document.createElement('div');
  progress.className = 'print-progress';
  progress.setAttribute('aria-hidden', 'true');
  const progressBar = document.createElement('div');
  progressBar.className = 'print-progress-bar';
  progressBar.dataset.progress = '100';
  progress.appendChild(progressBar);

  const actionRow = document.createElement('div');
  actionRow.className = 'work-card-action mono';
  const statusSpan = document.createElement('span');
  statusSpan.textContent = product.category;
  const ctaStrong = document.createElement('strong');
  ctaStrong.textContent = 'Ver detalhes →';
  actionRow.append(statusSpan, ctaStrong);

  metaFooter.append(stats, progress, actionRow);
  body.append(title, desc, metaFooter);
  article.append(media, body);

  const handleOpen = () => onSelect(product);
  article.addEventListener('click', handleOpen);
  article.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  });

  return article;
}

/* ---------- Observers (Barras de Progresso e Scroll Reveal) ---------- */
function observeProgressBars(scope = document) {
  const bars = scope.querySelectorAll('.print-progress-bar');
  if (!bars.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    bars.forEach((bar) => {
      bar.style.width = `${bar.dataset.progress || '100'}%`;
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.width = `${bar.dataset.progress || '100'}%`;
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.25 });

  bars.forEach((bar) => observer.observe(bar));
}

function initRevealAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((el) => observer.observe(el));
}

/* ---------- Navegação Mobile ---------- */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;

  const setOpen = (isOpen) => {
    nav.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  };

  toggle.addEventListener('click', () => {
    setOpen(!nav.classList.contains('is-open'));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* ---------- Typewriter do Hero ---------- */
function initHeroTypewriter() {
  const typedEl = document.getElementById('typed-line');
  if (!typedEl) return;

  const phrases = [
    'Imprimindo ideias, camada por camada.',
    'Peças articuladas sem parafuso ou cola.',
    'Protótipos e estudos modelados no Blender.'
  ];

  if (prefersReducedMotion) {
    typedEl.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tick() {
    const current = phrases[phraseIndex];
    if (!isDeleting) {
      charIndex++;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(tick, 2400);
        return;
      }
      setTimeout(tick, 48);
    } else {
      charIndex--;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 24);
    }
  }

  typedEl.textContent = '';
  tick();
}

/* ---------- Painel de Telemetria ---------- */
function initTelemetryPanel() {
  const tabs = document.querySelectorAll('.preset-tab');
  if (!tabs.length) return;

  const els = {
    status: document.getElementById('telemetry-status'),
    material: document.getElementById('tel-material'),
    temp: document.getElementById('tel-temp'),
    layer: document.getElementById('tel-layer'),
    infill: document.getElementById('tel-infill'),
    use: document.getElementById('tel-use'),
    job: document.getElementById('tel-job'),
    percent: document.getElementById('tel-percent'),
    bar: document.getElementById('tel-bar'),
    note: document.getElementById('tel-note'),
    inlineLayer: document.getElementById('hero-layer-inline')
  };

  const keys = Object.keys(TELEMETRY_PRESETS);
  let activeKey = 'pla';
  let autoCycleTimer = null;

  function applyPreset(key) {
    const data = TELEMETRY_PRESETS[key];
    if (!data) return;
    activeKey = key;

    tabs.forEach((tab) => {
      const selected = tab.dataset.preset === key;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    if (els.status) els.status.textContent = data.status;
    if (els.material) els.material.textContent = data.material;
    if (els.temp) els.temp.textContent = data.temp;
    if (els.layer) els.layer.textContent = data.layer;
    if (els.infill) els.infill.textContent = data.infill;
    if (els.use) els.use.textContent = data.use;
    if (els.job) els.job.textContent = data.job;
    if (els.percent) els.percent.textContent = `${data.percent}%`;
    if (els.bar) els.bar.style.width = `${data.percent}%`;
    if (els.note) els.note.textContent = data.note;
    if (els.inlineLayer) els.inlineLayer.textContent = String(data.currentLayer);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (autoCycleTimer) {
        clearInterval(autoCycleTimer);
        autoCycleTimer = null;
      }
      applyPreset(tab.dataset.preset);
    });
  });

  applyPreset('pla');

  if (!prefersReducedMotion) {
    autoCycleTimer = setInterval(() => {
      const nextIndex = (keys.indexOf(activeKey) + 1) % keys.length;
      applyPreset(keys[nextIndex]);
    }, 6500);
  }
}

/* ---------- Modal Lightbox ---------- */
const ProjectModal = (() => {
  let modalEl;
  let stageEl;
  let thumbsEl;
  let titleEl;
  let descEl;
  let categoryEl;
  let materialEl;
  let detailEl;
  let whatsappEl;
  let currentImages = [];
  let currentIndex = 0;
  let currentName = '';

  function renderStage() {
    if (!stageEl || !thumbsEl) return;
    stageEl.innerHTML = '';
    thumbsEl.innerHTML = '';

    if (currentImages.length === 0) {
      stageEl.appendChild(createFallbackVisual());
      return;
    }

    const img = document.createElement('img');
    img.src = currentImages[currentIndex];
    img.alt = `${currentName} (${currentIndex + 1} de ${currentImages.length})`;
    img.addEventListener('error', () => {
      img.replaceWith(createFallbackVisual());
    });
    stageEl.appendChild(img);

    if (currentImages.length > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'modal-nav-btn modal-nav-btn--prev';
      prevBtn.setAttribute('aria-label', 'Foto anterior');
      prevBtn.textContent = '‹';
      prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
        renderStage();
      });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'modal-nav-btn modal-nav-btn--next';
      nextBtn.setAttribute('aria-label', 'Próxima foto');
      nextBtn.textContent = '›';
      nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % currentImages.length;
        renderStage();
      });

      stageEl.append(prevBtn, nextBtn);

      currentImages.forEach((src, idx) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = `modal-thumb${idx === currentIndex ? ' is-active' : ''}`;
        thumbBtn.setAttribute('aria-label', `Ver foto ${idx + 1}`);
        const thumbImg = document.createElement('img');
        thumbImg.src = src;
        thumbImg.alt = `${currentName} miniatura ${idx + 1}`;
        thumbBtn.appendChild(thumbImg);
        thumbBtn.addEventListener('click', () => {
          currentIndex = idx;
          renderStage();
        });
        thumbsEl.appendChild(thumbBtn);
      });
    }
  }

  function close() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function open(product) {
    if (!modalEl) return;
    currentName = product.name;
    currentImages = product.images || [];
    currentIndex = 0;

    titleEl.textContent = product.name;
    descEl.textContent = product.description;
    categoryEl.textContent = product.category || 'Impressão 3D';
    materialEl.textContent = product.material || 'FDM';
    detailEl.textContent = product.detail || '—';

    const msg = `Olá Paulo! Vi o projeto "${product.name}" (${product.material}) no site da 3D Kras e gostaria de saber mais.`;
    whatsappEl.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

    renderStage();
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function init() {
    modalEl = document.getElementById('project-modal');
    if (!modalEl) return;

    stageEl = document.getElementById('modal-stage');
    thumbsEl = document.getElementById('modal-thumbs');
    titleEl = document.getElementById('modal-title');
    descEl = document.getElementById('modal-desc');
    categoryEl = document.getElementById('modal-category');
    materialEl = document.getElementById('modal-material');
    detailEl = document.getElementById('modal-detail');
    whatsappEl = document.getElementById('modal-whatsapp');

    const closeBtn = document.getElementById('modal-close');
    const closeSecondary = document.getElementById('modal-close-secondary');

    closeBtn?.addEventListener('click', close);
    closeSecondary?.addEventListener('click', close);
    modalEl.addEventListener('click', (event) => {
      if (event.target === modalEl) close();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modalEl.classList.contains('is-open')) {
        close();
      }
    });
  }

  return { init, open };
})();

/* ---------- Carregamento do Catálogo (Home e Galeria) ---------- */
async function fetchCatalog() {
  const response = await fetch('products.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Erro ao carregar products.json: ${response.status}`);
  }
  const raw = await response.json();
  return normalizeProducts(raw);
}

async function initHomeCatalog() {
  const grid = document.getElementById('home-works-grid');
  if (!grid) return;

  // Vincula clique nos cards de fallback caso o site seja aberto via file://
  const bindFallbackCards = () => {
    grid.querySelectorAll('.work-card[data-project-index]').forEach((card) => {
      const idx = Number(card.dataset.projectIndex);
      const item = LOCAL_SHOWCASE_FALLBACK[idx];
      if (!item) return;
      card.addEventListener('click', () => ProjectModal.open(item));
    });
  };

  try {
    const remoteItems = await fetchCatalog();
    if (!remoteItems.length) {
      bindFallbackCards();
      return;
    }

    // Prioriza itens com foto (destaques) e completa com o portfólio local para manter a Home sempre visual
    const withPhotos = remoteItems.filter((item) => item.images.length > 0);
    const seen = new Set(withPhotos.map((item) => item.name.toLowerCase()));
    const merged = [
      ...withPhotos,
      ...LOCAL_SHOWCASE_FALLBACK.filter((item) => !seen.has(item.name.toLowerCase())),
      ...remoteItems.filter((item) => item.images.length === 0)
    ].slice(0, 3);

    grid.innerHTML = '';
    merged.forEach((product) => {
      grid.appendChild(createProjectCard(product, ProjectModal.open));
    });
    observeProgressBars(grid);
  } catch {
    bindFallbackCards();
  }
}

async function initGalleryPage() {
  const galleryEl = document.getElementById('product-gallery');
  if (!galleryEl) return;

  const filtersEl = document.getElementById('gallery-filters');
  const searchEl = document.getElementById('gallery-search');
  const countEl = document.getElementById('gallery-count');

  let allProducts = [];
  let activeFilter = 'todos';
  let searchQuery = '';

  try {
    const loaded = await fetchCatalog();
    const seen = new Set(loaded.map((p) => p.name.toLowerCase()));
    allProducts = [
      ...loaded,
      ...LOCAL_SHOWCASE_FALLBACK.filter((p) => !seen.has(p.name.toLowerCase()))
    ];
  } catch (error) {
    console.warn('Usando catálogo local de fallback:', error);
    allProducts = [...LOCAL_SHOWCASE_FALLBACK];
  }

  // Gera filtros únicos a partir de materiais e categorias reais
  if (filtersEl) {
    const tags = new Set();
    allProducts.forEach((p) => {
      if (p.material && p.material !== 'FDM') tags.add(p.material);
      if (p.category) tags.add(p.category);
    });

    tags.forEach((tag) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.dataset.filter = tag.toLowerCase();
      btn.textContent = tag;
      filtersEl.appendChild(btn);
    });

    filtersEl.addEventListener('click', (event) => {
      const chip = event.target.closest('.filter-chip');
      if (!chip) return;
      activeFilter = chip.dataset.filter || 'todos';
      filtersEl.querySelectorAll('.filter-chip').forEach((b) => b.classList.toggle('is-active', b === chip));
      renderGallery();
    });
  }

  searchEl?.addEventListener('input', (event) => {
    searchQuery = event.target.value.trim().toLowerCase();
    renderGallery();
  });

  function renderGallery() {
    const filtered = allProducts.filter((p) => {
      const matchesFilter =
        activeFilter === 'todos' ||
        p.material.toLowerCase() === activeFilter ||
        p.category.toLowerCase() === activeFilter;

      const haystack = `${p.name} ${p.description} ${p.detail} ${p.material} ${p.category}`.toLowerCase();
      const matchesSearch = !searchQuery || haystack.includes(searchQuery);
      return matchesFilter && matchesSearch;
    });

    galleryEl.innerHTML = '';
    if (countEl) {
      countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'peça' : 'peças'}`;
    }

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Nenhuma peça encontrada com esse filtro. Tente limpar a busca ou selecionar "Todos".';
      galleryEl.appendChild(empty);
      return;
    }

    filtered.forEach((product) => {
      galleryEl.appendChild(createProjectCard(product, ProjectModal.open));
    });
    observeProgressBars(galleryEl);
  }

  renderGallery();
}

/* ---------- Guia Interativo de Materiais ---------- */
function initMaterialsGuide() {
  const tabs = document.querySelectorAll('.material-tab');
  if (!tabs.length) return;

  const titleEl = document.getElementById('mat-title');
  const descEl = document.getElementById('mat-desc');
  const usesEl = document.getElementById('mat-uses');
  const meters = {
    rigidez: [document.getElementById('meter-rigidez'), document.getElementById('val-rigidez')],
    flex: [document.getElementById('meter-flex'), document.getElementById('val-flex')],
    temp: [document.getElementById('meter-temp'), document.getElementById('val-temp')],
    finish: [document.getElementById('meter-finish'), document.getElementById('val-finish')]
  };

  function selectMaterial(key) {
    const data = MATERIAL_GUIDE[key];
    if (!data) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.mat === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;

    Object.entries(meters).forEach(([metric, [bar, val]]) => {
      const score = data[metric];
      if (bar) bar.style.width = `${score}%`;
      if (val) val.textContent = `${score}%`;
    });

    if (usesEl) {
      usesEl.innerHTML = '';
      data.uses.forEach((use) => {
        const tag = document.createElement('span');
        tag.className = 'use-tag';
        tag.textContent = use;
        usesEl.appendChild(tag);
      });
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectMaterial(tab.dataset.mat));
  });
}

/* ---------- Bastidores / Desafios Interativos ---------- */
function initChallengesAccordion() {
  const accordion = document.getElementById('challenge-accordion');
  if (!accordion) return;

  const stageImg = document.getElementById('challenge-img');
  const stageTitle = document.getElementById('challenge-caption-title');
  const stageDesc = document.getElementById('challenge-caption-desc');

  const items = accordion.querySelectorAll('.challenge-item');

  items.forEach((item) => {
    const trigger = item.querySelector('.challenge-trigger');
    trigger?.addEventListener('click', () => {
      items.forEach((other) => {
        const open = other === item;
        other.classList.toggle('is-open', open);
        other.querySelector('.challenge-trigger')?.setAttribute('aria-expanded', String(open));
      });

      if (stageImg && item.dataset.img) {
        stageImg.src = item.dataset.img;
        stageImg.alt = item.dataset.title || 'Detalhe técnico de impressão 3D';
      }
      if (stageTitle && item.dataset.title) stageTitle.textContent = item.dataset.title;
      if (stageDesc && item.dataset.desc) stageDesc.textContent = item.dataset.desc;
    });
  });
}

/* ---------- Simulador de Projeto Sob Medida ---------- */
function initProjectEstimator() {
  const outputEl = document.getElementById('estimator-output');
  if (!outputEl) return;

  const state = {
    type: 'Brinquedo / Peça Articulada',
    material: 'PLA (Decorativo / Articulado)',
    quality: '0.20 mm (Equilíbrio padrão)',
    link: '',
    notes: ''
  };

  const linkInput = document.getElementById('est-link');
  const notesInput = document.getElementById('est-notes');
  const waBtn = document.getElementById('est-whatsapp');
  const mailBtn = document.getElementById('est-email');

  function updateSummary() {
    const lines = [
      'Olá Paulo! Gostaria de consultar um projeto na 3D Kras:',
      `• Tipo: ${state.type}`,
      `• Material: ${state.material}`,
      `• Camada: ${state.quality}`
    ];

    if (state.link) lines.push(`• Referência: ${state.link}`);
    if (state.notes) lines.push(`• Detalhes: ${state.notes}`);

    const summaryText = lines.join('\n');
    outputEl.textContent = summaryText;

    if (waBtn) {
      waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`;
    }
    if (mailBtn) {
      const subject = `Consulta de Projeto 3D — ${state.type}`;
      mailBtn.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
    }
  }

  document.querySelectorAll('.option-pills').forEach((group) => {
    const key = group.dataset.group;
    group.addEventListener('click', (event) => {
      const pill = event.target.closest('.option-pill');
      if (!pill || !key) return;
      group.querySelectorAll('.option-pill').forEach((btn) => btn.classList.toggle('is-active', btn === pill));
      state[key] = pill.dataset.value || pill.textContent;
      updateSummary();
    });
  });

  linkInput?.addEventListener('input', (e) => {
    state.link = e.target.value.trim();
    updateSummary();
  });

  notesInput?.addEventListener('input', (e) => {
    state.notes = e.target.value.trim();
    updateSummary();
  });

  updateSummary();
}

/* ---------- Inicialização ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeroTypewriter();
  initTelemetryPanel();
  initRevealAnimations();
  ProjectModal.init();
  observeProgressBars(document);
  initHomeCatalog();
  initGalleryPage();
  initMaterialsGuide();
  initChallengesAccordion();
  initProjectEstimator();
});
