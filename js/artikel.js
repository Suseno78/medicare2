// ===== ARTICLE FUNCTIONALITY =====

let articlesData = [];
let filteredArticles = [];
let currentCategory = 'semua';
let displayedArticles = 6; // Number of articles to show initially
const articlesPerLoad = 3; // Number of articles to load on "Load More"

// ===== LOAD ARTICLES DATA =====
function loadArticlesData() {
    if (window.MediCareData && Array.isArray(window.MediCareData.artikel)) {
        articlesData = window.MediCareData.artikel;
        filteredArticles = articlesData;
        displayArticles();
        console.log('Articles data loaded successfully:', articlesData.length, 'articles');
    } else {
        console.error('Articles data not found in data.js');
        showArticlesErrorMessage();
    }
}

// ===== DISPLAY FUNCTIONS =====
function displayArticles() {
    const articleGrid = document.getElementById('articleGrid');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    
    if (!articleGrid) return;
    
    // Clear previous articles
    articleGrid.innerHTML = '';
    
    if (filteredArticles.length === 0) {
        showNoArticlesMessage();
        return;
    }
    
    // Show articles up to displayedArticles count
    const articlesToShow = filteredArticles.slice(0, displayedArticles);
    
    articlesToShow.forEach((article, index) => {
        const card = createArticleCard(article);
        articleGrid.appendChild(card);
        
        // Add staggered animation
        setTimeout(() => {
            card.classList.add('fade-in');
        }, index * 100);
    });
    
    // Show/hide load more button
    if (loadMoreBtn) {
        if (filteredArticles.length > displayedArticles) {
            loadMoreBtn.style.display = 'inline-block';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }
    
    // Update usage statistics
    if (articlesToShow.length > 0) {
        window.MediCare.updateUsageStats('article');
    }
}

function createArticleCard(article) {
    const card = document.createElement('div');
    card.className = 'col-md-6 col-lg-4 mb-4';
    
    card.innerHTML = `
        <div class="card article-card h-100 shadow-sm" onclick="showArticleDetail(${article.id})">
            <div class="card-body position-relative">
                <span class="badge bg-primary article-category-badge">${getCategoryDisplayName(article.kategori)}</span>
                
                <div class="text-center mb-3">
                    <div class="article-icon">${article.icon}</div>
                </div>
                
                <h5 class="card-title mb-3">${article.judul}</h5>
                
                <p class="card-text text-muted mb-3">${article.ringkasan}</p>
                
                <div class="d-flex justify-content-between align-items-center text-small">
                    <small class="text-muted">
                        📅 ${window.MediCare.formatDate(article.tanggal)}
                    </small>
                    <small class="text-primary">
                        ⏱️ ${article.durasi_baca}
                    </small>
                </div>
            </div>
            <div class="card-footer bg-transparent">
                <div class="d-grid">
                    <button class="btn btn-outline-primary btn-sm">
                        📖 Baca Selengkapnya
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

function getCategoryDisplayName(category) {
    const categoryNames = {
        'pola-hidup': 'Pola Hidup Sehat',
        'gizi': 'Gizi & Nutrisi',
        'pertolongan': 'Pertolongan Pertama',
        'penyakit': 'Pencegahan Penyakit',
        'olahraga': 'Olahraga & Fitness',
        'mental': 'Kesehatan Mental'
    };
    
    return categoryNames[category] || category;
}

// ===== CATEGORY FILTERING =====
function filterArticlesByCategory(category) {
    currentCategory = category;
    
    // Update active category button
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    
    // Filter articles
    if (category === 'semua') {
        filteredArticles = articlesData;
    } else {
        filteredArticles = articlesData.filter(article => article.kategori === category);
    }
    
    // Reset display count and show articles
    displayedArticles = 6;
    displayArticles();
    
    // Show filter feedback
    const count = filteredArticles.length;
    const categoryName = category === 'semua' ? 'Semua Kategori' : getCategoryDisplayName(category);
    
    window.MediCare.showNotification(
        `Menampilkan ${count} artikel untuk kategori: ${categoryName}`, 
        'info', 
        2000
    );
}

// ===== LOAD MORE FUNCTIONALITY =====
function loadMoreArticles() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    
    if (loadMoreBtn) {
        // Show loading state
        const hideLoading = window.MediCare.showLoading ? 
            window.MediCare.showLoading(loadMoreBtn) : 
            () => {};
        
        setTimeout(() => {
            displayedArticles += articlesPerLoad;
            displayArticles();
            hideLoading();
            
            // Scroll to new articles
            const newArticles = document.querySelectorAll('#articleGrid .col-md-6:nth-last-child(-n+' + articlesPerLoad + ')');
            if (newArticles.length > 0) {
                newArticles[0].scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }
        }, 800); // Simulate loading delay
    }
}

// ===== ARTICLE DETAIL MODAL =====
function showArticleDetail(articleId) {
    const article = articlesData.find(art => art.id === articleId);
    if (!article) return;
    
    // Get or create modal
    let modal = document.getElementById('articleModal');
    if (!modal) {
        console.error('Article modal not found in HTML');
        return;
    }
    
    // Populate modal content
    modal.querySelector('#modalArticleTitle').textContent = article.judul;
    modal.querySelector('#modalArticleCategory').textContent = getCategoryDisplayName(article.kategori);
    modal.querySelector('#modalArticleDate').textContent = `${window.MediCare.formatDate(article.tanggal)} • ${article.durasi_baca}`;
    modal.querySelector('#modalArticleContent').innerHTML = article.konten;
    
    // Show modal
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    // Update reading statistics
    window.MediCare.updateUsageStats('article');
    
    // Add to reading history (optional feature)
    addToReadingHistory(article);
}

// ===== READING HISTORY (OPTIONAL FEATURE) =====
function addToReadingHistory(article) {
    let readingHistory = window.MediCare.loadFromStorage('medicare-reading-history', []);
    
    // Check if already in history
    const existingIndex = readingHistory.findIndex(item => item.id === article.id);
    
    const historyItem = {
        id: article.id,
        judul: article.judul,
        kategori: article.kategori,
        readAt: new Date().toISOString()
    };
    
    if (existingIndex >= 0) {
        // Update existing entry
        readingHistory[existingIndex] = historyItem;
    } else {
        // Add new entry
        readingHistory.unshift(historyItem);
    }
    
    // Keep only last 50 items
    readingHistory = readingHistory.slice(0, 50);
    
    window.MediCare.saveToStorage('medicare-reading-history', readingHistory);
}

// ===== SEARCH ARTICLES =====
function searchArticles(searchTerm) {
    if (!searchTerm.trim()) {
        filteredArticles = articlesData;
    } else {
        filteredArticles = window.MediCare.searchData(
            articlesData, 
            searchTerm, 
            ['judul', 'ringkasan', 'konten', 'kategori']
        );
    }
    
    // Apply category filter if active
    if (currentCategory !== 'semua') {
        filteredArticles = filteredArticles.filter(article => article.kategori === currentCategory);
    }
    
    displayedArticles = 6;
    displayArticles();
}

// ===== RANDOM ARTICLE FEATURE =====
function showRandomArticle() {
    if (articlesData.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * articlesData.length);
    const randomArticle = articlesData[randomIndex];
    
    showArticleDetail(randomArticle.id);
    
    window.MediCare.showNotification(
        `📚 Artikel acak: ${randomArticle.judul}`, 
        'info', 
        3000
    );
}

// ===== ERROR HANDLING =====
function showArticlesErrorMessage() {
    const articleGrid = document.getElementById('articleGrid');
    if (articleGrid) {
        articleGrid.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger text-center">
                    <h4>❌ Gagal Memuat Artikel</h4>
                    <p>Tidak dapat memuat artikel kesehatan. Periksa koneksi atau coba refresh halaman.</p>
                    <button class="btn btn-danger" onclick="location.reload()">🔄 Refresh Halaman</button>
                </div>
            </div>
        `;
    }
}

