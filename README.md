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
## Analytics (anonymous, cookie-free)
Two layers, both free:
1. **Vercel Web Analytics** (countries, browsers, pages, referrers): only when the site is hosted on Vercel. Enable it once in the Vercel dashboard (Project → Analytics → Enable); the site loads `/_vercel/insights/script.js` automatically on `*.vercel.app` (for a custom domain tick Admin → Hiệu ứng → "Nạp Vercel Analytics"). On GitHub Pages this layer is skipped; the built-in counters below still work.
2. **Built-in counters** (where visitors came from, which sections they reached, which projects they open, Live Demo / Repo clicks, contact actions): stored in Firestore and shown in **Admin → Thống kê**.
   - `stats/{YYYY-MM-DD}` holds one document per day; `projectViews/{projectId}` holds all-time numbers per project (views, demo, repo, source, device). No IP, no cookie, no user id; "unique" is a local flag meaning "this browser was already counted today". Days roll over at midnight UTC+7.
   - Not counted: Do Not Track / Global Privacy Control, bots (`navigator.webdriver`), the admin preview, localhost (when Firebase is configured), and any browser that opened the admin (toggle it in Thống kê) or used the footer link "Tắt theo dõi trên thiết bị này". Switch everything off with Admin → data `settings.analytics = false`.
   - Tag your links to see the channel: `?utm_source=zalo`, `?utm_source=facebook`, `?utm_source=linkedin`, `?utm_source=cv`.
   - A view = opening a Case Study or clicking Live Demo (repeats within 10 s ignored). Home-page "most viewed" ranking uses these same project counters.

Add to your Firestore rules (replace YOUR_EMAIL). Public visitors may only increment the listed counter fields; only you can read the daily stats:
```
match /stats/{day} {
  allow read: if request.auth != null && request.auth.token.email == "YOUR_EMAIL";
  allow create, update: if day.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
    && request.resource.data.keys().hasOnly(['visits', 'uniques', 'src_direct', 'src_search', 'src_facebook', 'src_zalo', 'src_linkedin', 'src_github', 'src_x', 'src_youtube', 'src_tiktok', 'src_email', 'src_other', 'dev_desktop', 'dev_tablet', 'dev_mobile', 'lang_vi', 'lang_en', 'lang_other', 'sec_dossier', 'sec_projects', 'sec_desk', 'sec_log', 'sec_services', 'sec_quote', 'sec_contact', 'act_mailbox', 'act_copy', 'act_contact', 'act_demo', 'act_repo', 'act_case', 'act_filter']);
}
match /projectViews/{id} {
  allow read: if true;
  allow create, update: if id.matches('^[a-zA-Z0-9_-]{1,64}$')
    && request.resource.data.keys().hasOnly(['views', 'demo', 'repo', 'src_direct', 'src_search', 'src_facebook', 'src_zalo', 'src_linkedin', 'src_github', 'src_x', 'src_youtube', 'src_tiktok', 'src_email', 'src_other', 'dev_desktop', 'dev_tablet', 'dev_mobile']);
  allow write: if request.auth != null && request.auth.token.email == "YOUR_EMAIL";
}
```
Honest limits: anyone can still write bogus increments to these counters (it is public analytics with no server). That can inflate numbers or the "most viewed" ranking, but it cannot touch your content. For stricter control, route counting through a Vercel serverless function later.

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

## Hosting on GitHub Pages (https://duongspm.github.io/)
- The site is plain static files, so it runs as-is. `canonical`, Open Graph and `sitemap.xml`/`robots.txt` already point to `https://duongspm.github.io/`.
- Add **duongspm.github.io** in Firebase Console → Authentication → Settings → Authorized domains, otherwise admin sign-in is refused.
- GitHub Pages ignores `vercel.json`: no custom headers (security headers, `X-Robots-Tag`) and no `cleanUrls`. Use `/admin.html` (not `/admin`). `admin.html` already carries `<meta name="robots" content="noindex">` and `robots.txt` disallows it.
- `404.html` is served automatically by GitHub Pages.
- Vercel Web Analytics is not available there; use the built-in counters (Admin → Thống kê), or move to Vercel later.
- Firestore rules and the analytics counters work the same on GitHub Pages.

## Fonts (Vietnamese)
All fonts are self-hosted in `fonts/` (no Google Fonts request): Bricolage Grotesque (headings), Be Vietnam Pro (body), Playfair Display (italic accents), Dancing Script (signatures), Patrick Hand (handwritten notes), JetBrains Mono (code and labels). Each is shipped with the `latin`, `latin-ext` and `vietnamese` subsets, so every Vietnamese letter (Ấ, Ệ, Ổ, Ữ, Ặ …) comes from the same font as the rest of the word.
- Caveat was replaced by **Patrick Hand** because Caveat has no Vietnamese letters (90 of the 134 were missing and fell back to another font mid-word).
- To change a font: edit `fonts/fonts.css` and the variables `--gro`, `--ser`, `--hw`, `--dan`, `--mono` at the top of `styles.css`. Check coverage first: the font must contain the Vietnamese subset.
- Fonts are under the SIL Open Font License.

## Scroll behaviour notes
- The dossier is not pinned: it opens when it scrolls into view and closes when you scroll back above it. Tabs turn the pages one by one (several tabs away = several pages).
- The process board slides sideways (pinned) only on wide, tall screens with a mouse; on phones and tablets it is a normal vertical layout, touch scrolls the page, and the notes are dragged with a mouse/pen only.

## Mascot
- Assets: `assets/mascot/directions.webp` (gaze: rows up/mid/down x columns left/mid/right) and `assets/mascot/reactions.webp` (smile, heart, sparkle, surprise, star-eyes, blush, sleep, dizzy, laugh). Both are 3x3 sprite sheets with cells of 512x342 px (transparent background). Replace them with the same layout to change the character.
- The mascot sits on the status bar at the bottom of the page, looks at your cursor/finger, and pokes with a click. It also reacts to the site: heart when the mailbox opens, laugh when a contact is copied, smile after closing a case study, star-eyes on Live Demo, sparkle when the ID card flips, dizzy when you swing the card hard, blush at the footer, and it falls asleep after 35 s of inactivity.
- Settings: Admin → Hồ sơ & thẻ → Hiệu ứng (show/hide, left/right corner). Visitors can hide it with the × on the mascot or the footer link "Ẩn mascot" (remembered in the browser).
- Tuning lives at the top of `mascot.js` (`CFG`: dead zone, gaze threshold, idle time, bubble time). If the gaze looks mirrored, swap `COL.left` and `COL.right`.
