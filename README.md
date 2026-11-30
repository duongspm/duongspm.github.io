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
