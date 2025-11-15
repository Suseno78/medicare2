// ===== MEDICINE REMINDER FUNCTIONALITY =====

let reminders = [];
let activeTimers = {};
let notificationModal;

// ===== LOAD AND SAVE REMINDERS =====
function loadReminders() {
    try {
        if (window.MediCare && window.MediCare.loadFromStorage) {
            reminders = window.MediCare.loadFromStorage('medicare-reminders', []);
        } else {
            // Fallback to direct localStorage
            const stored = localStorage.getItem('medicare-reminders');
            reminders = stored ? JSON.parse(stored) : [];
        }
        displayReminders();
        setupActiveReminders();
        console.log('Loaded reminders:', reminders.length);
    } catch (error) {
        console.error('Error loading reminders:', error);
        reminders = [];
    }
}

function saveReminders() {
    try {
        if (window.MediCare && window.MediCare.saveToStorage) {
            window.MediCare.saveToStorage('medicare-reminders', reminders);
        } else {
            // Fallback to direct localStorage
            localStorage.setItem('medicare-reminders', JSON.stringify(reminders));
        }
    } catch (error) {
        console.error('Error saving reminders:', error);
    }
}

// ===== DISPLAY FUNCTIONS =====
function displayReminders() {
    const reminderList = document.getElementById('reminderList');
    const noReminders = document.getElementById('noReminders');
    
    if (!reminderList || !noReminders) return;
    
    if (reminders.length === 0) {
        reminderList.style.display = 'none';
        noReminders.style.display = 'block';
        return;
    }
    
    noReminders.style.display = 'none';
    reminderList.style.display = 'block';
    reminderList.innerHTML = '';
    
    reminders.forEach((reminder, index) => {
        const reminderCard = createReminderCard(reminder, index);
        reminderList.appendChild(reminderCard);
    });
}

