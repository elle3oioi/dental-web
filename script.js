// =============================================
// DR. CARLOTA ILAO DENTAL CLINIC - SCRIPT.JS
// =============================================

const services = [
    { id: 1, name: "Tooth Extraction", minPrice: 1000, description: "Safe and painless tooth extraction.", price: "₱1,000 - ₱15,000", icon: "fas fa-tooth" },
    { id: 2, name: "Root Canal Treatment", minPrice: 5000, description: "Advanced endodontic treatment.", price: "₱5,000 - ₱8,000", icon: "fas fa-tree" },
    { id: 3, name: "Teeth Whitening", minPrice: 10000, description: "Professional teeth whitening service.", price: "₱10,000 - ₱25,000", icon: "fas fa-star" },
    { id: 4, name: "Crown and Bridges", minPrice: 3000, description: "Custom-made crowns and bridges.", price: "₱3,000 - ₱25,000", icon: "fas fa-crown" },
    { id: 5, name: "Complete Denture", minPrice: 12000, description: "High-quality custom-fitted dentures.", price: "₱12,000 - ₱60,000", icon: "fas fa-teeth-open" },
    { id: 6, name: "Veneers", minPrice: 4000, description: "Thin shells for a perfect smile.", price: "₱4,000 - ₱20,000", icon: "fas fa-gem" },
    { id: 7, name: "Braces", minPrice: 5000, description: "Orthodontic treatment.", price: "₱5,000 - ₱10,000", icon: "fas fa-cogs" },
    { id: 8, name: "Orthodontic Adjustment", minPrice: 750, description: "Regular adjustments for braces.", price: "₱750 - ₱1,350", icon: "fas fa-wrench" }
];

const timeSlots = ["8:30 AM","9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","1:00 PM","1:30 PM","2:00 PM","2:30 PM","3:00 PM","3:30 PM","4:00 PM"];

// ---- STORAGE KEYS ----
const STORAGE_USERS        = 'dental_users';
const STORAGE_CURRENT      = 'dental_current_user';
const STORAGE_APPOINTMENTS = 'dental_appointments';

const ADMIN_CREDS = { username: 'admin', password: '000' };

// ---- HELPERS ----
function getSavedUsers()     { return JSON.parse(localStorage.getItem(STORAGE_USERS)) || []; }
function saveUsers(u)        { localStorage.setItem(STORAGE_USERS, JSON.stringify(u)); }
function getCurrentUser()    { return JSON.parse(localStorage.getItem(STORAGE_CURRENT)) || null; }
function setCurrentUser(u)   { localStorage.setItem(STORAGE_CURRENT, JSON.stringify(u)); }
function clearCurrentUser()  { localStorage.removeItem(STORAGE_CURRENT); }
function getAppointments()   { return JSON.parse(localStorage.getItem(STORAGE_APPOINTMENTS)) || []; }
function saveAppointments(a) { localStorage.setItem(STORAGE_APPOINTMENTS, JSON.stringify(a)); }

// ---- LOADER HELPERS ----
// ✅ Global functions — gagamitin ng lahat ng pages (login, signup, appointment)
function showLoader(message, subMessage) {
    const overlay       = document.getElementById('toothLoadingOverlay');
    const loaderText    = document.getElementById('loaderText');
    const loaderSubText = document.getElementById('loaderSubText');
    if (loaderText)    loaderText.textContent    = message    || 'Loading...';
    if (loaderSubText) loaderSubText.textContent = subMessage || 'Please wait a moment';
    if (overlay)       overlay.classList.add('show');
}

function hideLoader() {
    const overlay = document.getElementById('toothLoadingOverlay');
    if (overlay) overlay.classList.remove('show');
}



// ---- MODAL AUTH ----
function openAuthModal(tab) {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.classList.add('active');
    switchAuthTab(tab || 'login');
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('active');
}

// ---- SWITCH AUTH TAB ----
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.auth-tab-pane').forEach(p => p.classList.toggle('active', p.id === tab + 'Pane'));
}

