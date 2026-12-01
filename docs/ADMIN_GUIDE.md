# Admin guide

> **Template from sila-web, not yet rewritten for SILA Properties.** It's rewritten in M10, admin polish (BLUEPRINT §12). Until then, read it for the procedures only: its examples (divisions, services, figures) are SILA Solutions’.

How to look after the SILA website's content, for editors, publishers, HR and sales. No technical knowledge is needed. The admin is at **`/admin`** on the website's address (for example `https://<domain>/admin`).

The screenshots linked here are the site's approval shots in `docs/approvals/`. They show the pages and the admin's SEO check as they were built.

**The admin in the SILA Solutions brand (ADR-0025).** Cotton and Deep Blue, or Deep Blue and System Navy in the dark theme (your account menu switches it). Where a brand icon fits a part of the admin it's shown beside its name; everything else is named in words.

**Help inside the admin (ADR-0023).** This guide is also in the admin itself, step by step with pictures of the real screens:
- **Help**, at the top right of every screen, opens the guide to that screen beside it, so you can follow the steps as you go. It has a search.
- **Help centre**, in the menu, holds every guide your role can use.
- **The tour:** the first time you sign in, a short tour shows you round the dashboard; the first time you open a page, another shows you how to change it. HR and sales get one for applications and leads. Take any of them again from Help.

---

## 1. Signing in and your role

A super admin creates your account and gives you a role. Sign in with **Sign in with Google**, using your SILA Google account, or with your email and password. After 5 wrong passwords the account locks for 15 minutes.

Google sign-in works only for a SILA Google account that already has an admin account; it never creates one. If Google sign-in says there's no account, ask a super admin to add you with the same email address.

| Role | Can | Can't |
|---|---|---|
| **Editor** | Create and edit drafts of pages, insights, projects and company content; submit them for review | Publish anything, see leads or applications |
| **Publisher** | Everything an editor can, plus publish, schedule, unpublish and restore older versions | Change users or site settings |
| **HR** | Jobs and applications, including CVs | Edit pages, see leads |
| **Sales** | Leads, form submissions and downloads | Edit pages, see applications |
| **Super admin** | Everything, including users, Site Settings, the audit log and deleting | — |

The admin's menu (the button at the top left) only shows what your role can use. **Help centre** and **View the site** are at its foot; the second opens the live site in a new tab.

## 2. The dashboard

The first screen after signing in shows, from the top:
- **a welcome** that says what your role lets you do;
- **What would you like to do?**: the things your role does most, one click away (change a page, write an insight, post a job, see new enquiries…);
- **Your to-do list**: what's waiting for review, pages and site-wide words alike; what's scheduled to publish or unpublish, and when; for sales, leads by division and by source, and the latest leads;
- **Everything you can work on**: every part of the admin you can open, grouped, each with a line saying what it's for.

## 3. Editing a page

Pages are built from **sections**: a hero, a list of services, figures, the enquiry band.

### On the page itself (ADR-0024)

**Pages** shows each page as a picture (the live page, as visitors see it), with what's going on with it: **Changes not live yet**, **Waiting for review**, **Changes asked for**, and how many review notes are open. **List** switches back to the table, with its filters. Click a page to open it. The page opens as visitors see it, with your tools around it:
- **Words:** point at the page, and everything you can type over gets a dotted outline. Click it, type, and press Enter when you're done.
- **Photos:** click a photo to pick another from Media, or upload one (with its description).
- **Sections:** point at a section for its buttons at its top right: move up, move down, duplicate, delete. **Add a section here**, under it, shows every kind of section with its picture; the new one arrives with sample words to type over. These changes show at once.
- **The page's sections, in the panel:** with no section chosen, the panel lists them top to bottom. Click one to go to it; drag one (or press Alt and an arrow key) to move it. **+ Add a section at the end** starts an empty page.
- **The panel on the right:** click a section to see its background (light, dark or navy), the space above and below it, whether it shows on phones, and every word and photo it holds. Words with a figure in them (`{{stat:key}}`) are typed here.
- **A gentle note** appears beside a headline you've typed longer than the design's lines, or a word too wide for its column. It never stops you; a shorter headline usually reads better.
- **Search and sharing**, in the page's panel: the page as a Google result and as a shared link, with its search title, description and share image to change, and **Keep out of search engines**.
- **Undo** (Ctrl+Z) and **Redo** are at the top, with the laptop, tablet and phone sizes. Check the phone size before you finish.
- Everything saves by itself as a draft ("All changes saved"), and the top bar says how many changes aren't live yet.
  - **Discard changes** puts the draft back to what the site shows. Undo brings your changes back.
  - **History** lists the page's earlier versions with what's changed since each; **Use this version** makes one the draft.