function showNoArticlesMessage() {
    const articleGrid = document.getElementById('articleGrid');
    if (articleGrid) {
        articleGrid.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <div class="text-muted">
                        <span style="font-size: 80px;">📚</span>
                        <h4 class="mt-3">Tidak Ada Artikel</h4>
                        <p>Tidak ada artikel yang sesuai dengan filter yang dipilih.</p>
                        <button class="btn btn-primary" onclick="filterArticlesByCategory('semua')">
                            Tampilkan Semua Artikel
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
}

// ===== SOCIAL SHARING (BONUS FEATURE) =====
function shareArticle(articleId) {
    const article = articlesData.find(art => art.id === articleId);
    if (!article) return;
    
    if (navigator.share) {
        // Use native Web Share API if available
        navigator.share({
            title: article.judul,
            text: article.ringkasan,
            url: window.location.href
        }).catch(console.error);
    } else {
        // Fallback: copy to clipboard
        const shareText = `${article.judul}\n\n${article.ringkasan}\n\nBaca lengkap di MediCare`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).then(() => {
                window.MediCare.showNotification(
                    'Artikel telah disalin ke clipboard!', 
                    'success'
                );
            });
        } else {
            // Old fallback method
            const textArea = document.createElement('textarea');
            textArea.value = shareText;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            window.MediCare.showNotification(
                'Artikel telah disalin ke clipboard!', 
                'success'
            );
        }
    }
}