function showAuthError(type, msg) {
    const el = document.getElementById(type + 'Error');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function handleLogin(e) {
    e.preventDefault();
    const id   = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value.trim();

    if (!id || !pass) { showAuthError('login', 'Please fill in all fields.'); return; }

    // ✅ Validate BAGO loader — Admin check
    if (id === ADMIN_CREDS.username && pass === ADMIN_CREDS.password) {
        showLoader("Logging you in...", "Redirecting to admin panel");
        setTimeout(() => {
            hideLoader();
            setCurrentUser({ role: 'admin', username: 'admin', name: 'Administrator' });
            closeAuthModal();
            updateNav();
            window.location.href = 'admin.html';
        }, 2000);
        return;
    }

    // ✅ Validate BAGO loader — Patient check
    const users = getSavedUsers();
    const user  = users.find(u => u.email.toLowerCase() === id.toLowerCase() && u.password === pass);

    if (!user) {
        // ❌ Mali — walang loader, error lang
        showAuthError('login', 'Incorrect username or password.');
        return;
    }

    // ✅ Tama na — ipakita loader
    showLoader("Logging you in...", "Please wait a moment");
    setTimeout(() => {
        hideLoader();
        setCurrentUser({ role: 'patient', name: user.name, email: user.email });
        closeAuthModal();
        updateNav();
        // ✅ Toast lalabas AFTER loader
        showToast('Welcome back, ' + user.name + '! 😊');
    }, 2000);
}

// ✅ FIXED: Check existing account BAGO mag-loader. Toast lalabas AFTER loader.
function handleSignup(e) {
    e.preventDefault();
    const name  = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const pass  = document.getElementById('signupPass').value.trim();

    // ✅ Validate BAGO loader
    if (!name || !email || !pass) {
        showAuthError('signup', 'Please fill in all fields.');
        return;
    }
    if (pass.length < 6) {
        showAuthError('signup', 'Password must be at least 6 characters.');
        return;
    }

    const users = getSavedUsers();

    // ✅ Check existing BAGO loader
    if (users.some(u => u.email === email)) {
        // ❌ Existing na — walang loader, error lang
        showAuthError('signup', 'Username already taken. Please log in.');
        return;
    }

    // ✅ Lahat ok — ipakita loader
    showLoader("Creating your account...", "Please wait a moment");
    setTimeout(() => {
        users.push({ name, email, password: pass, createdAt: new Date().toISOString() });
        saveUsers(users);
        hideLoader();
        setCurrentUser({ role: 'patient', name, email });
        closeAuthModal();
        updateNav();
        // ✅ Toast lalabas AFTER loader
        showToast('Account created! Welcome, ' + name + '! 🎉');
    }, 2000);
}

// ---- NAV UPDATE ----
function updateNav() {
    const user      = getCurrentUser();
    const loginBtn  = document.getElementById('navLoginBtn');
    const userMenu  = document.getElementById('navUserMenu');
    const userName  = document.getElementById('navUserName');
    const adminLink = document.getElementById('navAdminLink');

    if (user) {
        if (loginBtn)  loginBtn.classList.add('hidden');
        if (userMenu)  userMenu.classList.remove('hidden');
        if (userName)  userName.textContent = user.role === 'admin' ? 'Admin' : user.name;
        if (adminLink) adminLink.classList.toggle('hidden', user.role !== 'admin');
    } else {
        if (loginBtn)  loginBtn.classList.remove('hidden');
        if (userMenu)  userMenu.classList.add('hidden');
        if (adminLink) adminLink && adminLink.classList.add('hidden');
    }
}

// ---- TOAST ----
function showToast(msg) {
    let t = document.getElementById('toastMsg');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toastMsg';
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'toast-msg show';
    setTimeout(() => t.className = 'toast-msg', 3000);
}

// ---- CALENDAR ----
let currentDate  = new Date();
let selectedDate = null;

function initCalendar() {
    const prev = document.getElementById('prevMonth');
    const next = document.getElementById('nextMonth');
    if (prev) prev.onclick = (e) => { e.preventDefault(); currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(currentDate); };
    if (next) next.onclick = (e) => { e.preventDefault(); currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(currentDate); };
    renderCalendar(currentDate);
}

function renderCalendar(date) {
    const grid   = document.getElementById('calendarGrid');
    const header = document.getElementById('currentMonthYear');
    if (!grid || !header) return;
    header.textContent = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    grid.innerHTML = '';
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
        const cell = document.createElement('div');
        cell.className = 'cal-header-cell';
        cell.textContent = d;
        grid.appendChild(cell);
    });

    const firstDay    = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const e = document.createElement('div');
        e.className = 'calendar-day disabled';
        grid.appendChild(e);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isPastCutoff = new Date().getHours() >= 16;

    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day';
        cell.textContent = day;

        const dObj = new Date(date.getFullYear(), date.getMonth(), day);
        dObj.setHours(0, 0, 0, 0);

        if (dObj < today || (dObj.getTime() === today.getTime() && isPastCutoff) || dObj.getDay() === 0) {
            cell.classList.add('disabled');
        } else {
            cell.onclick = () => selectDate(date.getFullYear(), date.getMonth(), day, cell);
        }
        grid.appendChild(cell);
    }
}

