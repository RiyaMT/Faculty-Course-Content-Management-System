# Faculty Curriculum Management System

A personal learning-resource website for a faculty member of **Viswajyothi College of Engineering and Technology (VJCET)**. Students browse notes, presentations, assignments, programs and question papers by **academic year → branch → semester → subject → module**.

It is plain HTML, CSS and JavaScript. There is nothing to install and nothing to build. You manage everything by putting files in folders and editing small text files (JSON).

> **This download contains demonstration content.** The name, qualifications, email, subject codes, curriculum scheme and sample materials are placeholders. Replace them with verified information, then set `demoMode: false` in `js/config.js` to remove the yellow banner.

---

## 1. Technology stack

* HTML5, CSS3, vanilla JavaScript (no frameworks, no libraries)
* Local JSON files for configuration and academic content
* No backend, database, build step, npm packages or external services

## 2. Project structure

```
faculty-curriculum-management/
├── index.html            Home page
├── subjects.html         Subject catalogue with filters and search
├── subject.html          One subject (loaded with ?id=...)
├── archive.html          Previous academic years
├── profile.html          Faculty profile and contact
├── css/style.css         All styling (light and dark mode)
├── js/
│   ├── config.js         ★ Faculty details, welcome text, colours  (you edit this)
│   └── app.js            Application logic                          (do not edit)
├── assets/
│   ├── faculty-photo.jpg ★ Replace with your photograph
│   └── college-logo.png  ★ Replace with the official college logo
├── materials/            ★ All your teaching content
│   ├── academic-index.json     Master list of every subject
│   └── 2026-2027/CSE/S5/database-management-systems/
│       ├── subject.json        Subject details and module names
│       ├── materials.json      List of every file students can open
│       ├── syllabus/
│       ├── modules/module-01/ … module-05/
│       ├── assignments/
│       ├── lab-materials/
│       ├── sample-programs/
│       ├── question-papers/internal-examinations/
│       ├── question-papers/previous-university-papers/
│       ├── references/
│       └── additional-resources/
└── README.md
```

Files marked ★ are the ones you will touch. You never need to edit the HTML, CSS or `app.js`.

## 3. Run it on your computer (important)

Browsers do **not** allow a web page opened by double-clicking (`file://…`) to read the JSON files. If you do that you will see the message *"This site must be opened through a web server"*. Serve the folder over HTTP instead. Pick one:

**Option A: VS Code Live Server (easiest)**
1. Install VS Code and its *Live Server* extension.
2. Open the `faculty-curriculum-management` folder in VS Code.
3. Right-click `index.html` → **Open with Live Server**.

**Option B: Python (if installed)**
```
cd faculty-curriculum-management
python -m http.server 8000
```
Then open <http://localhost:8000>.

**Publishing:** upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, or the college web server). No settings are required.

## 4. Customise your details

Open `js/config.js` in any text editor. It is commented line by line.

* Change `faculty.name`, `designation`, `department`, `qualifications`, `experience`, `bio`, `expertise`, `researchInterests`, `achievements`.
* **Hiding things:** set a text value to `""` or a list to `[]` and that item disappears from the site. (Publications, LinkedIn, Google Scholar and the phone number are empty in this download, so they are hidden.)
* Add publications: either plain text or details:
  ```js
  publications: [
    "A. Author, B. Author. Title of paper. Journal Name, 2025.",
    { title: "Another paper", authors: "A. Author", venue: "Conference", year: "2026", link: "https://example.org/paper" }
  ],
  ```
* Add profile links with full `https://` addresses in `faculty.links`.
* Change `currentAcademicYear` (for example `"2027-2028"`) at the start of each year. Every earlier year then moves to the Academic Archive automatically.
* Change colours in `theme.primary` and `theme.accent`.

## 5. Replace the photograph and logo

1. Put your photograph in `assets/` and name it `faculty-photo.jpg` (a square image, about 600 × 600 px, works best). It replaces the grey placeholder.
2. Put the **official** VJCET logo in `assets/` as `college-logo.png` (square or transparent PNG works best).

If you use different file names, update `faculty.photo` and `college.logo` in `config.js`. Use only images you are authorised to publish. If an image is missing, the site shows your initials or hides the logo instead of breaking.

---

