const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Admin credentials (change in production via environment variables)
const ADMIN_USERNAME = process.env.ADMIN_USER || 'rana';
const ADMIN_PASSWORD = process.env.ADMIN_PASS || 'RanaBlog2026!';
const ADMIN_TOKEN = 'rana-admin-session-token-2026';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files and uploaded images
app.use(express.static((fs.existsSync(path.join(__dirname, 'frontend')) ? path.join(__dirname, 'frontend') : path.join(__dirname, '../frontend'))));
app.use('/uploads', express.static((fs.existsSync(path.join(__dirname, 'uploads')) ? path.join(__dirname, 'uploads') : path.join(__dirname, '../uploads'))));

// Configure Multer for Article Image Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = (fs.existsSync(path.join(__dirname, 'uploads')) ? path.join(__dirname, 'uploads') : path.join(__dirname, '../uploads'));
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Initialize SQLite Database
const dbPath = (fs.existsSync(path.join(__dirname, 'database')) ? path.join(__dirname, 'database/blog.db') : path.join(__dirname, '../database/blog.db'));
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database opening error:', err.message);
    } else {
        console.log('Connected to SQLite database at', dbPath);
        initializeDatabase();
    }
});

function initializeDatabase() {
    const schemaPath = (fs.existsSync(path.join(__dirname, 'database/schema.sql')) ? path.join(__dirname, 'database/schema.sql') : path.join(__dirname, '../database/schema.sql'));
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='articles'", (err, row) => {
        if (!row) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            db.exec(schema, (execErr) => {
                if (execErr) console.error('Error initializing schema:', execErr.message);
                else console.log('Database tables & initial posts seeded.');
            });
        }
    });
}

// Middleware to verify Admin Token
function requireAdmin(req, res, next) {
    const token = req.headers['x-admin-token'];
    if (token === ADMIN_TOKEN) {
        return next();
    }
    return res.status(401).json({ error: 'Unauthorized: Admin access required.' });
}

// ==================== AUTH ROUTE ====================
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        return res.json({ success: true, token: ADMIN_TOKEN });
    }
    return res.status(401).json({ success: false, error: 'Invalid username or password.' });
});

// ==================== PUBLIC BLOG ROUTES ====================
// Get all articles with likes & comments
app.get('/api/articles', (req, res) => {
    const { category } = req.query;
    let query = 'SELECT * FROM articles ORDER BY date_published DESC, id DESC';
    let params = [];

    if (category && category !== 'All') {
        query = 'SELECT * FROM articles WHERE category = ? ORDER BY date_published DESC, id DESC';
        params = [category];
    }

    db.all(query, params, (err, articles) => {
        if (err) return res.status(500).json({ error: err.message });

        db.all('SELECT * FROM likes ORDER BY created_at DESC', [], (likeErr, likes) => {
            if (likeErr) return res.status(500).json({ error: likeErr.message });

            db.all('SELECT * FROM comments ORDER BY created_at DESC', [], (commErr, comments) => {
                if (commErr) return res.status(500).json({ error: commErr.message });

                const enriched = articles.map(article => ({
                    ...article,
                    likes: likes.filter(l => l.article_id === article.id),
                    comments: comments.filter(c => c.article_id === article.id)
                }));

                res.json(enriched);
            });
        });
    });
});

// Add a Like (Full Name only)
app.post('/api/articles/:id/likes', (req, res) => {
    const articleId = req.params.id;
    const { full_name } = req.body;

    if (!full_name || !full_name.trim()) {
        return res.status(400).json({ error: 'Please enter your full name to like this article.' });
    }

    db.run(
        'INSERT INTO likes (article_id, full_name) VALUES (?, ?)',
        [articleId, full_name.trim()],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, article_id: Number(articleId), full_name: full_name.trim() });
        }
    );
});

// Add a Comment (Full Name + Comment)
app.post('/api/articles/:id/comments', (req, res) => {
    const articleId = req.params.id;
    const { full_name, comment_text } = req.body;

    if (!full_name || !full_name.trim() || !comment_text || !comment_text.trim()) {
        return res.status(400).json({ error: 'Full name and comment are required.' });
    }

    db.run(
        'INSERT INTO comments (article_id, full_name, comment_text) VALUES (?, ?, ?)',
        [articleId, full_name.trim(), comment_text.trim()],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({
                id: this.lastID,
                article_id: Number(articleId),
                full_name: full_name.trim(),
                comment_text: comment_text.trim(),
                created_at: new Date().toISOString()
            });
        }
    );
});

// ==================== ADMIN CRUD ROUTES ====================
// Create new article
app.post('/api/admin/articles', requireAdmin, upload.single('image_file'), (req, res) => {
    const { title, category, excerpt, content, date_published, image_url } = req.body;
    const finalImage = req.file ? `/uploads/${req.file.filename}` : (image_url || '');

    if (!title || !category || !content || !date_published) {
        return res.status(400).json({ error: 'Title, type of article, content, and date published are required.' });
    }

    db.run(
        `INSERT INTO articles (title, category, excerpt, content, image_url, date_published)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [title.trim(), category, excerpt || content.substring(0, 150) + '...', content, finalImage, date_published],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID });
        }
    );
});

// Update existing article
app.put('/api/admin/articles/:id', requireAdmin, upload.single('image_file'), (req, res) => {
    const { id } = req.params;
    const { title, category, excerpt, content, date_published, image_url } = req.body;

    db.get('SELECT * FROM articles WHERE id = ?', [id], (err, existing) => {
        if (err || !existing) return res.status(404).json({ error: 'Article not found.' });

        const finalImage = req.file ? `/uploads/${req.file.filename}` : (image_url !== undefined ? image_url : existing.image_url);

        db.run(
            `UPDATE articles
             SET title = ?, category = ?, excerpt = ?, content = ?, image_url = ?, date_published = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                title || existing.title,
                category || existing.category,
                excerpt || existing.excerpt,
                content || existing.content,
                finalImage,
                date_published || existing.date_published,
                id
            ],
            function (updateErr) {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                res.json({ success: true });
            }
        );
    });
});

// Delete article
app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM articles WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        db.run('DELETE FROM likes WHERE article_id = ?', [id]);
        db.run('DELETE FROM comments WHERE article_id = ?', [id]);
        res.json({ success: true });
    });
});

// Delete a specific like (Admin moderation)
app.delete('/api/admin/likes/:id', requireAdmin, (req, res) => {
    db.run('DELETE FROM likes WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Delete a specific comment (Admin moderation)
app.delete('/api/admin/comments/:id', requireAdmin, (req, res) => {
    db.run('DELETE FROM comments WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Fallback to frontend index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`Rana Jbeily Blog running at http://localhost:${PORT}`);
});
