/* ==========================================================================
   Rana Jbeily Blog - Frontend Application Logic
   Supports live Node.js/SQLite Backend API + Offline LocalStorage Demo Mode
   ========================================================================== */

const API_BASE = window.location.protocol.startsWith('http') ? '/api' : null;
let articlesState = [];
let adminToken = localStorage.getItem('rana_admin_token') || '';
let activeCategoryFilter = 'All';

// Default seed articles if opened without running Node server
const FALLBACK_ARTICLES = [
    {
        id: 1,
        title: 'Whispers of Grace in Everyday Moments',
        category: 'Faith & Christianity',
        excerpt: "Finding quiet peace and God's gentle presence in the middle of busy mornings and simple routines.",
        content: "Sometimes we look for faith in grand, dramatic moments, forgetting that grace often speaks in whispers.

When I sit with my morning coffee and open my notebook, I am reminded that you do not need complicated theology to feel close to God. A simple prayer of gratitude, a kind word to a neighbor in Lebanon, or pausing to breathe when life feels overwhelming—these are the places where faith becomes real.

As a beginner writer, I am learning that honesty matters more than big words. Whether you are having a joyful week or carrying a heavy heart, may you notice the small lights placed along your path today.",
        image_url: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80',
        date_published: '2026-12-01',
        likes: [{ id: 1, full_name: 'Sarah Haddad' }, { id: 2, full_name: 'Marc Khoury' }],
        comments: [{ id: 1, full_name: 'Sarah Haddad', comment_text: 'Thank you Rana! Your simple and warm words really touched my heart today.' }]
    },
    {
        id: 2,
        title: 'Learning to Write Without Fear',
        category: 'Personal Reflections',
        excerpt: 'Why I decided to start sharing my thoughts in plain, honest words without waiting to become an expert.',
        content: "For a long time, I thought writing belonged only to people with big vocabularies and years of experience. Every time I opened a blank page, I hesitated.

Then I realized something simple: the best conversations we have in real life are warm, clear, and honest. We do not speak in riddles when we care about someone—we speak from the heart.

This blog is my open notebook. Here, I share what I am learning, what makes me pause, and the questions I am exploring. You do not need to be an expert to enjoy an idea or leave a thought. Welcome to my space.",
        image_url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80',
        date_published: '2026-12-05',
        likes: [{ id: 3, full_name: 'Elena Mansour' }],
        comments: [{ id: 2, full_name: 'Marc Khoury', comment_text: 'Keep writing! Your honesty makes this blog feel like talking to a good friend.' }]
    },
    {
        id: 3,
        title: 'Small Habits That Bring Calm to a Busy Mind',
        category: 'Articles',
        excerpt: 'Three gentle practices—walking without a phone, writing three honest sentences, and resting well.',
        content: "Life moves fast, and our minds often carry ten conversations at once. Over the past few months, I have been testing small, realistic ways to slow down.

1. A Ten-Minute Walk Without Screens: Stepping outside and noticing the sky, the trees, and the air resets my focus faster than scrolling ever could.

2. Writing Three Simple Sentences: Before sleep, I write one thing I am grateful for, one thing I learned, and one thing I am letting go of.

3. Giving Yourself Permission to Be a Beginner: Whether it is writing, cooking, or learning a new skill, joy returns the moment we stop demanding perfection.",
        image_url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80',
        date_published: '2026-12-09',
        likes: [],
        comments: []
    }
];

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ==================== DATA LAYER (API + LOCAL FALLBACK) ====================
async function loadArticles() {
    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/articles`);
            if (res.ok) {
                articlesState = await res.json();
                renderAllViews();
                return;
            }
        } catch (err) {
            console.warn('Backend server not reachable, using local storage fallback.');
        }
    }
    const stored = localStorage.getItem('rana_blog_articles');
    if (stored) {
        articlesState = JSON.parse(stored);
    } else {
        articlesState = FALLBACK_ARTICLES;
        localStorage.setItem('rana_blog_articles', JSON.stringify(articlesState));
    }
    renderAllViews();
}

function saveFallback() {
    localStorage.setItem('rana_blog_articles', JSON.stringify(articlesState));
}

// ==================== NAVIGATION & VIEW ROUTING ====================
function switchView(target) {
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.nav === target);
    });

    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));

    if (target === 'homepage') {
        document.getElementById('view-homepage').classList.add('active');
    } else if (target === 'about') {
        document.getElementById('view-about').classList.add('active');
    } else if (target === 'contact') {
        document.getElementById('view-contact').classList.add('active');
    } else {
        document.getElementById('view-articles').classList.add('active');
        if (target === 'articles') {
            setCategoryFilter('All');
        } else if (target === 'faith') {
            setCategoryFilter('Faith & Christianity');
        } else if (target === 'reflections') {
            setCategoryFilter('Personal Reflections');
        }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setCategoryFilter(category) {
    activeCategoryFilter = category;
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.filter === category);
    });

    const eyebrow = document.getElementById('categoryEyebrow');
    const heading = document.getElementById('categoryHeading');

    if (category === 'All') {
        eyebrow.textContent = 'All Writings';
        heading.textContent = 'Articles & Reflections';
    } else {
        eyebrow.textContent = 'Category';
        heading.textContent = category;
    }
    renderCategoryGrid();
}

// ==================== RENDERING BENTO HERO & ARTICLE GRIDS ====================
function createBentoCardHTML(article, indexLabel) {
    const fallbackImg = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80';
    return `
        <article class="bento-post-card" onclick="openArticleReader(${article.id})">
            <img src="${article.image_url || fallbackImg}" alt="${article.title}" class="card-bg" />
            <div class="bento-card-top-pills">
                <span class="glass-pill">${article.category}</span>
                <span class="glass-pill">${formatDate(article.date_published)}</span>
            </div>
            <div class="bento-card-bottom">
                <span class="bento-index">${indexLabel}</span>
                <h3 class="bento-card-title">${article.title}</h3>
            </div>
            <div class="bento-arrow-cutout">
                <span class="arrow-circle">&#8599;</span>
            </div>
        </article>
    `;
}

function createArticleCardHTML(article) {
    const fallbackImg = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80';
    const likesCount = (article.likes || []).length;
    const commentsCount = (article.comments || []).length;

    return `
        <article class="article-card">
            <img src="${article.image_url || fallbackImg}" alt="${article.title}" class="article-card-img" onclick="openArticleReader(${article.id})" style="cursor:pointer;" />
            <div class="article-card-body">
                <div class="article-meta-row">
                    <span class="category-badge">${article.category}</span>
                    <span class="article-date">${formatDate(article.date_published)}</span>
                </div>
                <h3 class="article-card-title" onclick="openArticleReader(${article.id})">${article.title}</h3>
                <p class="article-card-excerpt">${article.excerpt || ''}</p>
                <div class="article-card-footer">
                    <div class="engagement-stats">
                        <span>&hearts; ${likesCount}</span>
                        <span>&#128172; ${commentsCount}</span>
                    </div>
                    <button class="read-more-link" onclick="openArticleReader(${article.id})">Read &amp; Comment &rarr;</button>
                </div>
            </div>
        </article>
    `;
}

function renderAllViews() {
    // 1. Bento Left (001, 002) & Bento Right (003)
    const leftContainer = document.getElementById('bentoLeftCards');
    const rightContainer = document.getElementById('bentoRightCard');

    const topThree = articlesState.slice(0, 3);
    leftContainer.innerHTML = topThree.slice(0, 2)
        .map((art, idx) => createBentoCardHTML(art, `00${idx + 1}`))
        .join('');

    rightContainer.innerHTML = topThree[2]
        ? createBentoCardHTML(topThree[2], '003')
        : '';

    // 2. Homepage Recent Grid
    document.getElementById('homeRecentGrid').innerHTML = articlesState
        .map(createArticleCardHTML)
        .join('');

    // 3. Category Page Grid
    renderCategoryGrid();

    // 4. Admin Articles List
    renderAdminArticlesList();
}

function renderCategoryGrid() {
    const filtered = activeCategoryFilter === 'All'
        ? articlesState
        : articlesState.filter(a => a.category === activeCategoryFilter);

    const grid = document.getElementById('categoryArticlesGrid');
    if (filtered.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-secondary);">No articles published in this category yet.</p>`;
        return;
    }
    grid.innerHTML = filtered.map(createArticleCardHTML).join('');
}

