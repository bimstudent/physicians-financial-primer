# The Physician's Financial Primer

A seven-module financial literacy course for medical students, from the Business in Medicine Club at Roseman University College of Medicine. It is a static web app: plain HTML, CSS and JavaScript with no build step. It works on phones, tablets and laptops, can be installed to a home screen, and works offline after the first visit.

## What's in the folder

```
index.html                       Home menu: pick any module, see which ones you've opened
1-money-before-med-school.html   Module 1  (aid hierarchy explorer)
2-federal-loans.html             Module 2  (interest accrual simulator)
3-private-loans-credit.html      Module 3  (fixed vs. variable rate explorer)
4-repayment-strategy.html        Module 4  (amortization explorer)
5-budgeting.html                 Module 5  (budget builder)
6-investing.html                 Module 6  (compound growth calculator)
7-wellness.html                  Module 7  (self check-in)
404.html                         Shown by Vercel for unknown URLs
assets/app.css                   Design system: every page's styles (type, colour, layout, tools)
assets/app.js                    Module menu, progress bar, "opened" markers, offline support
assets/vendor/chart.umd.min.js   Chart.js 4.4.0 (MIT licence), bundled so charts work offline
assets/icons/                    Home-screen and browser icons
manifest.webmanifest             Makes the site installable as an app
sw.js                            Service worker for offline use
vercel.json                      Headers for the service worker and manifest
```

## First-time setup

The site needs one GitHub account (stores the files) and one Vercel account (puts them online). Both are free. If the site is already live, skip to **Taking over the accounts**.

1. **GitHub account.** Sign up at <https://github.com/signup>. Turn on two-factor authentication and keep the recovery codes somewhere safe.
2. **Repository.** Choose **New repository**, name it `physicians-financial-primer`, and set it to **Public**. On the next page choose **uploading an existing file**, then drag in the *contents* of this folder, including the `assets` folder. `index.html` must sit at the top level, not inside a subfolder. Click **Commit changes**.
3. **Helpers.** In the repository, open **Settings → Collaborators** and invite each helper by GitHub username. They can then edit from their own account, and can be removed at any time.
4. **Vercel account.** Sign up at <https://vercel.com/signup> with **Continue with GitHub** and choose the free Hobby plan.
5. **Go live.** In Vercel choose **Add New → Project** and import the repository. Set **Framework Preset** to **Other**, leave the build settings empty, and click **Deploy**.
6. **Check it.** Open the new address in a private browser window and on a phone. If it asks you to log in to Vercel, open **Settings → Deployment Protection** in the Vercel project.

Keep the repository public. On Vercel's free plan, helpers' edits to a private repository are not published. The free plan is also for personal or non-commercial use only, so don't add advertising or sell anything on the site.

## Taking over the accounts

For the person who becomes responsible for the site. Do this with the previous owner if you can, because sign-in codes may go to their phone.

1. **Email inbox.** Make sure you can open the inbox the GitHub account is registered to. Codes and password resets go there.
2. **GitHub password.** Sign in and change it under **Settings → Password and authentication**.
3. **Two-factor authentication.** On the same page, add your own phone or authenticator app, remove the previous owner's, and download new recovery codes. Old codes should not be kept by anyone else.
4. **Vercel.** Sign in at <https://vercel.com/login> with **Continue with GitHub**. In the account settings, check that the email address and sign-in methods are yours.
5. **Previous owner's access.** On both sites, sign out any other active sessions. If the previous owner will keep helping, invite their own GitHub account under **Settings → Collaborators** in the repository instead of sharing the login.
6. **Test it.** Make a small wording change (see below) and check that it appears on the live site.

## Updating a page

You can do this in a browser, with nothing to install.

1. Open the repository on GitHub and click the page you want to change, for example `5-budgeting.html`.
2. Click the pencil icon. Press Ctrl+F (Cmd+F on a Mac) to find the sentence you want.
3. Change only the words. Leave everything inside `<` and `>` as it is.
4. Click **Commit changes** and write a short note about what you changed.
5. Vercel publishes the change automatically, usually within a minute or two. Reload the live page to check it.

**To undo a change,** open the file on GitHub, click **History**, open the last good version, copy its full contents, paste them over the current file, and commit.

**If a change doesn't appear,** open the project in Vercel and look under **Deployments** for an error next to the latest entry.

## Yearly content check

Loan rules, limits and dates change. Before each new class starts, check these against <https://studentaid.gov>, the AAMC and the Financial Aid office:

- Module 1: FAFSA dates and tax years, federal loan caps
- Module 2: loan limits, repayment plans, forgiveness rules
- Module 3: private loan guidance and the preferred lender list
- Module 4: repayment plans and forgiveness programs
- All modules: outside links still open

## For web developers

- Each module is a single HTML file at the top level. All styling lives in `assets/app.css`; the app bar, module menu, contents highlighting and the module "at a glance" panel are driven by `assets/app.js`.
- After changing `assets/app.css` or `assets/app.js`, or adding or renaming a page, also change `VERSION` at the top of `sw.js` (and add any new page to its `CORE` list). That tells installed copies to refresh. Text edits to existing pages don't need this.
- To preview locally, run `python3 -m http.server 8000` in this folder and open <http://localhost:8000>.

## Before sharing with students

These boxes still show an "Awaiting admin content" banner:

- Module 1, Scholarships: Roseman scholarship guidance (Admissions)
- Module 3, Shopping for a lender: Roseman's preferred lender list (Financial Aid)
- Module 7, First in the family: Roseman first-gen and support resources (administration)
- Module 7, Resources: Roseman counseling contact information (administration)

Each is a `<div class="admin-placeholder">` block. Replace it with the final content, or delete the block.

## Privacy

No analytics, no cookies, no accounts. The "opened" markers on the home menu are stored only in each viewer's own browser and never leave the device.

## Credits

Content by the Business in Medicine Club. Charts by [Chart.js](https://www.chartjs.org) (MIT licence, see `assets/vendor/CHARTJS-LICENSE.md`). Fonts: Source Serif 4 and Source Sans 3 via Google Fonts (SIL Open Font License).
