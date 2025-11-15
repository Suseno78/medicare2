// ===== MEDICINE SEARCH FUNCTIONALITY =====

let medicineData = [];
let filteredData = [];
let currentCategory = 'semua';

// ===== LOAD MEDICINE DATA =====
function loadMedicineData() {
    // Data sudah tersedia langsung dari data.js
    if (window.MediCareData && window.MediCareData.obat) {
        medicineData = window.MediCareData.obat;
        filteredData = medicineData;
        displayMedicineResults(filteredData);
        console.log('Medicine data loaded successfully:', medicineData.length, 'items');
    } else {
        console.error('Medicine data not found. Please check data.js file.');
        showErrorMessage();
    }
}

// ===== DISPLAY FUNCTIONS =====
function displayMedicineResults(medicines) {
    const resultsContainer = document.getElementById('searchResults');
    const noResultsElement = document.getElementById('noResults');
    
    if (!resultsContainer) return;
    
    // Clear previous results
    resultsContainer.innerHTML = '';
    
    if (medicines.length === 0) {
        noResultsElement.style.display = 'block';
        resultsContainer.style.display = 'none';
        return;
    }
    
    noResultsElement.style.display = 'none';
    resultsContainer.style.display = 'flex';
    
    // Create medicine cards
    medicines.forEach((medicine, index) => {
        const card = createMedicineCard(medicine);
        resultsContainer.appendChild(card);
        
        // Add staggered animation
        setTimeout(() => {
            card.classList.add('slide-up');
        }, index * 100);
    });
    
    // Update usage statistics
    if (medicines.length > 0) {
        window.MediCare.updateUsageStats('search');
    }
}

function createMedicineCard(medicine) {
    const card = document.createElement('div');
    card.className = 'col-lg-6 col-xl-4 mb-4';
    
    card.innerHTML = `
        <div class="medicine-enhanced h-100 interactive-hover position-relative">
            <div class="decorative-pill"></div>
            <div class="card-body">
                <div class="medicine-content">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h5 class="medicine-name mb-0">${medicine.nama}</h5>
                        <span class="medicine-category">${getCategoryName(medicine.kategori)}</span>
                    </div>
                    
                    <div class="medicine-function mb-3">
                        <strong>🎯 Fungsi:</strong><br>
                        ${medicine.fungsi}
                    </div>
                    
                    <div class="medicine-dosage mb-3">
                        <strong>📋 Dosis:</strong><br>
                        ${medicine.dosis}
                    </div>
                    
                    ${medicine.peringatan ? `
                        <div class="medicine-warning mb-3">
                            <strong>⚠️ Peringatan:</strong><br>
                            ${medicine.peringatan}
                        </div>
                    ` : ''}
                </div>
                
                <div class="medicine-action">
                    <button class="btn btn-enhanced btn-sm w-100 interactive-hover glow-primary" onclick="showMedicineDetail(${medicine.id})">
                        💊 Lihat Detail Lengkap
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

function getCategoryName(category) {
    const categoryNames = {
        'analgesik': 'Pereda Nyeri',
        'antibiotik': 'Antibiotik',
        'vitamin': 'Vitamin & Suplemen',
        'antihistamin': 'Anti Alergi',
        'antasida': 'Antasida',
        'antiemetik': 'Anti Mual',
        'antihipertensi': 'Penurun Tekanan Darah',
        'antidiabetes': 'Obat Diabetes',
        'bronkodilator': 'Obat Asma',
        'ppi': 'Obat Lambung',
        'statin': 'Penurun Kolesterol',
        'antitusif': 'Obat Batuk',
        'mukolitik': 'Pengencer Dahak',
        'diuretik': 'Peluruh Kencing',
        'antigout': 'Obat Asam Urat',
        'antidiare': 'Obat Diare',
        'kortikosteroid': 'Kortikosteroid',
        'antijamur': 'Obat Jamur',
        'antiplatelet': 'Pengencer Darah',
        'hormon': 'Terapi Hormon',
        'antikonvulsan': 'Obat Kejang',
        'dekongestan': 'Pelega Hidung'
    };
    
    return categoryNames[category] || category.charAt(0).toUpperCase() + category.slice(1);
}

// ===== SEARCH FUNCTIONALITY =====
function searchMedicines() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    
    // Filter by search term and category
    let results = medicineData;
    
    if (searchTerm) {
        results = window.MediCare.searchData(results, searchTerm, ['nama', 'fungsi', 'kategori']);
    }
    
    if (currentCategory !== 'semua') {
        results = window.MediCare.filterByCategory(results, currentCategory);
    }
    
    filteredData = results;
    displayMedicineResults(filteredData);
    
    // Show search feedback
    if (searchTerm) {
        const messageText = results.length > 0 
            ? `Ditemukan ${results.length} obat untuk "${searchTerm}"`
            : `Tidak ada obat yang ditemukan untuk "${searchTerm}"`;
        
        showSearchFeedback(messageText, results.length > 0);
    }
}

function filterByCategory(category) {
    currentCategory = category;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    
    // Apply filters
    searchMedicines();
}

// ===== MEDICINE DETAIL MODAL =====
function showMedicineDetail(medicineId) {
    const medicine = medicineData.find(med => med.id === medicineId);
    if (!medicine) return;
    
    // Create or update modal
    let modal = document.getElementById('medicineDetailModal');
    if (!modal) {
        modal = createMedicineDetailModal();
        document.body.appendChild(modal);
    }
    
    // Populate modal content
    modal.querySelector('#modalMedicineName').textContent = medicine.nama;
    modal.querySelector('#modalMedicineCategory').textContent = getCategoryName(medicine.kategori);
    modal.querySelector('#modalMedicineFunction').textContent = medicine.fungsi;
    modal.querySelector('#modalMedicineDosage').textContent = medicine.dosis;
    modal.querySelector('#modalMedicineWarning').textContent = medicine.peringatan || 'Tidak ada peringatan khusus';
    modal.querySelector('#modalMedicineSideEffects').textContent = medicine.efek_samping || 'Informasi tidak tersedia';
    modal.querySelector('#modalMedicineContraindication').textContent = medicine.kontraindikasi || 'Informasi tidak tersedia';
    
    // Set up add to reminder button
    const addToReminderBtn = modal.querySelector('#addToReminderBtn');
    if (addToReminderBtn) {
        // Remove any existing event listeners
        addToReminderBtn.onclick = null;
        
        // Add new event listener
        addToReminderBtn.onclick = function() {
            addToReminder(medicine);
        };
    }
    
    // Show modal
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
}

function createMedicineDetailModal() {
    const modal = document.createElement('div');
    modal.id = 'medicineDetailModal';
    modal.className = 'modal fade modal-enhanced';
    modal.tabIndex = -1;
    
    modal.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header bg-primary text-white">
                    <h5 class="modal-title">
                        💊 <span id="modalMedicineName"></span>
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <span class="badge bg-primary mb-3" id="modalMedicineCategory"></span>
                    </div>
                    
                    <div class="row g-4">
                        <div class="col-12">
                            <div class="card border-primary">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">🎯 Fungsi & Kegunaan</h6>
                                </div>
                                <div class="card-body">
                                    <p id="modalMedicineFunction" class="mb-0"></p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-12">
                            <div class="card border-success">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">📋 Dosis & Cara Pakai</h6>
                                </div>
                                <div class="card-body">
                                    <p id="modalMedicineDosage" class="mb-0"></p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-12">
                            <div class="card border-warning">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">⚠️ Peringatan Penting</h6>
                                </div>
                                <div class="card-body">
                                    <p id="modalMedicineWarning" class="mb-0"></p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="card border-info">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">🔄 Efek Samping</h6>
                                </div>
                                <div class="card-body">
                                    <p id="modalMedicineSideEffects" class="mb-0 small"></p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="card border-danger">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">🚫 Kontraindikasi</h6>
                                </div>
                                <div class="card-body">
                                    <p id="modalMedicineContraindication" class="mb-0 small"></p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="alert alert-info mt-4">
                        <small>
                            <strong>📌 Penting:</strong> Informasi ini hanya untuk referensi umum. 
                            Selalu konsultasikan dengan dokter atau apoteker sebelum menggunakan obat.
                        </small>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary interactive-hover" data-bs-dismiss="modal">Tutup</button>
                    <button type="button" class="btn btn-enhanced interactive-hover" id="addToReminderBtn">
                        ➕ Tambah ke Pengingat
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

// ===== UTILITY FUNCTIONS =====
function showSearchFeedback(message, isSuccess) {
    window.MediCare.showNotification(message, isSuccess ? 'success' : 'info', 2000);
}

function showErrorMessage() {
    const resultsContainer = document.getElementById('searchResults');
    if (resultsContainer) {
        resultsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger text-center">
                    <h4>❌ Gagal Memuat Data</h4>
                    <p>Tidak dapat memuat data obat. Periksa koneksi atau coba refresh halaman.</p>
                    <button class="btn btn-danger" onclick="location.reload()">🔄 Refresh Halaman</button>
                </div>
            </div>
        `;
    }
}