// ==================== ARTICLE READER, LIKES & COMMENTS (FULL NAME ONLY) ====================
function openArticleReader(articleId) {
    const article = articlesState.find(a => a.id === articleId);
    if (!article) return;

    const modal = document.getElementById('articleModal');
    const container = document.getElementById('articleReaderContent');
    const fallbackImg = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80';

    const paragraphs = (article.content || '')
        .split('
')
        .filter(p => p.trim() !== '')
        .map(p => `<p>${p}</p>`)
        .join('');

    const likersHTML = (article.likes || []).length
        ? article.likes.map(l => `<span class="liker-tag">&hearts; ${l.full_name}</span>`).join('')
        : `<span style="font-size:0.82rem; color:var(--text-secondary);">Be the first to like this post!</span>`;

    const commentsHTML = (article.comments || []).length
        ? article.comments.map(c => `
            <div class="comment-item">
                <strong>${c.full_name}</strong>
                <span>${c.comment_text}</span>
            </div>
        `).join('')
        : `<p style="font-size:0.84rem; color:var(--text-secondary);">No comments yet. Share a thought below!</p>`;

    container.innerHTML = `
        <img src="${article.image_url || fallbackImg}" alt="${article.title}" class="reader-cover" />
        <div class="article-meta-row">
            <span class="category-badge">${article.category}</span>
            <span class="article-date">Published on ${formatDate(article.date_published)}</span>
        </div>
        <h2 class="reader-title">${article.title}</h2>
        <div class="reader-body">${paragraphs}</div>

        <div class="interaction-box">
            <!-- Like Box: Insert Full Name Only -->
            <div class="like-panel">
                <h4>Like this Article (${(article.likes || []).length})</h4>
                <p style="font-size:0.82rem; color:var(--text-secondary);">Enter your full name to add a like:</p>
                <form class="inline-name-box" onsubmit="submitLike(event, ${article.id})">
                    <input type="text" id="likeFullNameInput" placeholder="Your Full Name" required />
                    <button type="submit" class="btn-dark-pill">&hearts; Like</button>
                </form>
                <div class="likers-pills">${likersHTML}</div>
            </div>

            <!-- Comment Box: Insert Full Name + Thought -->
            <div class="comment-panel">
                <h4>Leave a Thought (${(article.comments || []).length})</h4>
                <form class="styled-form" style="margin-top:8px;" onsubmit="submitComment(event, ${article.id})">
                    <input type="text" id="commentFullNameInput" placeholder="Your Full Name" required style="padding:9px 12px; border-radius:999px; border:1px solid var(--border-subtle); background:var(--bg-canvas);" />
                    <textarea id="commentTextInput" rows="2" placeholder="Write your comment..." required style="padding:9px 12px; border-radius:12px; border:1px solid var(--border-subtle); background:var(--bg-canvas); font-family:inherit;"></textarea>
                    <button type="submit" class="btn-dark-pill">Post Comment</button>
                </form>
                <div class="comment-list">${commentsHTML}</div>
            </div>
        </div>
    `;

    modal.classList.add('open');
}

async function submitLike(e, articleId) {
    e.preventDefault();
    const input = document.getElementById('likeFullNameInput');
    const fullName = input.value.trim();
    if (!fullName) return;

    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/articles/${articleId}/likes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name: fullName })
            });
            if (res.ok) {
                await loadArticles();
                openArticleReader(articleId);
                return;
            }
        } catch (err) {}
    }

    const article = articlesState.find(a => a.id === articleId);
    article.likes = article.likes || [];
    article.likes.unshift({ id: Date.now(), full_name: fullName });
    saveFallback();
    renderAllViews();
    openArticleReader(articleId);
}

