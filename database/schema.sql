-- Rana Jbeily Blog - SQLite / MySQL Compatible Database Schema
-- Designed for easy deployment with Node.js (SQLite) or PHP/MySQL

CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Articles', 'Faith & Christianity', 'Personal Reflections')),
    excerpt TEXT,
    content TEXT NOT NULL,
    image_url VARCHAR(500),
    date_published DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Seed Initial Sample Articles
INSERT INTO articles (title, category, excerpt, content, image_url, date_published) VALUES
(
    'Whispers of Grace in Everyday Moments',
    'Faith & Christianity',
    'Finding quiet peace and God''s gentle presence in the middle of busy mornings and simple routines.',
    'Sometimes we look for faith in grand, dramatic moments, forgetting that grace often speaks in whispers.

When I sit with my morning coffee and open my notebook, I am reminded that you do not need complicated theology to feel close to God. A simple prayer of gratitude, a kind word to a neighbor in Lebanon, or pausing to breathe when life feels overwhelming—these are the places where faith becomes real.

As a beginner writer, I am learning that honesty matters more than big words. Whether you are having a joyful week or carrying a heavy heart, may you notice the small lights placed along your path today.',
    'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80',
    '2026-12-01'
),
(
    'Learning to Write Without Fear',
    'Personal Reflections',
    'Why I decided to start sharing my thoughts in plain, honest words without waiting to become an expert.',
    'For a long time, I thought writing belonged only to people with big vocabularies and years of experience. Every time I opened a blank page, I hesitated.

Then I realized something simple: the best conversations we have in real life are warm, clear, and honest. We do not speak in riddles when we care about someone—we speak from the heart.

This blog is my open notebook. Here, I share what I am learning, what makes me pause, and the questions I am exploring. You do not need to be an expert to enjoy an idea or leave a thought. Welcome to my space.',
    'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80',
    '2026-12-05'
),
(
    'Small Habits That Bring Calm to a Busy Mind',
    'Articles',
    'Three gentle practices—walking without a phone, writing three honest sentences, and resting well.',
    'Life moves fast, and our minds often carry ten conversations at once. Over the past few months, I have been testing small, realistic ways to slow down.

1. A Ten-Minute Walk Without Screens: Stepping outside and noticing the sky, the trees, and the air resets my focus faster than scrolling ever could.

2. Writing Three Simple Sentences: Before sleep, I write one thing I am grateful for, one thing I learned, and one thing I am letting go of.

3. Giving Yourself Permission to Be a Beginner: Whether it is writing, cooking, or learning a new skill, joy returns the moment we stop demanding perfection.',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80',
    '2026-12-09'
);

INSERT INTO likes (article_id, full_name) VALUES
(1, 'Sarah Haddad'),
(1, 'Marc Khoury'),
(2, 'Elena Mansour');

INSERT INTO comments (article_id, full_name, comment_text) VALUES
(1, 'Sarah Haddad', 'Thank you Rana! Your simple and warm words really touched my heart today.'),
(2, 'Marc Khoury', 'Keep writing! Your honesty makes this blog feel like talking to a good friend.');