## 6. Managing teaching materials

The idea is simple: **put the file in a folder, then list it in `materials.json`.** The website only shows what is listed. (Browsers cannot read folder contents on their own, so the list is the source of truth.)

### 6.1 Add a learning material

Example: add *Relational Model notes* to Module 2 of DBMS for 2026-2027.

1. Copy the file to
   `materials/2026-2027/CSE/S5/database-management-systems/modules/module-02/relational-model.pdf`
2. Open that subject's `materials.json` and add an entry inside the `"materials"` list (remember the comma between entries):
   ```json
   {
     "title": "Relational Model Notes",
     "category": "modules",
     "module": "module-02",
     "type": "Lecture Notes",
     "file": "modules/module-02/relational-model.pdf",
     "description": "Relations, keys and integrity constraints."
   }
   ```
3. Upload/refresh. It now appears under **2026-2027 → CSE → S5 → Database Management Systems → Module 2**.

### 6.2 What each field means

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Name shown to students |
| `file` | yes | Path **relative to the subject folder**. Spaces and special characters are fine. |
| `category` | recommended | Where it is grouped (see below) |
| `module` | for module items | The module id from `subject.json`, e.g. `module-02` |
| `type` | optional | Label such as *Lecture Notes*, *Presentation*, *Lab Manual* |
| `description` | optional | One short line |

Common `category` values: `syllabus`, `modules`, `presentations`, `assignments`, `lab-materials`, `sample-programs`, `question-papers`, `references`, `additional-resources`. You may use **any other word** (for example `"case-studies"`) and a new section is created automatically.

Any entry that has a `module` appears inside that module, whatever its category. So a module presentation can be `"category": "presentations", "module": "module-03"`.

### 6.3 Example entries for other categories

```json
{ "title": "Module 3 Slides", "category": "modules", "module": "module-03", "type": "Presentation", "file": "modules/module-03/slides.pptx" },
{ "title": "Lab Manual", "category": "lab-materials", "type": "Lab Manual", "file": "lab-materials/lab-manual.pdf" },
{ "title": "Internal Test 1 (Series 1)", "category": "question-papers", "type": "Internal Examination", "file": "question-papers/internal-examinations/series-1.pdf" },
{ "title": "Previous University Paper 2024", "category": "question-papers", "type": "University Paper", "file": "question-papers/previous-university-papers/2024.pdf" },
{ "title": "Stored Procedures Demo", "category": "sample-programs", "type": "Sample Program", "file": "sample-programs/procedures.sql" }
```

### 6.4 Supported files

* **Preview in the browser:** PDF, images (JPG, JPEG, PNG, WebP), TXT, Markdown, CSV and source code (`.c`, `.cpp`, `.java`, `.py`, `.js`, `.sql`). Source code is only *displayed as text*. It is never run.
* **Download only:** DOC, DOCX, PPT, PPTX, XLS, XLSX, ZIP and anything else.

### 6.5 Remove, replace or rename a material

* **Remove:** delete the file and delete its entry from `materials.json`.
* **Replace:** put the new file with the *same name* in the same place (no other change needed).
* **Rename or move:** rename the file, then change the `"file"` value in its entry to match exactly.

---

## 7. Adding academic structure

Every subject is described in three places:

1. its **folder** under `materials/`,
2. two small files inside the folder (`subject.json` and `materials.json`),
3. one entry in `materials/academic-index.json`.

### 7.1 Add a new subject

Example: *Computer Networks*, 2026-2027, CSE, S5.

1. Create the folder `materials/2026-2027/CSE/S5/computer-networks/` (lowercase, hyphens instead of spaces).
2. Inside it create the module and category folders you need: `syllabus`, `modules/module-01` …, `assignments`, `lab-materials`, `sample-programs`, `question-papers/internal-examinations`, `question-papers/previous-university-papers`, `references`, `additional-resources`.
3. Create `subject.json` (see 7.2).
4. Create `materials.json`. If you have no files yet, use `{ "materials": [] }`.
5. Register the subject in `materials/academic-index.json` (see 7.3).

### 7.2 `subject.json`