function selectDate(y, m, d, target) {
    document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
    target.classList.add('selected');
    selectedDate = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const inp = document.getElementById('selectedDate');
    if (inp) inp.value = selectedDate;
    updateAvailableTimeSlots();
}

function updateAvailableTimeSlots() {
    const container   = document.getElementById('timeSlotsContainer');
    const hiddenInput = document.getElementById('selectedTime');
    const message     = document.getElementById('timeSlotMessage');
    if (!container || !hiddenInput) return;
    container.innerHTML = '';
    if (message) message.style.display = 'none';

    const appointments = getAppointments();
    const bookedSlots  = appointments
        .filter(a => a.date === selectedDate && a.status !== 'cancelled')
        .map(a => a.time);

    timeSlots.forEach(time => {
        const btn    = document.createElement('button');
        btn.type     = 'button';
        const booked = bookedSlots.includes(time);
        btn.className = 'time-slot-btn' + (booked ? ' booked' : '');
        btn.disabled  = booked;
        btn.innerHTML = booked
            ? `${time}<span class="slot-status">Taken</span>`
            : `${time}<span class="slot-status">Available</span>`;
        if (!booked) {
            btn.onclick = () => {
                document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                hiddenInput.value = time;

                const display = document.getElementById('selectedTimeDisplay');
                const text    = document.getElementById('selectedTimeText');
                if (display && text) {
                    text.textContent = 'Time selected: ' + time;
                    display.style.display = 'block';
                }
            };
        }
        container.appendChild(btn);
    });
}

// ---- SERVICE CHECKBOXES ----
function populateServiceCheckboxes() {
    const container = document.getElementById('servicesCheckboxContainer');
    if (!container) return;
    container.innerHTML = '';
    services.forEach(service => {
        const label = document.createElement('label');
        label.className = 'service-checkbox-label';
        label.innerHTML = `<input type="checkbox" name="serviceChoice" value="${service.name}"> <span>${service.name}</span>`;
        const input = label.querySelector('input');
        input.addEventListener('change', function() {
            label.classList.toggle('checked', this.checked);
            validateServiceSelection();
            calculateTotal();
        });
        container.appendChild(label);
    });
}

function validateServiceSelection() {
    // intentionally empty — validation handled by submit handler
}

