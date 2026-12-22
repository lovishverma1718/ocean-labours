# Ocean Staffing Solutions website

A static site with four pages. There is no server or database to run. Open `index.html` to view it.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Our workers | `workers.html` |
| About us | `about.html` |
| Contact and request form | `request.html` |

## Going live

1. Open `js/config.js` and replace the demo phone and email with the real ones. This updates every page.
2. Upload the whole folder to any web host, such as Netlify, Cloudflare Pages, GitHub Pages or cPanel.
3. Send one test request from the live site. FormSubmit emails an activation link to the inbox.
4. Click that link, then send a second test. Requests now arrive as emails.

While the email ends in `example.com`, the form is in demo mode. It sends nothing and shows a preview of the email.

The form uses FormSubmit (formsubmit.co), which passes each request on as an email. It only sends from a real web address, not from a file opened on your computer.

## Images

- Logo files are in `images/logo/`. Use the `-light` versions on dark backgrounds. `favicon.svg` is a simpler one-worker version for browser tabs.
- `images/roles/` has one 1200 × 900 photo per type of worker. `images/sections/` has the large and small photos for the four main lines of work on the home page.
- `images/more/` has the rows of extra photos: three for each main section on the home page and three for the About page.
- Photos are from Unsplash and Pexels, free for commercial use under their licences.
- The Amazon building photo (`images/sections/warehouse.webp`) was supplied by the client. Confirm they have the right to use it.
- The client also supplied `roles/forklift-operator.webp`, `roles/warehouse-associate.webp`, `more/warehouse-2.webp` and `more/warehouse-3.webp`. They look like stock photos, so confirm the licence for each.
- The client's own photos (`PHOTO-*.jpeg`) were the brief for the rest and are kept out of the repo.

## Changing the types of worker

Each type appears in `workers.html`, in the dropdowns in `index.html` and `request.html`, and in the `ROLES` list in `js/site.js`. Use the same id in all of them, and name the photo `images/roles/<id>.webp`.