```json
{
  "subjectName": "Computer Networks",
  "subjectCode": "ENTER-OFFICIAL-CODE",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S5",
  "scheme": "KTU 2024 Regulation",
  "description": "One or two sentences describing the subject.",
  "modules": [
    { "id": "module-01", "name": "Introduction and Physical Layer" },
    { "id": "module-02", "name": "Data Link Layer" }
  ]
}
```

Use the **official** subject code, scheme and module titles from the university syllabus. If you do not know a module title yet, write a neutral name such as `Module 1`.

### 7.3 `academic-index.json`

Add one object to the `"subjects"` list:

```json
{
  "id": "2026-2027-cse-s5-computer-networks",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S5",
  "subjectName": "Computer Networks",
  "subjectCode": "ENTER-OFFICIAL-CODE",
  "path": "materials/2026-2027/CSE/S5/computer-networks/"
}
```

* `id` must be **unique** and may use only letters, numbers, `.`, `_` and `-`. A good pattern is `year-branch-semester-subject`. This id is what appears in the shareable web address (`subject.html?id=…`).
* `path` must start with `materials/` and end with `/`.
* The filter drop-downs (year, branch, semester) are built from this file, so you never add them anywhere else.

### 7.4 Add a new academic year

1. Create `materials/2027-2028/`.
2. Inside it create branch, semester and subject folders as in 7.1.
3. Add `subject.json` and `materials.json` for each subject.
4. Register each subject in `academic-index.json` with `"academicYear": "2027-2028"`.
5. At the start of the year, change `currentAcademicYear` in `config.js` to `"2027-2028"`. Older years then appear on the **Academic Archive** page automatically. No new pages are needed.

To teach the **same subject again** in a new year, copy the old subject folder into the new year, edit its two JSON files, and give it a **new unique id**.

### 7.5 Add a new branch

Create a branch folder, for example `materials/2026-2027/ECE/`, add semester and subject folders inside it, and register subjects with `"branch": "ECE"`. The branch appears in the filters automatically.

### 7.6 Add a new semester

Create the semester folder, for example `materials/2026-2027/CSE/S4/`, add subject folders, and register subjects with `"semester": "S4"`.

### 7.7 Add a new module

1. Create the folder, for example `…/modules/module-06/`.
2. Add it to `subject.json`:
   ```json
   { "id": "module-06", "name": "Your Module Title" }
   ```
3. Add entries to `materials.json` with `"module": "module-06"`.

Subjects can have any number of modules.

---

## 8. Common problems

| Problem | What to check |
|---|---|
| Message "must be opened through a web server" | You double-clicked the HTML file. Use Live Server or `python -m http.server` (section 3). |
| A subject does not appear | Is it in `academic-index.json`? Is every field filled? Is the `id` unique? Press **F12 → Console**; skipped entries are named there. |
| "Could not load … (HTTP 404)" | The folder in `path` does not match the real folder name. Names are case-sensitive on most web hosts (`CSE` ≠ `cse`). |
| "… is not valid JSON" | A comma is missing or extra, or a quote is wrong. Paste the file into an online JSON checker. |
| Material shows but Download gives 404 | The `"file"` value does not match the real file name exactly (check capitals, spaces, extension). |
| "Invalid file path" on a material | `file` contains `..`, starts with `/`, includes `http:` or uses `\`. Use a plain relative path like `modules/module-01/notes.pdf`. |
| Old content after an update | Hard refresh the page (Ctrl+F5 / Cmd+Shift+R). |
| Photo or logo not showing | Check the file name and path in `config.js`. Initials are shown if the photo is missing. |
| An archive page is empty | Only years *before* `currentAcademicYear` are archived. Check the year format `YYYY-YYYY`. |

## 9. Privacy and safety

* Publish **only** materials you are authorised to share. Do not upload confidential college documents, student personal data, restricted examination material, answer keys, passwords or keys.
* File paths are checked: anything that tries to leave the `materials/` folder (`..`, absolute paths, web addresses) is rejected.
* All names and text from the JSON files are displayed as plain text. Source code files are previewed as text and never executed.
* The site uses no external services, trackers or fonts.

## 10. About the demonstration materials

The sample notes, questions, assignments and programs in this download are **original demonstration items** created only to show how the portal works. They are labelled as such, they are not official VJCET or university resources, and the module outline files are *not* the official syllabus. Delete or replace them with your own materials.
