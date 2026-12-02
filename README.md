# Dươngg Coder — Portfolio (vanilla HTML/CSS/JS, Firebase, Vercel)
No bundler. Files: index.html, styles.css, app.js, data.js, firebase-config.js, vercel.json.

## Firebase
1. Create a project, add a Web app, copy config into `firebase-config.js`.
2. Enable Firestore, and Authentication > Email/Password; create your admin user.
3. Data lives in one document `portfolio/main` with the same shape as `data.js`
   (profile, dossier, projects, workflow, milestones, services).
4. Firestore rules (public read, only you can write):
```
match /portfolio/{doc} { allow read: if true; allow write: if request.auth != null && request.auth.token.email == "YOUR_EMAIL"; }
```
## Project views (counter)
Views live in a separate collection `projectViews/{projectId}` (field `views`), so visitors can bump a counter without being able to edit your content. Add to your Firestore rules:
```
match /projectViews/{id} {
  allow read: if true;
  allow create: if request.resource.data.keys().hasOnly(['views']) && request.resource.data.views == 1;
  allow update: if request.resource.data.keys().hasOnly(['views']) && request.resource.data.views == resource.data.views + 1;
  allow write: if request.auth != null && request.auth.token.email == "YOUR_EMAIL";
}
```
A view = opening a Case Study (including Prev/Next) or clicking Live Demo; repeats within 10s are ignored. Without Firebase, counts are kept per-browser in localStorage. The admin preview never counts. Keep each project's `id` unique and stable: it is the counter's key.

## Vercel
Push to GitHub, import in Vercel, framework "Other", no build command, output root. `vercel.json` handles `/admin`.
(Add your *.vercel.app domain in Firebase Auth > Settings > Authorized domains.)

## Admin (`/admin`)
Open `/admin` (locally: `admin.html`). Sign in with the Firebase user you created.
- Sections: Hồ sơ & thẻ, Hồ sơ folder, Dự án, Quy trình, Nhật ký, Dịch vụ — add, edit, reorder (↑ ↓), duplicate and delete items.
- The right panel is a live preview of the public page; it updates as you type.
- **Lưu lên Firebase** writes `portfolio/main`; the public site updates in real time.
- Image fields take a URL. To enable **Tải lên**, set `storageBucket` in `firebase-config.js`, enable Storage, and use rules like:
```
match /uploads/{f} { allow read: if true; allow write: if request.auth != null && request.auth.token.email == "YOUR_EMAIL" && request.resource.size < 5*1024*1024 && request.resource.contentType.matches('image/.*'); }
```
- Without Firebase configured the admin still works locally: edit, preview, and use **Xuất / Nhập JSON** (paste into `data.js`).
- Unsaved edits are kept as a draft in your browser. Real protection comes from the Firestore rules above, not from the login screen.

**Case Study gallery:** in the admin, each project has a "Ảnh gallery" box (one image URL per line; the first is the main image). With Storage enabled you can upload straight into the list. Visitors can use the arrows, thumbnails, swipe, the dots, or ← → to move between projects.

## Motion
`motion.js` drives smooth scrolling (Lenis) and scroll-linked animation (GSAP + ScrollTrigger). Both libraries are vendored in `vendor/` (no CDN, no bundler). With `prefers-reduced-motion` or if a library fails to load, the page falls back to plain native scrolling and static layout. The admin live preview runs without smooth scroll and without entrance animation.

## Coder skin
- `coder.js`: terminal boot screen (once per browser session; turn off in Admin → Hồ sơ & thẻ → Hiệu ứng), VS Code-style status bar (current "file" follows the section you are reading; shows Firebase live/local), line-number rail (≥1280px), file tabs and decode-style text scramble.
- The giant faded words behind headings are shell/git/JS one-liners that slide sideways with scroll (edit them in `motion.js`, constant `GHOST`).
- The hero code window is generated from your profile (`name`, `cardRole`, `stack`, `tools`, `availability`).
- Highlights in the calendar render as git commits (short hash is derived from date + title).

## SEO, icons, sharing
1. Replace the placeholder domain once you know your Vercel URL:
   `sed -i 's#YOUR-DOMAIN.vercel.app#my-site.vercel.app#g' index.html robots.txt sitemap.xml`  (macOS: `sed -i '' ...`)
2. `og-image.png` (1200×630) is a ready-made share card; replace it with your own or set another URL in Admin → SEO & chia sẻ. Facebook/Zalo read the tags in `index.html` (they do not run JavaScript); Google reads the values from Admin as well.
3. Icons: `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `manifest.webmanifest`. `404.html` is served automatically by Vercel.
4. `vercel.json` adds security headers (nosniff, referrer policy, frame same-origin), long cache for `/vendor`, and `noindex` for `/admin`. `robots.txt` also disallows `/admin`.
5. After deploying, test the share preview at the Facebook Sharing Debugger and Google's Rich Results Test (Person markup).