async function submitComment(e, articleId) {
    e.preventDefault();
    const nameInput = document.getElementById('commentFullNameInput');
    const textInput = document.getElementById('commentTextInput');
    const fullName = nameInput.value.trim();
    const commentText = textInput.value.trim();
    if (!fullName || !commentText) return;

    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/articles/${articleId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name: fullName, comment_text: commentText })
            });
            if (res.ok) {
                await loadArticles();
                openArticleReader(articleId);
                return;
            }
        } catch (err) {}
    }

    const article = articlesState.find(a => a.id === articleId);
    article.comments = article.comments || [];
    article.comments.unshift({ id: Date.now(), full_name: fullName, comment_text: commentText });
    saveFallback();
    renderAllViews();
    openArticleReader(articleId);
}

// ==================== BACKEND ADMIN CMS LOGIC ====================
function updateAdminUIState() {
    const loginView = document.getElementById('adminLoginView');
    const dashView = document.getElementById('adminDashboardView');
    if (adminToken) {
        loginView.classList.add('hidden');
        dashView.classList.remove('hidden');
        renderAdminArticlesList();
    } else {
        loginView.classList.remove('hidden');
        dashView.classList.add('hidden');
    }
}

document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('adminUser').value.trim();
    const password = document.getElementById('adminPass').value;
    const errorEl = document.getElementById('adminLoginError');
    errorEl.textContent = '';

    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok && data.token) {
                adminToken = data.token;
                localStorage.setItem('rana_admin_token', adminToken);
                updateAdminUIState();
                return;
            } else {
                errorEl.textContent = data.error || 'Invalid credentials.';
                return;
            }
        } catch (err) {}
    }

    // Offline fallback check
    if (username === 'rana' && password === 'RanaBlog2026!') {
        adminToken = 'local-admin-token';
        localStorage.setItem('rana_admin_token', adminToken);
        updateAdminUIState();
    } else {
        errorEl.textContent = 'Invalid username or password. (Default: rana / RanaBlog2026!)';
    }
});

