// ===== DISEASE SEARCH & RECOMMENDATION =====

let diseaseData = [];
let allMedicines = [];

function initDiseaseSearch() {
  diseaseData = (window.MediCareData && window.MediCareData.penyakit) || [];
  allMedicines = (window.MediCareData && window.MediCareData.obat) || [];

  renderQuickChips();

  const input = document.getElementById('diseaseInput');
  const btn = document.getElementById('diseaseSearchBtn');

  if (btn) btn.addEventListener('click', searchDiseases);
  if (input) {
    const debounced = window.MediCare.debounce(() => {
      // auto-search if user typed a sentence > 10 chars
      if (input.value.trim().length >= 10) searchDiseases();
    }, 400);
    input.addEventListener('input', debounced);
    input.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchDiseases();
      }
    });
  }

  console.log('Disease search initialized:', diseaseData.length, 'diseases');
}

function renderQuickChips() {
  const chips = document.getElementById('quickChips');
  if (!chips) return;

  const presets = [
    'Demam', 'Batuk Kering', 'Batuk Berdahak', 'Pilek', 'Alergi',
    'Maag', 'Diare', 'Sakit Kepala', 'Sakit Gigi', 'Asam Urat'
  ];

  chips.innerHTML = '';
  presets.forEach((name) => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm btn-outline-secondary';
    btn.textContent = name;
    btn.addEventListener('click', () => {
      const input = document.getElementById('diseaseInput');
      if (input) input.value = name;
      searchDiseases();
    });
    chips.appendChild(btn);
  });
}

function searchDiseases() {
  const input = document.getElementById('diseaseInput');
  const query = (input?.value || '').toLowerCase().trim();

  const resultsWrap = document.getElementById('diseaseResults');
  const empty = document.getElementById('noDiseaseResults');
  if (!resultsWrap) return;

  resultsWrap.innerHTML = '';

  if (!query) {
    if (empty) empty.style.display = 'none';
    return;
  }

  // Match by nama or keywords
  let matches = diseaseData.filter(d =>
    d.nama.toLowerCase().includes(query) || (d.keywords || []).some(k => query.includes(k))
  );

  // Fallback: try word-wise matching
  if (matches.length === 0) {
    const words = query.split(/\s+/).filter(Boolean);
    matches = diseaseData.filter(d =>
      words.some(w => d.nama.toLowerCase().includes(w) || (d.keywords || []).some(k => k.includes(w)))
    );
  }

  if (matches.length === 0) {
    if (empty) empty.style.display = 'block';
    window.MediCare.showNotification('Tidak ada kecocokan penyakit untuk: ' + query, 'info');
    return;
  } else {
    if (empty) empty.style.display = 'none';
  }

  matches.forEach((d, idx) => {
    const card = buildDiseaseCard(d);
    resultsWrap.appendChild(card);
    setTimeout(() => card.classList.add('fade-in'), idx * 100);
  });

  window.MediCare.updateUsageStats('search');
}

function buildDiseaseCard(d) {
  const cardCol = document.createElement('div');
  cardCol.className = 'col-lg-6 col-xl-4';

  const recommended = getRecommendedMedicines(d);

  const categoryBadges = (d.kategori_rekomendasi || []).map(cat => {
    const name = (typeof getCategoryName === 'function') ? getCategoryName(cat) : capitalize(cat);
    return `<span class="badge bg-primary me-1 mb-1">${name}</span>`;
  }).join(' ');

  const medicineList = recommended.map(m => {
    const med = escapeHtml(m.nama);
    const id = m.id;
    return `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <span><strong>${med}</strong> <small class="text-muted">• ${escapeHtml(getCategoryNameSafe(m.kategori))}</small></span>
        <button class="btn btn-sm btn-outline-primary" onclick="showMedicineDetail(${id})">Detail</button>
      </li>`;
  }).join('');

  cardCol.innerHTML = `
    <div class="card h-100 shadow-sm">
      <div class="card-body">
        <h5 class="card-title mb-2">🩺 ${escapeHtml(d.nama)}</h5>
        <div class="mb-3">${categoryBadges || ''}</div>
        ${d.catatan ? `<p class="small text-muted">${escapeHtml(d.catatan)}</p>` : ''}
        <h6 class="mt-3 mb-2">Rekomendasi Obat</h6>
        ${medicineList ? `<ul class="list-group list-group-flush">${medicineList}</ul>` : '<p class="text-muted">Tidak ada rekomendasi obat yang cocok.</p>'}
      </div>
    </div>`;

  return cardCol;
}

function getRecommendedMedicines(d) {
  const byName = (d.rekomendasi_obat || [])
    .map(n => allMedicines.find(m => m.nama.toLowerCase() === n.toLowerCase()))
    .filter(Boolean);

  // Add more from categories if less than 3
  const haveIds = new Set(byName.map(m => m.id));
  (d.kategori_rekomendasi || []).forEach(cat => {
    const extras = allMedicines.filter(m => m.kategori === cat && !haveIds.has(m.id)).slice(0, 3);
    extras.forEach(x => haveIds.add(x.id));
    byName.push(...extras);
  });

  // Limit to 6 items
  return byName.slice(0, 6);
}

function getCategoryNameSafe(cat) {
  try {
    if (typeof getCategoryName === 'function') return getCategoryName(cat);
    return capitalize(cat);
  } catch {
    return cat;
  }
}

function capitalize(s) { return (s || '').charAt(0).toUpperCase() + (s || '').slice(1); }
function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', initDiseaseSearch);