// ---- APPOINTMENT FORM ----
function initAppointmentForm() {
    const form           = document.getElementById('appointmentForm');
    if (!form) return;

    const user = getCurrentUser();

    if (!user) {
        const container = document.querySelector('.appointment-container');
        if (container) {
            container.innerHTML = `<div class="login-required-msg">
                <i class="fas fa-lock"></i>
                <h3>Login Required</h3>
                <p>Please log in or create an account to book an appointment.</p>
                <button class="btn btn-primary" onclick="openAuthModal('login')">Log In / Sign Up</button>
            </div>`;
        }
        return;
    }

    const nameField = document.getElementById('patientName');
    if (nameField) {
        if (user.role === 'patient') {
            if (!nameField.value) nameField.value = user.name;
        } else if (user.role === 'admin') {
            nameField.placeholder = "Enter patient's full name";
            nameField.value = '';
        }
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        showLoader("Booking your appointment...", "Please wait a moment");

        setTimeout(() => {
            const typedPatientName  = document.getElementById('patientName').value.trim();
            const typedPatientPhone = document.getElementById('patientPhone') ? document.getElementById('patientPhone').value.trim() : '';

            
            const time = document.getElementById('selectedTime').value;
            if (!time) { hideLoader(); showToast('Please select a time slot.'); return; }
            if (!selectedDate) { hideLoader(); showToast('Please select a date.'); return; }

            const totalAmount  = calculateTotal();
            const appointments = getAppointments();
            const conflict     = appointments.find(a => a.date === selectedDate && a.time === time && a.status !== 'cancelled');
            if (conflict) { hideLoader(); showToast('That time slot was just taken! Please pick another.'); updateAvailableTimeSlots(); return; }

            const newAppointment = {
                id:           Date.now(),
                patientName:  typedPatientName,
                patientPhone: typedPatientPhone,
                patientEmail: user.email,
                services:     selectedServices,
                totalAmount:  totalAmount,
                date:         selectedDate,
                time:         time,
                status:       'pending',
                bookedAt:     new Date().toISOString()
            };
            appointments.push(newAppointment);
            saveAppointments(appointments);

            const modalDetail = document.getElementById('modalDetail');
            if (modalDetail) {
                const dateObj       = new Date(selectedDate + 'T00:00:00');
                const formattedDate = dateObj.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
                modalDetail.innerHTML = `
                    <div class="success-detail">
                        <p>Appointment successfully booked for <strong>${typedPatientName}</strong>.</p>
                        <div class="appt-summary">
                            <div class="appt-row"><i class="fas fa-user"></i><span>Patient: ${typedPatientName}</span></div>
                            <div class="appt-row"><i class="fas fa-phone"></i><span>Contact: ${typedPatientPhone || '—'}</span></div>
                            <div class="appt-row"><i class="fas fa-calendar-check"></i><span>${formattedDate}</span></div>
                            <div class="appt-row"><i class="fas fa-clock"></i><span>${time}</span></div>
                            <div class="appt-row"><i class="fas fa-stethoscope"></i><span>${selectedServices.join(', ')}</span></div>
                            <div class="appt-row" style="margin-top:10px; font-size:1.1em;"><strong>Total: ₱${totalAmount.toLocaleString()}</strong></div>
                        </div>
                        ${user.role !== 'admin' && typedPatientPhone ? `<p class="appt-note">We will contact you shortly at ${typedPatientPhone} to confirm.</p>` : ''}
                    </div>`;
            }

            hideLoader();
            document.getElementById('successModal').style.display = 'block';

            form.reset();
            document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
            document.querySelectorAll('.service-checkbox-label').forEach(l => l.classList.remove('checked'));
            document.getElementById('selectedDate').value = '';
            document.getElementById('timeSlotsContainer').innerHTML = '';

            const totalEl = document.getElementById('totalDisplay');
            if (totalEl) totalEl.innerHTML = '';

            const msg = document.getElementById('timeSlotMessage');
            if (msg) msg.style.display = 'block';
            const disp = document.getElementById('selectedTimeDisplay');
            if (disp) disp.style.display = 'none';
            selectedDate = null;

            if (user.role === 'patient' && document.getElementById('patientName')) {
                document.getElementById('patientName').value = user.name;
            }
        }, 2500);
    });
}