- Editors press **Submit for review**; publishers press **Publish**. Either way, a list of what changes comes first.
- **Someone else has the page open** (here or in the form): you're told who, and choose **Just look** or **Take over**. If someone takes it over from you, the editor stops saving and says who.

**Review notes:** a publisher reviewing a page can pin a note to a section (in its panel) or to the whole page, and **Ask for changes** sends the page back to its editors. Editors see what to change at the top, a marker on each section with notes, and **Done** on each note once it's dealt with. Then **Submit again for review**.

**A new page:** **+ New page from a layout** above the Pages list (or **Start a new page** on the dashboard). Name it, choose where it sits and check its address, then start from a layout (service, story, figures, text, or empty) or a copy of another page. It opens in the editor as a draft.

**Signed in, on the live site**, a small bar at the bottom left says **Edit this page**: it opens the page you're looking at in the editor (insights, projects and jobs in their forms). It also says when the page has changes not live yet, waits for review, or has review notes. Only signed-in staff see it; **Hide** puts it away until the next visit.

### In the form

For what the page itself doesn't show (adding or removing items in a list, the web address, search engine settings), use the form: the small **form** link beside a page's title, or **Every setting, in the form** in the editor's panel.

1. Open **Pages** and click **form** beside the page's title.
2. Under **Sections**, each row says what kind of section it is and what it says, such as "02 · Split · Who we are". Click one to open it and change its words and pictures. **Add Section** adds one from a picker that shows each kind's picture. Drag a section by the dots at its left to move it.
3. At the bottom of each section, **Advanced: design settings** (folded away) holds its background (cotton, ink or navy), the space above and below it, and its animation. Most sections never need them.
4. Your changes save as a draft by themselves, without changing the live site. The eye button shows the page beside the form as it will look.
5. Editors: when you're done, press **Submit for review**. A publisher is told and publishes it.

On the right: **Web address** is the end of the page's address, made from its title; **Sits under** puts it under another page; **Advanced page settings** (folded) holds the sideways setting below.

On a computer, a column of small squares at the right edge marks each place the page comes to rest; hovering one shows that section's name. The name is the section's small caps label, or its heading if it has none, so give every section a clear one.

**Scroll sideways on laptops and desktops**, under **Advanced page settings**, runs the page's sections left to right, a screen each, with the footer after the last one (ADR-0021). It's ticked for every page but home, whose story already runs sideways, and the policies. Phones, tablets and visitors who've asked their device for reduced motion still scroll down.
- A section taller than a screen runs on to the right: its heading in a column, then its pictures, rows or cards side by side, so a list can be as long as it needs.
- A timeline and rich text run down the page between the sideways parts, as they were designed to.
- A page made from a starting layout has it ticked, except the text page. A page made in the form starts unticked: tick it unless the page is long text, and preview the page on a laptop.

Rules the site keeps for you:
- **Numbers come from Stats.** Figures such as "450M+" aren't typed into pages. They're kept once in **Company → Stats**.
  - A block picks a stat from a list.
  - In running text, write `{{stat:key}}` (for example `{{stat:sqft}}`). The page shows the stat's current value, so a change in Stats updates every page at once.
- **The brand's photos are in Media:** sixteen approved SILA Solutions photos (lobbies, campuses, technicians, facades), each already described. Choose them like any other photo.
- **Every image needs alt text**. It describes the image for people who can't see it. Choose the image's focal point in **Media**, and crops keep that point in view.
- **Media takes photos and PDFs:** JPEG, PNG, WebP, AVIF, GIF and PDF. SVG files aren't accepted, since they can carry code.
- **A file still in use can't be deleted.** The message says where it's used, for example "Pages (2)". Replace it there first.
- **Some photos have a phone version:**
  - a division's card and row photos (Company → Divisions);
  - the home story's inset.

  Phones show that photo instead, so a tall picture can replace a wide one. Leave it empty to use the same photo everywhere.
- **Headlines are set in capitals by the design.** Type them normally. A headline's punctuation (stops, commas, question marks, apostrophes, ampersands) shows in orange (ADR-0022), wherever the words put it.
- Always write **SILA** in capitals.

## 4. Publishing and scheduling (publishers)

- **Publish** makes the draft live at once. The page updates within seconds.
- **Schedule:** in the publish menu, choose **Schedule Publish**, pick **Publish**, and set the date and time. The dashboard lists everything scheduled.
  - A note beside the button reminds you to choose "Publish": for a page that has never been live, the window opens on "Unpublish".
- **Unpublish** takes a page off the site. Its content is kept.
- **Restore** an older version from the document's **Versions** tab. It goes live at once.
  - Editors can't restore to the live site. They choose **Restore as draft** (offered for versions that were published), then submit it for review.
- **System → Audit log** (super admins) shows who changed what, and when.

## 5. Insights, projects and downloads

- **Content → Insights:**
  - articles, case studies and news, with tabs on the Insights page (`docs/approvals/m10-insights/insights-1440.png`);
  - **Featured** puts one at the top;
  - a case study can be linked to a division, and then shows on that division's page.