document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    adminToken = '';
    localStorage.removeItem('rana_admin_token');
    updateAdminUIState();
});

// Create or Update Article Form Submit
document.getElementById('articleForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('editArticleId').value;
    const title = document.getElementById('artTitle').value.trim();
    const category = document.getElementById('artCategory').value;
    const date_published = document.getElementById('artDate').value;
    const image_url = document.getElementById('artImageUrl').value.trim();
    const excerpt = document.getElementById('artExcerpt').value.trim();
    const content = document.getElementById('artContent').value.trim();
    const fileInput = document.getElementById('artImageFile');

    if (API_BASE) {
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('category', category);
            formData.append('date_published', date_published);
            formData.append('image_url', image_url);
            formData.append('excerpt', excerpt || content.substring(0, 140) + '...');
            formData.append('content', content);
            if (fileInput.files[0]) {
                formData.append('image_file', fileInput.files[0]);
            }

            const url = editId ? `${API_BASE}/admin/articles/${editId}` : `${API_BASE}/admin/articles`;
            const method = editId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'x-admin-token': adminToken },
                body: formData
            });

            if (res.ok) {
                resetArticleEditor();
                await loadArticles();
                return;
            }
        } catch (err) {}
    }

    // Local fallback save
    let finalImg = image_url;
    if (fileInput.files[0]) {
        finalImg = URL.createObjectURL(fileInput.files[0]);
    }

    if (editId) {
        const idx = articlesState.findIndex(a => a.id === Number(editId));
        if (idx !== -1) {
            articlesState[idx] = {
                ...articlesState[idx],
                title,
                category,
                date_published,
                image_url: finalImg || articlesState[idx].image_url,
                excerpt: excerpt || content.substring(0, 140) + '...',
                content
            };
        }
    } else {
        articlesState.unshift({
            id: Date.now(),
            title,
            category,
            date_published,
            image_url: finalImg || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80',
            excerpt: excerpt || content.substring(0, 140) + '...',
            content,
            likes: [],
            comments: []
        });
    }
    saveFallback();
    resetArticleEditor();
    renderAllViews();
});

function startEditArticle(id) {
    const art = articlesState.find(a => a.id === id);
    if (!art) return;
    document.getElementById('editArticleId').value = art.id;
    document.getElementById('artTitle').value = art.title;
    document.getElementById('artCategory').value = art.category;
    document.getElementById('artDate').value = art.date_published;
    document.getElementById('artImageUrl').value = art.image_url || '';
    document.getElementById('artExcerpt').value = art.excerpt || '';
    document.getElementById('artContent').value = art.content;

    document.getElementById('editorFormTitle').textContent = 'Update Article';
    document.getElementById('saveArticleBtn').textContent = 'Save Changes';
    document.getElementById('cancelEditBtn').classList.remove('hidden');
}