// ===== BOOKMARK FEATURE =====
function toggleBookmark(articleId) {
    let bookmarks = window.MediCare.loadFromStorage('medicare-bookmarks', []);
    const isBookmarked = bookmarks.includes(articleId);
    
    if (isBookmarked) {
        bookmarks = bookmarks.filter(id => id !== articleId);
        window.MediCare.showNotification('Artikel dihapus dari bookmark', 'info');
    } else {
        bookmarks.push(articleId);
        window.MediCare.showNotification('Artikel ditambahkan ke bookmark', 'success');
    }
    
    window.MediCare.saveToStorage('medicare-bookmarks', bookmarks);
    
    // Update bookmark button if visible
    const bookmarkBtn = document.querySelector(`[data-article-id="${articleId}"] .bookmark-btn`);
    if (bookmarkBtn) {
        bookmarkBtn.innerHTML = isBookmarked ? '🔖' : '📖';
    }
}

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', function() {
    // Load articles data
    loadArticlesData();
    
    // Category filter buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;
            filterArticlesByCategory(category);
        });
    });
    
    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreArticles);
    }
    
    // Add search functionality if search input exists
    const searchInput = document.getElementById('articleSearch');
    if (searchInput) {
        const debouncedSearch = window.MediCare.debounce((e) => {
            searchArticles(e.target.value);
        }, 300);
        
        searchInput.addEventListener('input', debouncedSearch);
    }
    
    console.log('Articles functionality initialized! 📚');
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function(e) {
    // R key for random article
    if (e.key === 'r' && !e.ctrlKey && !e.metaKey) {
        const activeElement = document.activeElement;
        const isInputField = activeElement.tagName === 'INPUT' || 
                           activeElement.tagName === 'TEXTAREA' || 
                           activeElement.isContentEditable;
        
        if (!isInputField) {
            e.preventDefault();
            showRandomArticle();
        }
    }
    
    // Escape key to close modal
    if (e.key === 'Escape') {
        const modal = document.querySelector('.modal.show');
        if (modal) {
            const bootstrapModal = bootstrap.Modal.getInstance(modal);
            if (bootstrapModal) {
                bootstrapModal.hide();
            }
        }
    }
});

// ===== EXPORT FOR GLOBAL ACCESS =====
window.ArticleManager = {
    showArticleDetail,
    filterArticlesByCategory,
    loadMoreArticles,
    searchArticles,
    showRandomArticle,
    shareArticle,
    toggleBookmark
};