- **Content → Projects:**
  - the project directory and its map (`docs/approvals/m11-projects/projects-1440.png`);
  - the city decides where a project sits on the map;
  - the filters come from the division, sector and city.
- **Content → Downloads:**
  - brochures and reports;
  - **gated** downloads ask for the visitor's details first, and the file is released for ten minutes only;
  - the files themselves are in **Download files**. The site hands each one out itself; they're never linked directly.

## 6. Navigation, footer and site-wide words

- **Site → Header:** the navigation and its dropdowns.
- **Site → Footer:** columns, social links and legal links.
- **Site → Announcement bar:** an optional line above the navigation.
- **Site → UI Strings** and **Module Strings:** every small word the site uses (buttons, labels, messages, the careers emails). Nothing visitors read is written into the code.
- **Site → Cookie consent:** the cookie banner's words (`docs/approvals/m12-consent/banner-1440.png`). SILA's counsel should approve changes.

Editors draft these like pages and press **Submit for review**; publishers are emailed and see them on the dashboard.

## 7. Search engines and sharing

Each page, insight, project and job has **SEO** fields:
- a title;
- a description;
- a share image;
- "keep out of search engines".

The **Generate** buttons fill them from the document. The **SEO check** under them lists what's missing (`docs/approvals/m12-consent/admin-seo-page.png`). Without a share image, the site makes one from the title. Without a description, the page uses its own summary, or **Site Settings**' default description.

**System → Redirects** (publishers) sends an old address to its new page, for example the old site's `/about-us.html` to the About page:
- add the old address in **From** as a path only (`/about-us.html`, no domain, no slash at the end), and choose the page, or type an address, in **To**;
- it works at once, and stops at once when deleted;
- redirects are permanent, so search engines move the old address's standing to the new one;
- a redirect that points to a page follows it if the page's address changes, and reaches pages under others at their full address (`/services/facilities`);
- the address of a project, job or insight that was renamed or removed can be redirected too (`/projects/old-name`);
- a redirect to its own address is ignored.

The old website's addresses and suggested new pages are drafted in the marketing review workbook (`review/`, not in git), ready for marketing to approve before they're entered here. They only take effect once the new site answers on the old domain, or the old domain forwards every address to the new one.

## 8. Leads (sales)

Enquiries from the contact form and the enquiry bands arrive in **Sales → Leads** (`docs/approvals/m8-forms/contact-form-1440.png` shows the form).

- **Columns** show status, division, source and who it's assigned to.
- **Quick filters:** New, Unassigned, Last 30 days.
- Search by name, email or company.
- **Open a lead** to:
  - set its status;
  - assign it;
  - add notes, which are stamped with your name and the time.

  It also shows where the visitor first came from (their campaign) and the page they sent it from.
- **Export** downloads a spreadsheet (CSV) of what the list shows, filters included. Names in any script open correctly in Excel.
- **Routing:** **Sales → Forms → (the form) → Routing** sends each division's leads to the right inbox. The team's email has the visitor as its reply-to, so replying reaches them directly.

## 9. Careers (HR)

- **Careers → Jobs:**
  - each opening, with its city, type and closing date;
  - a job disappears from the site the moment its closing date passes, and the hourly check closes it;
  - Google for Jobs reads the job's details from its page.
- **Careers → Applications:**
  - the hiring pipeline is above the list, with a column per stage: new, screening, interview, offer, hired or rejected;
  - click a stage to filter;
  - change several at once with the list's bulk edit;
  - each application has notes and an assignee.
- **CVs** open only for HR and super admins. They're stored privately under random names and never appear on the site. Don't download CVs to shared drives.
- Applicants get a confirmation email. Its words are in **Module Strings → Careers**.

See `docs/approvals/m9-careers/` for the careers pages.

## 10. Site settings (super admins)

**Site → Site Settings** holds:
- the company's name;
- the office address (used by search engines);
- the default share image;
- motion settings (turn animations down or off sitewide). **Pattern fields** also turns off the squares that gather around the mouse cursor, and **Tile mosaics** the photo tiles that open around it;
- the analytics IDs: GA4 and Microsoft Clarity. These load only for visitors who accept analytics cookies.

**Users** is where accounts and roles are managed. Remove people who leave on their last day, or untick **Active**: either signs them out everywhere at once.

## 11. Good habits

- Preview before you publish, on a phone-sized window too.
- Keep headlines short. They're large and set in capitals.
- Use Stats for every figure, and alt text for every image.
- Don't paste text from Word with its formatting. Paste as plain text.
- Something looks wrong on the live site after publishing? Check the page's Preview, then ask a publisher to restore the previous version from **Versions**.

**Getting help:** your super admin, then the site's developer (`docs/RUNBOOK.md`).