function resetArticleEditor() {
    document.getElementById('articleForm').reset();
    document.getElementById('editArticleId').value = '';
    document.getElementById('artDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('editorFormTitle').textContent = 'Publish New Article';
    document.getElementById('saveArticleBtn').textContent = 'Publish Article';
    document.getElementById('cancelEditBtn').classList.add('hidden');
}

document.getElementById('cancelEditBtn').addEventListener('click', resetArticleEditor);

async function deleteArticle(id) {
    if (!confirm('Are you sure you want to delete this article?')) return;

    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/admin/articles/${id}`, {
                method: 'DELETE',
                headers: { 'x-admin-token': adminToken }
            });
            if (res.ok) {
                await loadArticles();
                return;
            }
        } catch (err) {}
    }

    articlesState = articlesState.filter(a => a.id !== id);
    saveFallback();
    renderAllViews();
}

async function deleteLike(articleId, likeId) {
    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/admin/likes/${likeId}`, {
                method: 'DELETE',
                headers: { 'x-admin-token': adminToken }
            });
            if (res.ok) {
                await loadArticles();
                return;
            }
        } catch (err) {}
    }
    const art = articlesState.find(a => a.id === articleId);
    if (art) art.likes = (art.likes || []).filter(l => l.id !== likeId);
    saveFallback();
    renderAllViews();
}

async function deleteComment(articleId, commentId) {
    if (API_BASE) {
        try {
            const res = await fetch(`${API_BASE}/admin/comments/${commentId}`, {
                method: 'DELETE',
                headers: { 'x-admin-token': adminToken }
            });
            if (res.ok) {
                await loadArticles();
                return;
            }
        } catch (err) {}
    }
    const art = articlesState.find(a => a.id === articleId);
    if (art) art.comments = (art.comments || []).filter(c => c.id !== commentId);
    saveFallback();
    renderAllViews();
}

function renderAdminArticlesList() {
    const container = document.getElementById('adminArticlesList');
    if (!container) return;

    container.innerHTML = articlesState.map(art => `
        <div class="admin-article-row">
            <div class="admin-row-header">
                <div>
                    <strong>${art.title}</strong>
                    <div style="font-size:0.78rem; color:var(--text-secondary);">
                        ${art.category} &bull; ${formatDate(art.date_published)}
                    </div>
                </div>
                <div class="admin-row-actions">
                    <button class="btn-xs" onclick="startEditArticle(${art.id})">Edit</button>
                    <button class="btn-xs danger" onclick="deleteArticle(${art.id})">Delete</button>
                </div>
            </div>

            <div class="admin-moderation-details">
                <div><strong>Likes (${(art.likes || []).length}):</strong>
                    ${(art.likes || []).map(l => `
                        <span class="mod-chip">${l.full_name} <button title="Remove like" onclick="deleteLike(${art.id}, ${l.id})">&times;</button></span>
                    `).join('') || 'None'}
                </div>
                <div style="margin-top:4px;"><strong>Comments (${(art.comments || []).length}):</strong>
                    ${(art.comments || []).map(c => `
                        <span class="mod-chip">${c.full_name}: "${c.comment_text}" <button title="Delete comment" onclick="deleteComment(${art.id}, ${c.id})">&times;</button></span>
                    `).join('') || 'None'}
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== EVENT LISTENERS & INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Menu navigation clicks
    document.querySelectorAll('[data-nav]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(el.dataset.nav);
        });
    });

    // Category filter buttons
    document.querySelectorAll('.filter-chip').forEach(btn => {
        btn.addEventListener('click', () => setCategoryFilter(btn.dataset.filter));
    });

    // Modals open/close
    document.getElementById('closeArticleModal').addEventListener('click', () => {
        document.getElementById('articleModal').classList.remove('open');
    });

    document.getElementById('openAdminBtn').addEventListener('click', () => {
        updateAdminUIState();
        document.getElementById('adminModal').classList.add('open');
    });

    document.getElementById('closeAdminModal').addEventListener('click', () => {
        document.getElementById('adminModal').classList.remove('open');
    });

    // Quick Contact WhatsApp / Email handlers
    document.getElementById('quickContactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('senderName').value.trim();
        const msg = document.getElementById('senderMessage').value.trim();
        const text = encodeURIComponent(`Hello Rana, my name is ${name}. ${msg}`);
        window.open(`https://wa.me/96179459186?text=${text}`, '_blank');
    });

    document.getElementById('sendEmailBtn').addEventListener('click', () => {
        const name = document.getElementById('senderName').value.trim();
        const msg = document.getElementById('senderMessage').value.trim();
        const subject = encodeURIComponent(`Message from ${name || 'Blog Reader'} - Rana Jbeily Blog`);
        const body = encodeURIComponent(msg);
        window.location.href = `mailto:chloebrown.dev@gmail.com?subject=${subject}&body=${body}`;
    });

    // Set default date in admin form
    document.getElementById('artDate').value = new Date().toISOString().split('T')[0];

    // Load blog data
    loadArticles();
});