function createReminderCard(reminder, index) {
    const card = document.createElement('div');
    card.className = `reminder-enhanced interactive-hover ${reminder.active ? 'reminder-active' : ''}`;
    
    const nextTime = reminder.active ? calculateNextTime(reminder) : 'Tidak aktif';
    const statusBadge = reminder.active ? 
        `<span class="status-badge active">✅ Aktif</span>` : 
        `<span class="status-badge inactive">⏸️ Tidak Aktif</span>`;
    
    card.innerHTML = `
        <div class="row align-items-center">
            <div class="col-md-8">
                <div class="d-flex align-items-center mb-2">
                    <h5 class="mb-0 me-3">💊 ${reminder.medicineName}</h5>
                    ${statusBadge}
                </div>
                <p class="text-muted mb-2">
                    <strong>Dosis:</strong> ${reminder.dosage} | 
                    <strong>Setiap:</strong> ${reminder.frequency} jam
                </p>
                ${reminder.notes ? `<p class="small text-secondary mb-2"><em>${reminder.notes}</em></p>` : ''}
                <div class="reminder-next text-primary">
                    <strong>⏰ Jadwal berikutnya:</strong> ${nextTime}
                </div>
            </div>
            <div class="col-md-4 text-end">
                <div class="btn-group-vertical w-100" role="group">
                    <button class="btn btn-sm ${reminder.active ? 'btn-warning' : 'btn-enhanced'} mb-2 interactive-hover" 
                            onclick="${reminder.active ? 'stopReminder' : 'startReminder'}(${index})">
                        ${reminder.active ? '⏸️ Stop' : '▶️ Mulai'}
                    </button>
                    <button class="btn btn-sm btn-outline-primary mb-2 interactive-hover" onclick="editReminder(${index})">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-sm btn-outline-danger interactive-hover" onclick="deleteReminder(${index})">
                        🗑️ Hapus
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

// ===== ADD NEW REMINDER =====
function addReminder(event) {
    console.log('🔔 AddReminder function called');
    event.preventDefault();
    
    try {
        // Get form data
        const form = event.target;
        const formData = new FormData(form);
        
        const medicineName = formData.get('medicineName')?.trim();
        const dosage = formData.get('dosage')?.trim();
        const frequency = formData.get('frequency');
        const startTime = formData.get('startTime');
        const notes = formData.get('notes')?.trim();
        
        console.log('📝 Form data:', { medicineName, dosage, frequency, startTime, notes });
        
        // Manual validation with fallback
        const validationErrors = [];
        if (!medicineName) validationErrors.push('Nama obat harus diisi');
        if (!dosage) validationErrors.push('Dosis harus diisi');
        if (!frequency) validationErrors.push('Frekuensi harus dipilih');
        if (!startTime) validationErrors.push('Waktu mulai harus diisi');
        
        if (validationErrors.length > 0) {
            console.log('❌ Validation errors:', validationErrors);
            const errorMessage = 'Mohon lengkapi form: ' + validationErrors.join(', ');
            
            // Try to use MediCare notification, fallback to alert
            if (window.MediCare && window.MediCare.showNotification) {
                window.MediCare.showNotification(errorMessage, 'error');
            } else {
                alert(errorMessage);
            }
            return;
        }
        
        // Generate ID with fallback
        const generateId = () => {
            if (window.MediCare && window.MediCare.generateId) {
                return window.MediCare.generateId();
            } else {
                return Date.now().toString(36) + Math.random().toString(36).substr(2);
            }
        };
        
        // Create new reminder
        const newReminder = {
            id: generateId(),
            medicineName: medicineName,
            dosage: dosage,
            frequency: parseInt(frequency),
            startTime: startTime,
            notes: notes || '',
            active: false,
            createdAt: new Date().toISOString()
        };
        
        console.log('✅ New reminder created:', newReminder);
        
        // Add to reminders array
        reminders.push(newReminder);
        saveReminders();
        displayReminders();
        
        console.log('💾 Reminder saved, total reminders:', reminders.length);
        
        // Reset form
        form.reset();
        
        // Set default time again after reset
        const startTimeInput = document.getElementById('startTime');
        if (startTimeInput) {
            const now = new Date();
            const timeString = now.toTimeString().slice(0, 5);
            startTimeInput.value = timeString;
        }
        
        // Show success message
        const successMessage = `✅ Pengingat untuk ${medicineName} berhasil ditambahkan!`;
        if (window.MediCare && window.MediCare.showNotification) {
            window.MediCare.showNotification(successMessage, 'success');
        } else {
            alert(successMessage);
        }
        
        // Update statistics if available
        if (window.MediCare && window.MediCare.updateUsageStats) {
            window.MediCare.updateUsageStats('reminder');
        }
        
    } catch (error) {
        console.error('💥 Error in addReminder:', error);
        alert('Terjadi kesalahan saat menambah pengingat: ' + error.message);
    }
}

// ===== REMINDER CONTROL FUNCTIONS =====
function startReminder(index) {
    const reminder = reminders[index];
    if (!reminder) return;
    
    reminder.active = true;
    saveReminders();
    displayReminders();
    
    // Setup timer for this reminder
    setupReminderTimer(reminder);
    
    window.MediCare.showNotification(
        `Pengingat ${reminder.medicineName} telah diaktifkan!`, 
        'success'
    );
}

function stopReminder(index) {
    const reminder = reminders[index];
    if (!reminder) return;
    
    reminder.active = false;
    saveReminders();
    displayReminders();
    
    // Clear timer for this reminder
    if (activeTimers[reminder.id]) {
        clearTimeout(activeTimers[reminder.id]);
        delete activeTimers[reminder.id];
    }
    
    window.MediCare.showNotification(
        `Pengingat ${reminder.medicineName} telah dihentikan!`, 
        'info'
    );
}

function editReminder(index) {
    const reminder = reminders[index];
    if (!reminder) return;
    
    // Populate form with existing data
    document.getElementById('medicineName').value = reminder.medicineName;
    document.getElementById('dosage').value = reminder.dosage;
    document.getElementById('frequency').value = reminder.frequency.toString();
    document.getElementById('startTime').value = reminder.startTime;
    document.getElementById('notes').value = reminder.notes || '';
    
    // Remove old reminder
    deleteReminder(index, false);
    
    // Scroll to form
    document.getElementById('reminderForm').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
    
    window.MediCare.showNotification(
        'Data pengingat telah dimuat ke form. Silakan ubah dan simpan kembali.', 
        'info'
    );
}

function deleteReminder(index, showConfirm = true) {
    const reminder = reminders[index];
    if (!reminder) return;
    
    if (showConfirm && !confirm(`Hapus pengingat untuk ${reminder.medicineName}?`)) {
        return;
    }
    
    // Clear timer if active
    if (activeTimers[reminder.id]) {
        clearTimeout(activeTimers[reminder.id]);
        delete activeTimers[reminder.id];
    }
    
    // Remove from array
    reminders.splice(index, 1);
    saveReminders();
    displayReminders();
    
    if (showConfirm) {
        window.MediCare.showNotification(
            `Pengingat ${reminder.medicineName} telah dihapus!`, 
            'success'
        );
    }
}

// ===== TIMER MANAGEMENT =====
function setupActiveReminders() {
    reminders.forEach(reminder => {
        if (reminder.active) {
            setupReminderTimer(reminder);
        }
    });
}

function setupReminderTimer(reminder) {
    // Clear existing timer
    if (activeTimers[reminder.id]) {
        clearTimeout(activeTimers[reminder.id]);
    }
    
    const nextTimeMs = getNextReminderTime(reminder);
    const timeUntilNext = nextTimeMs - Date.now();
    
    if (timeUntilNext > 0) {
        activeTimers[reminder.id] = setTimeout(() => {
            showReminderNotification(reminder);
            
            // Setup next reminder
            if (reminder.active) {
                setupReminderTimer(reminder);
            }
        }, timeUntilNext);
        
        console.log(`Timer set for ${reminder.medicineName} in ${Math.round(timeUntilNext / 1000 / 60)} minutes`);
    }
}

function getNextReminderTime(reminder) {
    const now = new Date();
    const [hours, minutes] = reminder.startTime.split(':').map(Number);
    
    let nextTime = new Date(now);
    nextTime.setHours(hours, minutes, 0, 0);
    
    // If the start time has passed today, calculate next occurrence
    if (nextTime <= now) {
        const frequencyMs = reminder.frequency * 60 * 60 * 1000; // Convert hours to milliseconds
        const timeSinceStart = now - nextTime;
        const cyclesPassed = Math.floor(timeSinceStart / frequencyMs);
        nextTime = new Date(nextTime.getTime() + (cyclesPassed + 1) * frequencyMs);
    }
    
    return nextTime.getTime();
}

function calculateNextTime(reminder) {
    const nextTimeMs = getNextReminderTime(reminder);
    const nextTime = new Date(nextTimeMs);
    
    return nextTime.toLocaleString('id-ID', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ===== NOTIFICATION SYSTEM =====
function showReminderNotification(reminder) {
    // Update modal content
    const modal = document.getElementById('reminderModal');
    if (modal) {
        modal.querySelector('#modalMedicineName').textContent = reminder.medicineName;
        modal.querySelector('#modalDosage').textContent = reminder.dosage;
        modal.querySelector('#modalNotes').textContent = reminder.notes || 'Tidak ada catatan khusus';
        
        // Show modal
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
        
        // Play notification sound (if supported)
        playNotificationSound();
    }
    
    // Browser notification (if permission granted)
    if (Notification.permission === 'granted') {
        new Notification('🔔 Waktunya Minum Obat!', {
            body: `${reminder.medicineName} - ${reminder.dosage}`,
            icon: 'assets/img/pill-icon.png',
            requireInteraction: true
        });
    }
    
    // Console log for debugging
    console.log('Reminder notification shown for:', reminder.medicineName);
}

function playNotificationSound() {
    // Create audio context for notification sound
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio notification not supported:', error);
    }
}

function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                window.MediCare.showNotification(
                    'Notifikasi browser telah diaktifkan untuk pengingat obat!', 
                    'success'
                );
            }
        });
    }
}

// ===== QUICK ACTION FUNCTIONS =====
function markAsTaken(reminderId) {
    // Find and update reminder
    const reminder = reminders.find(r => r.id === reminderId);
    if (reminder) {
        // Log the action (could be expanded for history tracking)
        console.log(`${reminder.medicineName} marked as taken at`, new Date());
        
        // Show confirmation
        window.MediCare.showNotification(
            `✅ ${reminder.medicineName} telah diminum!`, 
            'success'
        );
    }
}

function snoozeReminder(reminderId, minutes = 10) {
    const reminder = reminders.find(r => r.id === reminderId);
    if (reminder && activeTimers[reminder.id]) {
        // Clear current timer
        clearTimeout(activeTimers[reminder.id]);
        
        // Set new timer for snooze duration
        activeTimers[reminder.id] = setTimeout(() => {
            showReminderNotification(reminder);
            
            // Resume normal schedule after snooze
            if (reminder.active) {
                setupReminderTimer(reminder);
            }
        }, minutes * 60 * 1000);
        
        window.MediCare.showNotification(
            `⏰ Pengingat ${reminder.medicineName} ditunda ${minutes} menit`, 
            'info'
        );
    }
}

// ===== IMPORT/EXPORT FUNCTIONS =====
function exportReminders() {
    const dataStr = JSON.stringify(reminders, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `medicare-reminders-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    window.MediCare.showNotification(
        'Data pengingat berhasil diekspor!', 
        'success'
    );
}

