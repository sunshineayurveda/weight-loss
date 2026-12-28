# Sunshine Ayushuddhi Detox Powder — Official Landing Page

A fast, mobile-first Gujarati conversion landing page for **Sunshine Ayushuddhi Detox Powder (Net Weight: 200 g)** — *"Reset your body, naturally™"* by **Sunshine Health Care, Surat**.

Built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript** powered by **Vite** for instant loading, lightweight compressed media assets, and automatic deployment to **GitHub Pages**.

---

## ✨ Key Features

- **Fast Branded Preloader & Responsive Hero**: Forest-green and sunshine-gold preloader (`max 1.2s` failsafe), dedicated mobile overlay hero banner and desktop split hero with preloaded critical imagery.
- **Urgency Announcement Marquee**: Continuous smooth-scrolling ticker highlighting *All India Delivery Available* and *Up to 45% OFF Discount Offer*.
- **Customer Video Reviews**: Vertical reel-style video cards showcasing real customer transformations with custom play controls, compressed MP4 streams, lightweight poster thumbnails, and on-demand loading (`preload="none"`).
- **Symptoms & Expert Doctor Guidance**: Symptom breakdown cards paired with an auto-scrolling video carousel featuring Ayurvedic guidance from **Dr. Chandrika (BAMS, GAU)**.
- **Interactive "How It Works" Timeline**: Expandable 4-step detox and metabolism workflow revealed on click.
- **Product Showcase, Certifications & Formula Highlights**: Product highlights (Natural Formula, Chemical Free, No Artificial Colour, No Preservatives) along with GMP, ISO, FSSAI (`10725997000339`), and 100% Vegetarian badges.
- **Cash on Delivery Order Form & Receipt**: Gujarati lead capture form (`₹2199` M.R.P → `₹1199` offer price) with Indian 10-digit mobile number validation, WhatsApp order integration (`8866540365`), instant order confirmation receipt, and `localStorage` persistence.
- **Customer Reviews & Interactive FAQ**: Smooth auto-scrolling customer testimonials and a collapsed-by-default accordion FAQ section.

---

## 🛠 Tech Stack

- **Markup & Styling**: Semantic HTML5, Pure CSS3 (custom properties, Flexbox, Grid, keyframe animations)
- **Interactivity**: Pure Vanilla JavaScript (`ES Modules`, zero runtime framework overhead)
- **Build & Tooling**: Vite 8, TypeScript (`tsc --noEmit` for lint verification)
- **Deployment**: GitHub Actions (`actions/deploy-pages`) for automated GitHub Pages hosting

---

## 📁 Project Structure

```text
├── .github/workflows/
│   └── deploy.yml        # Automated GitHub Pages build & deploy workflow
├── public/
│   └── assets/           # Compressed images, video reels, and poster thumbnails
├── src/
│   └── assets/images/    # Optimized symptom cards imagery
├── index.html            # Main Gujarati landing page markup
├── style.css             # Complete responsive stylesheet & preloader styles
├── script.js             # Preloader, sliders, video controls, COD form & FAQ logic
├── vite.config.ts        # Vite config with relative base & src/assets copy plugin
└── package.json          # Scripts and dev tooling
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `v20+` (CI uses Node `v22`)
- **npm**

### Local Development

```bash
# Install dependencies
npm install

# Start local dev server on port 3000
npm run dev
```

### Production Build & Preview

```bash
# Build static output into ./dist
npm run build

# Preview production build locally
npm run preview
```

---

## 🌐 Deployment (GitHub Pages)

This repository includes `.github/workflows/deploy.yml`, which automatically builds `./dist` and deploys to **GitHub Pages** whenever changes are pushed to `main` or `master`.

1. Open your repository **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger **Deploy to GitHub Pages** manually from the **Actions** tab).

---

## 📄 Product Details

- **Product**: Sunshine Ayushuddhi Detox Powder
- **Net Weight**: 200 g
- **Offer Price**: ₹1,199 COD (M.R.P ₹2,199)
- **Certifications**: FSSAI (`10725997000339`), GMP, ISO Certified, 100% Vegetarian
