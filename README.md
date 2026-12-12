# Rana Jbeily Blog

A full-stack personal blog website designed with an editorial bento-grid aesthetic, featuring italic branding (*Rana Jbeily Blog*), full-name-only reader likes and comments, an SQLite/MySQL-compatible database schema, and a full Backend Admin CMS.

## Folder Structure

```text
rana-jbeily-blog/
├── frontend/
│   ├── index.html          # Main multi-view blog UI & Admin Modal
│   ├── css/
│   │   └── style.css       # Editorial bento layout, cutout corners & responsive styling
│   ├── js/
│   │   └── app.js          # Frontend logic, API integration & local fallback
│   └── images/
│       └── rana-profile.jpg
├── backend/
│   ├── package.json        # Node.js dependencies (Express, SQLite3, Multer, CORS)
│   └── server.js           # REST API, image upload handler & Admin authentication
├── database/
│   └── schema.sql          # Relational database schema (articles, likes, comments)
├── uploads/                # Directory for uploaded article images
└── README.md
```

## Quick Start (Full Backend + Database)

1. Open a terminal inside the `backend/` folder:
   ```bash
   cd rana-jbeily-blog/backend
   npm install
   npm start
   ```
2. Open your browser to `http://localhost:3000`.
3. Click **Admin Panel** in the top-right corner:
   - **Username:** `rana`
   - **Password:** `RanaBlog2026!`
   *(You can customize credentials by setting `ADMIN_USER` and `ADMIN_PASS` environment variables.)*

## Features Included
- **Navigation Menu:** Homepage, About me, Articles, Faith & Christianity, Personal Reflections, and Contact.
- **Design Structure:** Warm cream editorial canvas with curved corner cutout cards (`001`, `002`, `003`), centered portrait with overlapping cutout typography, and italic *Rana Jbeily Blog* title.
- **Reader Engagement:** Readers can like any article by entering only their **Full Name** in the insert box, or post comments with their **Full Name**.
- **Backend Admin Access:** Create, update, and delete articles; upload cover images or use URLs; choose article type (`Articles`, `Faith & Christianity`, `Personal Reflections`), set date published, and moderate likes/comments.