function importReminders(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedReminders = JSON.parse(e.target.result);
            
            if (Array.isArray(importedReminders)) {
                reminders = [...reminders, ...importedReminders];
                saveReminders();
                displayReminders();
                setupActiveReminders();
                
                window.MediCare.showNotification(
                    `${importedReminders.length} pengingat berhasil diimpor!`, 
                    'success'
                );
            } else {
                throw new Error('Format file tidak valid');
            }
        } catch (error) {
            window.MediCare.showNotification(
                'Gagal mengimpor file: ' + error.message, 
                'error'
            );
        }
    };
    
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
}

// ===== TEST FUNCTION =====
function testForm() {
    console.log('🧪 Testing form functionality...');
    
    // Test form elements
    const form = document.getElementById('reminderForm');
    const medicineName = document.getElementById('medicineName');
    const dosage = document.getElementById('dosage');
    const frequency = document.getElementById('frequency');
    const startTime = document.getElementById('startTime');
    const notes = document.getElementById('notes');
    
    console.log('Form elements:', {
        form: !!form,
        medicineName: !!medicineName,
        dosage: !!dosage,
        frequency: !!frequency,
        startTime: !!startTime,
        notes: !!notes
    });
    
    // Fill with test data
    if (medicineName) medicineName.value = 'Test Paracetamol';
    if (dosage) dosage.value = '500mg';
    if (frequency) frequency.value = '8';
    if (startTime) startTime.value = '08:00';
    if (notes) notes.value = 'Test pengingat dari tombol test';
    
    console.log('✅ Form filled with test data');
    alert('Form telah diisi dengan data test. Silakan klik "Simpan Pengingat"');
}

