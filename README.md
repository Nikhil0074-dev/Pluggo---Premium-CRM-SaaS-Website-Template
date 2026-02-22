# Pluggo - Premium CRM SaaS Website Template

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/Node-18%2B-brightgreen.svg" alt="Node">
</p>

## Overview

Pluggo is a premium, modern CRM SaaS website template designed to help startups, SaaS founders, and tech companies launch high-converting marketing websites quickly and efficiently. Built with a professional blue color theme and fully responsive design.

## Features

- **Modern Dark Theme** - Beautiful color palette (#355872, #7AAACE, #9CD5FF, #F7F8F0)
- **Fully Responsive** - Looks perfect on desktop, tablet, and mobile
- **SEO Optimized** - Semantic HTML with proper heading hierarchy
- **Smooth Animations** - Scroll animations, hover effects, and micro-interactions
- **Authentication System** - Full login/signup with backend API
- **Easy Customization** - CSS variables for easy theming

## Color Palette

| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary | #355872 | Main brand color |
| Primary Light | #7AAACE | Accents and highlights |
| Secondary | #9CD5FF | Gradients and accents |
| Background | #0a1628 | Dark theme background |
| Text | #F7F8F0 | Primary text color |

## Pages Included

- **index.html** - Main landing page
- **404.html** - Custom 404 error page
- **protected.html** - Password protected page
- **pages/signin.html** - Login page
- **pages/signup.html** - Registration page
- **pages/style-guide.html** - Design system documentation
- **pages/instructions.html** - Installation guide
- **pages/license.html** - License information
- **pages/changelog.html** - Version history

## Quick Start

### 1. Clone or Download

```
bash
# Clone the repository
git clone https://github.com/your-repo/pluggo-saas.git
cd pluggo-saas-v2
```

### 2. Install Dependencies

```
bash
npm install
```

### 3. Start the Server

```
bash
# Development
npm run dev

# Production
npm start
```

### 4. Open in Browser

Navigate to: `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/change-password` | Change password |
| POST | `/api/auth/demo-login` | Demo account login |
| GET | `/api/health` | Health check |

## Demo Accounts

For testing, you can use the demo login:

```
bash
POST /api/auth/demo-login
{
  "email": "demo@pluggo.com",
  "password": "demo123"
}
```

## Frontend Structure

```
pluggo-saas-v2/
├── index.html              # Main landing page
├── 404.html               # 404 error page
├── protected.html         # Password protected
├── server.js              # Express backend
├── package.json           # Dependencies
├── pages/
│   ├── signin.html        # Login page
│   ├── signup.html        # Registration page
│   ├── style-guide.html  # Design system
│   ├── instructions.html # Setup guide
│   ├── license.html      # License
│   └── changelog.html    # Version history
└── assets/
    ├── css/
    │   ├── style.css
    │   ├── color-variants.css
    │   ├── dark-mode.css
    │   └── responsive.css
    └── js/
        └── main.js
```

## Customization

### Changing Colors

Update the CSS variables in the `<style>` section of any HTML file:

```
css
:root {
    --primary: #355872;
    --primary-light: #7AAACE;
    --secondary: #9CD5FF;
    --bg-primary: #0a1628;
    --text-primary: #F7F8F0;
}
```

### Adding Your Logo

Replace the logo icon in the navigation:

```
html
<div class="logo-icon">
    <img src="your-logo.png" alt="Your Logo">
</div>
```

## Deployment

### Static Hosting (Frontend Only)

1. Upload all HTML, CSS, and JS files to your hosting provider
2. Configure custom domain (optional)

**Supported Platforms:**
- Netlify
- Vercel
- GitHub Pages
- AWS S3
- DigitalOcean

### Full Stack Deployment

1. Deploy to Vercel, Heroku, or Railway
2. Set environment variable `JWT_SECRET`
3. Database (SQLite) will be created automatically
