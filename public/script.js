// --- O'ZGARUVCHILAR ---
const loginContainer = document.getElementById('login-container');
const appContainer = document.getElementById('app-container');
const themeToggle = document.getElementById('theme-toggle');
const taskList = document.getElementById('task-list');
const modal = document.getElementById('task-modal');

// Login ma'lumotlari
const ADMIN_USER = 'nuralivafoyev';
const ADMIN_PASS = 'nuralivafoyev';

// --- TIZIMGA KIRISH (LOGIN) ---
function checkAuth() {
    if (localStorage.getItem('isLoggedIn') === 'true') {
        loginContainer.classList.remove('active');
        appContainer.classList.add('show');
        loadTasks();
    }
}

document.getElementById('login-btn').addEventListener('click', () => {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const errorMsg = document.getElementById('login-error');

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        localStorage.setItem('isLoggedIn', 'true');
        checkAuth();
    } else {
        errorMsg.textContent = "Login yoki parol noto'g'ri!";
        setTimeout(() => errorMsg.textContent = '', 3000);
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    location.reload();
});

// --- DARK MODE ---
let isDark = localStorage.getItem('theme') === 'dark';
if (isDark) {
    document.body.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
});

// --- API FUNKSIYALARI ---

// 1. Vazifalarni yuklash
async function loadTasks() {
    taskList.innerHTML = '<div style="grid-column:1/-1; text-align:center;">Yuklanmoqda...</div>';
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.error(err);
        taskList.innerHTML = '<div style="color:red; text-align:center;">Server bilan aloqa yo\'q!</div>';
    }
}

// 2. Ekranga chizish
function renderTasks(tasks) {
    taskList.innerHTML = '';
    if (tasks.length === 0) {
        taskList.innerHTML = '<div style="grid-column:1/-1; text-align:center; opacity:0.6;">Vazifalar mavjud emas.</div>';
        return;
    }

    tasks.forEach(task => {
        const el = document.createElement('div');
        el.className = `glass-card task-card status-${task.status}`; // Border rangi uchun
        
        // Sanani formatlash
        const dateObj = new Date(task.due_date);
        const dateStr = task.due_date ? dateObj.toLocaleDateString('uz-UZ') : 'Muddatsiz';

        el.innerHTML = `
            <h3>${task.title}</h3>
            <div class="task-meta">
                <span><i class="fa-regular fa-calendar"></i> ${dateStr}</span>
                <span class="status-badge status-${task.status}">${task.status}</span>
            </div>
            <div class="card-actions">
                <button class="icon-btn" onclick="cycleStatus(${task.id}, '${task.status}')" title="Statusni o'zgartirish">
                    <i class="fa-solid fa-rotate"></i> Status
                </button>
                <button class="icon-btn delete" onclick="deleteTask(${task.id})" title="O'chirish">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        taskList.appendChild(el);
    });
}

// 3. Statusni aylantirish (Yangi -> Jarayonda -> ...)
window.cycleStatus = async (id, currentStatus) => {
    const statuses = ['Yangi', 'Jarayonda', 'Kelishildi', 'Bajarildi'];
    let idx = statuses.indexOf(currentStatus);
    let nextStatus = statuses[(idx + 1) % statuses.length]; // Keyingisiga o'tish

    await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
    });
    loadTasks(); // Qayta yuklash
};

// 4. O'chirish
window.deleteTask = async (id) => {
    if (confirm("Bu vazifani o'chirmoqchimisiz?")) {
        await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        loadTasks();
    }
};

// 5. Yangi vazifa qo'shish
const form = document.getElementById('task-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('t-title').value;
    const status = document.getElementById('t-status').value;
    const date = document.getElementById('t-date').value;

    await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, status, due_date: date })
    });

    modal.classList.remove('active');
    form.reset();
    loadTasks();
});

// --- MODAL BOSHQARUVI ---
const addBtn = document.getElementById('add-task-btn');
const closeBtn = document.querySelector('.close-modal');

addBtn.addEventListener('click', () => modal.classList.add('active'));
closeBtn.addEventListener('click', () => modal.classList.remove('active'));
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
});

// Ilovani ishga tushirish
checkAuth();