function extractDefaultDosage(dosisText) {
    if (!dosisText) return '1 tablet';
    
    // Try to extract first dosage mentioned
    const dosageMatch = dosisText.match(/(\d+(?:\.\d+)?)\s*(mg|gr|ml|tablet|kapsul)/i);
    if (dosageMatch) {
        return `${dosageMatch[1]} ${dosageMatch[2].toLowerCase()}`;
    }
    
    // If no specific dosage found, return a reasonable default
    if (dosisText.toLowerCase().includes('tablet')) {
        return '1 tablet';
    } else if (dosisText.toLowerCase().includes('kapsul')) {
        return '1 kapsul';
    } else if (dosisText.toLowerCase().includes('sendok')) {
        return '1 sendok teh';
    } else {
        return '1 dosis';
    }
}

function addToReminder(medicine) {
    // Extract reasonable default dosage from the medicine dosis field
    const defaultDosage = extractDefaultDosage(medicine.dosis);
    
    // Create URL parameters to pass to reminder page
    const params = new URLSearchParams({
        medicineName: medicine.nama,
        dosage: defaultDosage,
        frequency: '8', // Default 8 hours
        startTime: '08:00', // Default time
        notes: medicine.fungsi || ''
    });
    
    // Close modal first
    const modal = document.getElementById('medicineDetailModal');
    const bootstrapModal = bootstrap.Modal.getInstance(modal);
    if (bootstrapModal) {
        bootstrapModal.hide();
    }
    
    // Show success message and redirect
    setTimeout(() => {
        window.MediCare.showNotification(
            `Mengarahkan ke halaman pengingat untuk ${medicine.nama}...`, 
            'info', 
            2000
        );
        
        // Redirect to reminder page with parameters
        setTimeout(() => {
            window.location.href = `pengingat.html?${params.toString()}`;
        }, 500);
    }, 300);
}

// ===== DEBOUNCED SEARCH =====
const debouncedSearch = window.MediCare.debounce(searchMedicines, 300);

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', function() {
    // Load medicine data
    loadMedicineData();
    
    // Search input event listeners
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', debouncedSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchMedicines();
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', searchMedicines);
    }
    
    // Filter button event listeners
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;
            filterByCategory(category);
        });
    });
    
    console.log('Medicine search functionality initialized! 💊');
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }
});