// ===== URL PARAMETER HANDLING =====
function loadFromURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.has('medicineName')) {
        const medicineName = decodeURIComponent(urlParams.get('medicineName'));
        const dosage = decodeURIComponent(urlParams.get('dosage') || '1 tablet');
        const frequency = urlParams.get('frequency') || '8';
        const startTime = urlParams.get('startTime') || '08:00';
        const notes = decodeURIComponent(urlParams.get('notes') || '');
        
        // Populate form
        document.getElementById('medicineName').value = medicineName;
        document.getElementById('dosage').value = dosage;
        document.getElementById('frequency').value = frequency;
        document.getElementById('startTime').value = startTime;
        document.getElementById('notes').value = notes;
        
        console.log('Loaded from URL params:', { medicineName, dosage, frequency, startTime, notes });
        
        // Show notification
        setTimeout(() => {
            window.MediCare.showNotification(
                `Data obat ${medicineName} telah dimuat ke form. Silakan sesuaikan dan simpan.`, 
                'info'
            );
        }, 500);
        
        // Clear URL params to clean up the URL
        const newURL = window.location.protocol + "//" + window.location.host + window.location.pathname;
        window.history.replaceState({path: newURL}, '', newURL);
    }
}

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Content Loaded - Initializing reminder functionality...');
    
    // Check if all required dependencies are available
    console.log('📦 Dependencies check:', {
        bootstrap: typeof bootstrap !== 'undefined',
        MediCare: typeof window.MediCare !== 'undefined',
        localStorage: typeof localStorage !== 'undefined'
    });
    
    // Load existing reminders
    loadReminders();
    
    // Load data from URL parameters if any
    loadFromURLParams();
    
    // Setup form submission
    const reminderForm = document.getElementById('reminderForm');
    if (reminderForm) {
        reminderForm.addEventListener('submit', addReminder);
        console.log('Form event listener attached');
    } else {
        console.error('Reminder form not found!');
    }
    
    // Request notification permission
    requestNotificationPermission();
    
    // Set default start time to current time if not already set
    const startTimeInput = document.getElementById('startTime');
    if (startTimeInput && !startTimeInput.value) {
        const now = new Date();
        const timeString = now.toTimeString().slice(0, 5);
        startTimeInput.value = timeString;
    }
    
    console.log('✅ Medicine reminder functionality initialized! ⏰');
});

// Make test function globally available
window.testForm = testForm;

// ===== CLEANUP ON PAGE UNLOAD =====
window.addEventListener('beforeunload', function() {
    // Clear all timers to prevent memory leaks
    Object.values(activeTimers).forEach(timer => clearTimeout(timer));
});

// ===== VISIBILITY API FOR BETTER PERFORMANCE =====
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Page is hidden, could pause some operations if needed
        console.log('Page hidden, timers continue in background');
    } else {
        // Page is visible again, refresh display
        displayReminders();
        console.log('Page visible, refreshing display');
    }
});