// ---- LOGOUT ----
function handleLogout() {
    clearCurrentUser();
    updateNav();
    showToast('Logged out successfully.');
    if (window.location.pathname.includes('appointment') || window.location.pathname.includes('admin')) {
        window.location.href = 'index.html';
    }
}

// ---- SERVICE CARDS ----
function initServices() {
    const grid = document.getElementById('servicesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    services.forEach(s => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `<i class="${s.icon}"></i><h3>${s.name}</h3><p>${s.description}</p><div class="price">${s.price}</div>`;
        grid.appendChild(card);
    });
}

function initNavigation() {
    const toggle = document.getElementById('navToggle');
    const menu   = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    // Create overlay for close-on-outside-click (mobile)
    let overlay = document.getElementById('navOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'navOverlay';
        overlay.className = 'nav-overlay';
        document.body.appendChild(overlay);
    }

    function openMenu() {
        menu.classList.add('active');
        overlay.classList.add('active');
        toggle.innerHTML = '<i class="fas fa-times"></i>';
        toggle.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
        menu.classList.remove('active');
        overlay.classList.remove('active');
        toggle.innerHTML = '<i class="fas fa-bars"></i>';
        toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.onclick = () => menu.classList.contains('active') ? closeMenu() : openMenu();
    overlay.onclick = closeMenu;

    // Close menu when a nav link is clicked (mobile UX)
    menu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menu.classList.contains('active')) closeMenu();
    });
}

function updateFooterDate() {
    const footer = document.querySelector('.footer-bottom p');
    if (footer) footer.innerHTML = `© ${new Date().getFullYear()} Dr. Carlota Ilao Dental Clinic. All rights reserved.`;
}

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity   = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.service-card, .appointment-container').forEach(el => {
        el.style.opacity   = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition= 'all 0.6s ease';
        observer.observe(el);
    });
}

// ---- DOM READY ----
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    updateFooterDate();
    initScrollAnimations();
    updateNav();

    const authModal = document.getElementById('authModal');
    if (authModal) {
        document.querySelectorAll('.auth-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => switchAuthTab(btn.dataset.tab));
        });
        // ✅ handleLogin at handleSignup na ang may loader + toast — isang listener lang
        document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
        document.getElementById('signupForm')?.addEventListener('submit', handleSignup);
        document.getElementById('closeAuthModal')?.addEventListener('click', closeAuthModal);
        authModal.addEventListener('click', e => { if (e.target === authModal) closeAuthModal(); });
    }

    document.getElementById('navLoginBtn')?.addEventListener('click', () => openAuthModal('login'));
    document.getElementById('navLogoutBtn')?.addEventListener('click', handleLogout);

    const accountBtn      = document.getElementById('accountBtn');
    const accountDropdown = document.getElementById('accountDropdown');
    if (accountBtn && accountDropdown) {
        accountBtn.addEventListener('click', () => accountDropdown.classList.toggle('hidden'));
        document.addEventListener('click', e => {
            if (!accountBtn.contains(e.target) && !accountDropdown.contains(e.target)) {
                accountDropdown.classList.add('hidden');
            }
        });
    }

    if (document.getElementById('servicesGrid')) initServices();

    if (document.getElementById('appointmentForm') || document.querySelector('.appointment-container')) {
        const user = getCurrentUser();
        if (user) {
            initCalendar();
            populateServiceCheckboxes();
        }
        initAppointmentForm();
    }

    const successModal = document.getElementById('successModal');
    const closeBtn     = document.querySelector('#successModal .close');
    if (closeBtn) closeBtn.onclick = () => successModal.style.display = 'none';
    if (successModal) window.onclick = e => { if (e.target === successModal) successModal.style.display = 'none'; };

    const phoneInput = document.getElementById('patientPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            if (this.value.length > 11) this.value = this.value.slice(0, 11);
        });
    }

    const textInputs = [document.getElementById('patientName'), document.getElementById('signupName')];
    textInputs.forEach(input => {
        if (input) {
            input.addEventListener('input', function() {
                this.value = this.value.replace(/[0-9]/g, '');
            });
        }
    });
});