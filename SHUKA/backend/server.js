const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../frontend')); // Отдаем фронтенд

// Простая файловая "база данных"
const DB_FILE = path.join(__dirname, 'database.json');

// Функция для чтения БД
function readDB() {
    try {
        if (fs.existsSync(DB_FILE)) {
            const data = fs.readFileSync(DB_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading DB:', error);
    }
    return { resumes: [] };
}

// Функция для записи в БД
function writeDB(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing DB:', error);
        return false;
    }
}

// API Роуты

// 1. Сохранить резюме
app.post('/api/resumes', (req, res) => {
    try {
        const resume = req.body;
        const db = readDB();
        
        // Генерируем уникальный ID и URL
        const id = nanoid(10);
        const url = resume.customUrl || id;
        const createdAt = new Date().toISOString();
        
        const newResume = {
            id,
            url,
            ...resume,
            createdAt,
            views: 0
        };
        
        db.resumes.push(newResume);
        writeDB(db);
        
        res.json({
            success: true,
            message: 'Резюме сохранено!',
            data: {
                id,
                url: `http://localhost:${PORT}/view/${url}`,
                editUrl: `http://localhost:${PORT}/edit/${id}`
            }
        });
        
    } catch (error) {
        console.error('Save error:', error);
        res.status(500).json({ success: false, error: 'Ошибка сохранения' });
    }
});

// 2. Получить все резюме
app.get('/api/resumes', (req, res) => {
    try {
        const db = readDB();
        res.json({ success: true, data: db.resumes });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка загрузки' });
    }
});

// 3. Получить резюме по ID или URL
app.get('/api/resumes/:id', (req, res) => {
    try {
        const { id } = req.params;
        const db = readDB();
        
        const resume = db.resumes.find(r => r.id === id || r.url === id);
        
        if (resume) {
            // Увеличиваем счетчик просмотров
            resume.views = (resume.views || 0) + 1;
            writeDB(db);
            
            res.json({ success: true, data: resume });
        } else {
            res.status(404).json({ success: false, error: 'Резюме не найдено' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка загрузки' });
    }
});

// 4. Обновить резюме
app.put('/api/resumes/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const db = readDB();
        
        const index = db.resumes.findIndex(r => r.id === id);
        
        if (index !== -1) {
            db.resumes[index] = {
                ...db.resumes[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            
            writeDB(db);
            res.json({ success: true, message: 'Резюме обновлено!' });
        } else {
            res.status(404).json({ success: false, error: 'Резюме не найдено' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка обновления' });
    }
});

// 5. Удалить резюме
app.delete('/api/resumes/:id', (req, res) => {
    try {
        const { id } = req.params;
        const db = readDB();
        
        const newResumes = db.resumes.filter(r => r.id !== id);
        
        if (newResumes.length !== db.resumes.length) {
            db.resumes = newResumes;
            writeDB(db);
            res.json({ success: true, message: 'Резюме удалено!' });
        } else {
            res.status(404).json({ success: false, error: 'Резюме не найдено' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка удаления' });
    }
});

// 6. Статистика
app.get('/api/stats', (req, res) => {
    try {
        const db = readDB();
        const stats = {
            totalResumes: db.resumes.length,
            totalViews: db.resumes.reduce((sum, r) => sum + (r.views || 0), 0),
            recentResumes: db.resumes
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5)
        };
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка статистики' });
    }
});

// 7. Страница просмотра резюме (публичная)
app.get('/view/:url', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/view.html'));
});

// 8. Страница редактирования
app.get('/edit/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен: http://localhost:${PORT}`);
    console.log(`📁 API доступен: http://localhost:${PORT}/api/resumes`);
    console.log(`📊 Статистика: http://localhost:${PORT}/api/stats`);
});