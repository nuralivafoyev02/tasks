const express = require('express');
const path = require('path');
const { kv } = require('@vercel/kv'); // Vercel bazasi
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- YORDAMCHI FUNKSIYALAR ---

// Bazadan o'qish (Async bo'lishi shart)
const readDB = async () => {
    try {
        // 'tasks' kaliti bo'yicha ma'lumotni olamiz
        const data = await kv.get('tasks');
        return data || []; // Agar bo'sh bo'lsa, array qaytar
    } catch (error) {
        console.error("Bazadan o'qishda xatolik:", error);
        return [];
    }
};

// Bazaga yozish
const writeDB = async (data) => {
    try {
        await kv.set('tasks', data);
    } catch (error) {
        console.error("Bazaga yozishda xatolik:", error);
    }
};

// --- API YO'LLARI ---

// 1. Olish
app.get('/api/tasks', async (req, res) => {
    const tasks = await readDB();
    res.json(tasks);
});

// 2. Qo'shish
app.post('/api/tasks', async (req, res) => {
    const tasks = await readDB();
    const newTask = {
        id: Date.now(),
        title: req.body.title,
        status: req.body.status || 'Yangi',
        due_date: req.body.due_date,
        created_at: new Date().toISOString()
    };
    tasks.unshift(newTask);
    await writeDB(tasks);
    res.json(newTask);
});

// 3. Yangilash
app.put('/api/tasks/:id', async (req, res) => {
    let tasks = await readDB();
    const id = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === id);
    
    if (taskIndex > -1) {
        tasks[taskIndex].status = req.body.status;
        await writeDB(tasks);
        res.json(tasks[taskIndex]);
    } else {
        res.status(404).json({ error: "Topilmadi" });
    }
});

// 4. O'chirish
app.delete('/api/tasks/:id', async (req, res) => {
    let tasks = await readDB();
    const id = parseInt(req.params.id);
    const newTasks = tasks.filter(t => t.id !== id);
    await writeDB(newTasks);
    res.json({ success: true });
});

// Frontendni uzatish
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server ishladi: http://localhost:${PORT}`);
});