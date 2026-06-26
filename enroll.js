/* ============================================================
   Keir.tracker — enroll.js
   Storage  : sql.js (SQLite WASM) persisted via IndexedDB
   Fixes    : semester badge, NCST 002 placement, curriculum
              order, enrolled label, finish-semester year format
              + semester gate: subjects can only be enrolled
                during their own semester (1st or 2nd)
   ============================================================ */

// ── State ────────────────────────────────────────────────────
let db = null;        // sql.js Database instance
let SQL = null;       // sql.js module
let subjects = [];    // in-memory working copy
let settings = { totalRequired: 165, currentSemester: 2, currentYear: 2026 };

// ── IndexedDB helpers (persist the SQLite binary) ─────────────
const IDB_NAME   = 'keir_tracker_idb';
const IDB_STORE  = 'sqlite_store';
const IDB_KEY    = 'db_binary';

function openIDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = e => e.target.result.createObjectStore(IDB_STORE);
        req.onsuccess  = e => resolve(e.target.result);
        req.onerror    = e => reject(e.target.error);
    });
}

async function loadFromIDB() {
    const idb = await openIDB();
    return new Promise((resolve, reject) => {
        const tx  = idb.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
        req.onsuccess = e => resolve(e.target.result || null);
        req.onerror   = e => reject(e.target.error);
    });
}

async function saveToIDB(binary) {
    const idb = await openIDB();
    return new Promise((resolve, reject) => {
        const tx  = idb.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(binary, IDB_KEY);
        tx.oncomplete = resolve;
        tx.onerror    = e => reject(e.target.error);
    });
}

// ── SQLite helpers ────────────────────────────────────────────
function initSchema() {
    db.run(`CREATE TABLE IF NOT EXISTS subjects (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        code        TEXT NOT NULL,
        name        TEXT NOT NULL,
        units       INTEGER NOT NULL DEFAULT 0,
        year        INTEGER NOT NULL,
        semester    INTEGER NOT NULL,
        status      TEXT NOT NULL DEFAULT 'Not Taken',
        prereq      TEXT NOT NULL DEFAULT '',
        type        TEXT NOT NULL DEFAULT 'Lec',
        schedule    TEXT NOT NULL DEFAULT '',
        room        TEXT NOT NULL DEFAULT '',
        instructor  TEXT NOT NULL DEFAULT ''
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS settings (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
    )`);
}

function dbLoadSubjects() {
    const res = db.exec('SELECT * FROM subjects ORDER BY year, semester, id');
    if (!res.length) return [];
    const cols = res[0].columns;
    return res[0].values.map(row => {
        const obj = {};
        cols.forEach((c, i) => obj[c] = row[i]);
        return obj;
    });
}

function dbLoadSettings() {
    const res = db.exec("SELECT key, value FROM settings");
    if (!res.length) return;
    res[0].values.forEach(([k, v]) => {
        if (k === 'totalRequired') settings.totalRequired = Number(v);
        if (k === 'currentSemester') settings.currentSemester = Number(v);
        if (k === 'currentYear') settings.currentYear = Number(v);
    });
}

function dbSaveSubjects() {
    db.run('DELETE FROM subjects');
    const stmt = db.prepare(`INSERT INTO subjects
        (code,name,units,year,semester,status,prereq,type,schedule,room,instructor)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
    subjects.forEach(s => {
        stmt.run([
            s.code, s.name, s.units, s.year, s.semester,
            s.status, s.prereq||'', s.type||'Lec',
            s.schedule||'', s.room||'', s.instructor||''
        ]);
    });
    stmt.free();
}

function dbSaveSettings() {
    ['totalRequired','currentSemester','currentYear'].forEach(k => {
        db.run(`INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)`,
               [k, String(settings[k])]);
    });
}

async function persistDB() {
    dbSaveSubjects();
    dbSaveSettings();
    const binary = db.export();
    await saveToIDB(binary);
}

// ── Default curriculum data ───────────────────────────────────
function getDefaultSubjects() {
    return [
        // ── YEAR 1 SEM 1 ──────────────────────────────────────
        {code:"GE 003C",  name:"Mathematics in the Modern World",                         units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GE 005",   name:"Science, Technology & Society",                           units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GE 007",   name:"Contemporary World",                                      units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GELEC 004-IT",name:"Living in the IT Era",                                 units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 101",   name:"Introduction to Computing",                               units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 102",   name:"Computer Programming 1",                                  units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NCST 001", name:"Nation Builders (NCST Culture 1)",                        units:3, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NSTP 001", name:"National Service Training Program 1",                     units:0, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"PATHFIT 1",name:"Physical Activities Towards Health & Fitness 1",          units:2, year:1, semester:1, status:"Passed",   prereq:"",              type:"Lab", schedule:"", room:"", instructor:""},

        // ── YEAR 1 SEM 2 ──────────────────────────────────────
        {code:"GE 004",      name:"Understanding the Self",                               units:3, year:1, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GE 008",      name:"Art Appreciation",                                     units:3, year:1, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GELEC 012-IT",name:"Reading Visual Art",                                   units:3, year:1, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 103",   name:"Computer Programming 2",                                  units:3, year:1, semester:2, status:"Passed",   prereq:"IT 102",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 104",   name:"Web System Technologies 1 (Lec)",                         units:3, year:1, semester:2, status:"Passed",   prereq:"IT 101",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 104",   name:"Web System Technologies 1 (Lab)",                         units:0, year:1, semester:2, status:"Passed",   prereq:"IT 102",        type:"Lab", schedule:"", room:"", instructor:""},
        {code:"IT 105",   name:"Discrete Structures 1",                                   units:3, year:1, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 106",   name:"Networking 1",                                            units:3, year:1, semester:2, status:"Passed",   prereq:"IT 101",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NSTP 002", name:"National Service Training Program 2",                     units:0, year:1, semester:2, status:"Enrolled", prereq:"NSTP 001",      type:"Lec", schedule:"M 8:00AM-9:00AM",     room:"FLT RM. 6",         instructor:"CWTS A"},
        {code:"PATHFIT 2",name:"Physical Activities Towards Health & Fitness 2",          units:2, year:1, semester:2, status:"Passed",   prereq:"",              type:"Lab", schedule:"", room:"", instructor:""},

        // ── YEAR 2 SEM 1 ──────────────────────────────────────
        {code:"GE 002",   name:"Readings in Philippine History",                          units:3, year:2, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GE 006",   name:"Ethics",                                                  units:3, year:2, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 201",   name:"Information Management 1",                                units:3, year:2, semester:1, status:"Passed",   prereq:"IT 103",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 202",   name:"Interactive Media Design (Lec)",                          units:3, year:2, semester:1, status:"Passed",   prereq:"GELEC 012-IT",  type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 202",   name:"Interactive Media Design (Lab)",                          units:0, year:2, semester:1, status:"Passed",   prereq:"IT 101",        type:"Lab", schedule:"", room:"", instructor:""},
        {code:"IT 203",   name:"Integrative Programming Technologies 1 (Lec)",            units:3, year:2, semester:1, status:"Passed",   prereq:"IT 103",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 203",   name:"Integrative Programming Technologies 1 (Lab)",            units:0, year:2, semester:1, status:"Passed",   prereq:"IT 104",        type:"Lab", schedule:"", room:"", instructor:""},
        {code:"IT 204",   name:"Discrete Structures 2",                                   units:3, year:2, semester:1, status:"Passed",   prereq:"IT 105",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 205",   name:"Data Structures and Algorithms",                          units:3, year:2, semester:1, status:"Passed",   prereq:"IT 103",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 206",   name:"Web System Technologies 2",                               units:3, year:2, semester:1, status:"Passed",   prereq:"IT 104",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NCST 002", name:"Nation Builders (NCST Culture 2)",                        units:3, year:2, semester:1, status:"Passed",   prereq:"NCST 001",      type:"Lec", schedule:"", room:"", instructor:""},
        {code:"PATHFIT 3",name:"Physical Activities Towards Health & Fitness 3",          units:2, year:2, semester:1, status:"Passed",   prereq:"",              type:"Lab", schedule:"", room:"", instructor:""},

        // ── YEAR 2 SEM 2 ──────────────────────────────────────
        {code:"GE 001D",     name:"Purposive Communication",                              units:3, year:2, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"GELEC 009-IT",name:"The Entrepreneurial Mind",                             units:3, year:2, semester:2, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 207",   name:"Application Development and Emerging Technologies 1",     units:3, year:2, semester:2, status:"Passed",   prereq:"IT 203",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 210",   name:"Human Computer Interaction 1",                            units:3, year:2, semester:2, status:"Passed",   prereq:"IT 205",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 211",   name:"Information Management 2",                                units:3, year:2, semester:2, status:"Passed",   prereq:"IT 201",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"PATHFIT 4",name:"Physical Activities Towards Health & Fitness 4",          units:2, year:2, semester:2, status:"Passed",   prereq:"",              type:"Lab", schedule:"", room:"", instructor:""},

        // ── YEAR 3 SEM 1 ──────────────────────────────────────
        {code:"IT 301",   name:"Human Computer Interaction 2",                            units:3, year:3, semester:1, status:"Passed",   prereq:"IT 210",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 302",   name:"Systems Integration and Architecture 1 (Lec)",            units:3, year:3, semester:1, status:"Not Taken",prereq:"IT 209",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 302",   name:"Systems Integration and Architecture 1 (Lab)",            units:0, year:3, semester:1, status:"Not Taken",prereq:"IT 210",        type:"Lab", schedule:"", room:"", instructor:""},
        {code:"IT 303",   name:"Networking 2",                                            units:3, year:3, semester:1, status:"Passed",   prereq:"IT 106",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 304",   name:"Quantitative Method",                                     units:3, year:3, semester:1, status:"Not Taken",prereq:"IT 204",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 305",   name:"Social Issues and Professional Practice",                 units:3, year:3, semester:1, status:"Passed",   prereq:"IT 101",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 306",   name:"Integrative Programming Technologies 2",                  units:3, year:3, semester:1, status:"Not Taken",prereq:"IT 203",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NCST 003", name:"Nation Builders (NCST Culture 3)",                        units:3, year:3, semester:1, status:"Not Taken",prereq:"NCST 002",      type:"Lec", schedule:"", room:"", instructor:""},

        // ── YEAR 3 SEM 2 ──────────────────────────────────────
        {code:"IT 208",   name:"Object Oriented Programming (Lec)",                       units:3, year:3, semester:2, status:"Enrolled", prereq:"IT 203",        type:"Lec", schedule:"T 12:00PM-2:00PM",    room:"BSIT-22A 21106",    instructor:"VERGOM, JOEY"},
        {code:"IT 208",   name:"Object Oriented Programming (Lab)",                       units:0, year:3, semester:2, status:"Enrolled", prereq:"IT 203",        type:"Lab", schedule:"M 2:00PM-5:00PM",     room:"BSIT-22A 21106",    instructor:"VERGOM, JOEY"},
        {code:"IT 209",   name:"Platform Technologies (Lec)",                             units:3, year:3, semester:2, status:"Enrolled", prereq:"IT 203",        type:"Lec", schedule:"S 12:00PM-2:00PM",    room:"BSIT-22E 15401",    instructor:"BAUTISTA, MANUEL"},
        {code:"IT 209",   name:"Platform Technologies (Lab)",                             units:0, year:3, semester:2, status:"Enrolled", prereq:"IT 203",        type:"Lab", schedule:"F 2:00PM-5:00PM",     room:"BSIT-22E 15401",    instructor:"BAUTISTA, MANUEL"},
        {code:"IT 307",   name:"Networking 3 (Lec)",                                      units:3, year:3, semester:2, status:"Enrolled", prereq:"IT 303",        type:"Lec", schedule:"W 12:00PM-2:00PM",    room:"BSIT-32A 22211",    instructor:"CLAVERIA, JEREMY"},
        {code:"IT 307",   name:"Networking 3 (Lab)",                                      units:0, year:3, semester:2, status:"Enrolled", prereq:"IT 303",        type:"Lab", schedule:"Th 2:00PM-5:00PM",    room:"BSIT-32A 22304",    instructor:"CLAVERIA, JEREMY"},
        {code:"IT 308",   name:"Systems Integration and Architecture 2",                  units:3, year:3, semester:2, status:"Not Taken",prereq:"IT 302",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 309",   name:"Mobile Systems and Application",                          units:3, year:3, semester:2, status:"Not Taken",prereq:"IT 306",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 310",   name:"Information Assurance and Security 1 (Lec)",              units:3, year:3, semester:2, status:"Enrolled", prereq:"IT 303",        type:"Lec", schedule:"W 4:00PM-6:00PM",     room:"BSIT-32A 22310",    instructor:"CASTRODES, PRINCESS"},
        {code:"IT 310",   name:"Information Assurance and Security 1 (Lab)",              units:0, year:3, semester:2, status:"Enrolled", prereq:"IT 303",        type:"Lab", schedule:"M 9:00AM-12:00PM",    room:"BSIT-32A 22211",    instructor:"CASTRODES, PRINCESS"},
        {code:"IT 311",   name:"IT Capstone Project 1",                                   units:3, year:3, semester:2, status:"Not Taken",prereq:"IT 302, IT 304",type:"Lec", schedule:"", room:"", instructor:""},
        {code:"NCST 004", name:"Nation Builders (NCST Culture 4)",                        units:3, year:3, semester:2, status:"Not Taken",prereq:"NCST 003",      type:"Lec", schedule:"", room:"", instructor:""},

        // ── YEAR 4 SEM 1 ──────────────────────────────────────
        {code:"GE 009",   name:"Rizal's Life and Works",                                  units:3, year:4, semester:1, status:"Passed",   prereq:"",              type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 401",   name:"Information Assurance and Security 2",                    units:3, year:4, semester:1, status:"Not Taken",prereq:"IT 310",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 402",   name:"Technopreneurship",                                       units:3, year:4, semester:1, status:"Not Taken",prereq:"GELEC 009-IT",  type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 403",   name:"System Administration and Maintenance",                   units:3, year:4, semester:1, status:"Not Taken",prereq:"IT 310",        type:"Lec", schedule:"", room:"", instructor:""},
        {code:"IT 404",   name:"IT Capstone Project 2",                                   units:3, year:4, semester:1, status:"Not Taken",prereq:"IT 311",        type:"Lec", schedule:"", room:"", instructor:""},

        // ── YEAR 4 SEM 2 ──────────────────────────────────────
        {code:"IT 405",   name:"IT Practicum (486 Hours)",                                units:6, year:4, semester:2, status:"Not Taken",prereq:"IT 404",        type:"Lab", schedule:"", room:"", instructor:""},
    ];
}

// ── Semester label helpers ────────────────────────────────────
function semesterLabel() {
    const ord  = settings.currentSemester === 1 ? '1st' : '2nd';
    const yr   = settings.currentYear;
    // e.g. 1st Semester 2026–2027  or  2nd Semester 2025–2026
    return `${ord} Semester ${yr}–${yr + 1}`;
}

function updateSemesterBadge() {
    const badge = document.getElementById('semester-badge');
    const label = document.getElementById('enrolled-sem-label');
    const text  = semesterLabel();
    if (badge) badge.textContent = text;
    if (label) label.textContent = text;
}

// ── Prerequisite logic ────────────────────────────────────────
// Split a prereq string ("IT 302, IT 304") into a clean array of codes.
function prereqList(sub) {
    if (!sub.prereq || !sub.prereq.trim()) return [];
    return sub.prereq.split(',').map(c => c.trim()).filter(Boolean);
}

// A prerequisite is satisfied only when at least one component of that
// course has actually been PASSED (being merely enrolled is not enough).
function isPrereqMet(code) {
    return subjects.some(s => s.code === code && s.status === 'Passed');
}

function getMissingPrereqs(sub) {
    return prereqList(sub).filter(code => !isPrereqMet(code));
}

function checkPrereq(sub) {
    return getMissingPrereqs(sub).length === 0;
}

// ── Enrollment eligibility (single source of truth, with a reason) ──
const SEM_NAME = { 1: '1st', 2: '2nd' };

function getEligibility(sub) {
    if (sub.status === 'Passed')   return { ok: false, reason: 'Already passed' };
    if (sub.status === 'Enrolled') return { ok: false, reason: 'Currently enrolled' };
    if (sub.semester !== settings.currentSemester)
        return { ok: false, reason: `Offered in ${SEM_NAME[sub.semester]} sem only` };
    const missing = getMissingPrereqs(sub);
    if (missing.length)
        return { ok: false, reason: `Needs ${missing.join(', ')}` };
    return { ok: true, reason: 'Eligible to enroll' };
}

function canEnroll(sub) { return getEligibility(sub).ok; }

// Components of the same course (e.g. a Lec + Lab sharing one code).
function components(sub) { return subjects.filter(s => s.code === sub.code); }

// ── Core update cycle ─────────────────────────────────────────
function updateAll() {
    updateSemesterBadge();
    updateDashboard();
    renderEnrolledSubjects();
    renderCurriculumByYear();
}

// Update a stat's text, with an optional pop animation when the value changes
function setStat(id, value, animate = false) {
    const el = document.getElementById(id);
    if (!el) return;
    if (animate && el.textContent !== String(value)) {
        el.classList.remove('pop');
        void el.offsetWidth;          // force reflow to restart the animation
        el.classList.add('pop');
    }
    el.textContent = value;
}

function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

function updateDashboard() {
    const unitsOf = st => subjects.filter(s => s.status === st).reduce((a, s) => a + s.units, 0);
    const countOf = st => subjects.filter(s => s.status === st).length;

    // ── Units by status ──
    const enrolledU = unitsOf('Enrolled');
    const passedU   = unitsOf('Passed');
    const failedU   = unitsOf('Failed');

    // ── Subject counts by status ──
    const enrolledN = countOf('Enrolled');
    const passedN   = countOf('Passed');
    const failedN   = countOf('Failed');
    const notTakenN = countOf('Not Taken');

    const required    = settings.totalRequired;
    const remainingU  = Math.max(required - passedU, 0);
    const afterSemU   = Math.max(required - passedU - enrolledU, 0);
    const progress    = Math.min((passedU / required) * 100, 100);
    const progressTxt = progress.toFixed(1);

    // ── Stat cards (with contextual sub-labels) ──
    setStat('units-this-sem', enrolledU, true);
    setStat('units-this-sem-sub', enrolledN ? plural(enrolledN, 'subject') : 'Nothing enrolled');

    setStat('completed-units', passedU, true);
    setStat('completed-units-sub', `${plural(passedN, 'subject')} passed`);

    setStat('remaining-units', remainingU, true);
    setStat('remaining-units-sub', enrolledU ? `${afterSemU} after this sem` : `to reach ${required}`);

    setStat('failed-units', failedU, true);
    setStat('failed-units-sub', failedN ? plural(failedN, 'subject') : 'None — clear!');

    // ── Progress panel ──
    const fill = document.getElementById('progress-fill');
    fill.style.width   = progress + '%';
    fill.textContent   = progressTxt + '%';
    setStat('progress-pct', progressTxt + '%', true);
    document.getElementById('progress-text').textContent =
        `${passedU} of ${required} units completed`;

    // ── Status breakdown (subject counts) ──
    setStat('ms-passed',   passedN);
    setStat('ms-enrolled', enrolledN);
    setStat('ms-failed',   failedN);
    setStat('ms-nottaken', notTakenN);
}

function renderEnrolledSubjects() {
    const tbody  = document.getElementById('enrolled-subjects');
    tbody.innerHTML = '';
    const enrolled = subjects.filter(s => s.status === 'Enrolled');
    let total = 0;

    if (enrolled.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;opacity:.5;padding:24px;">
            No subjects enrolled yet.</td></tr>`;
    } else {
        enrolled.forEach(s => {
            total += s.units;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td data-label="Code"><strong>${s.code}</strong></td>
                <td data-label="Description">${s.name}</td>
                <td data-label="Type">${s.type}</td>
                <td data-label="Schedule">${s.schedule || '—'}</td>
                <td data-label="Room">${s.room     || '—'}</td>
                <td data-label="Instructor">${s.instructor || '—'}</td>
                <td data-label="Units">${s.units}</td>
                <td class="cell-actions" data-label="Actions">
                    <button class="btn btn-success" onclick="setStatus('${esc(s.code)}','${esc(s.type)}','Passed')">Pass</button>
                    <button class="btn btn-danger"  onclick="setStatus('${esc(s.code)}','${esc(s.type)}','Failed')">Fail</button>
                </td>`;
            tbody.appendChild(row);
        });
    }
    document.getElementById('total-enrolled-units').textContent = total;
}

function renderCurriculumByYear() {
    const container = document.getElementById('curriculum-by-year');
    container.innerHTML = '';
    const filter = document.getElementById('global-filter').value;
    const presentYears = [];

    for (let y = 1; y <= 4; y++) {
        const yearDiv = document.createElement('div');
        yearDiv.className = 'year-section';
        yearDiv.id = `year-${y}`;
        yearDiv.innerHTML = `<div class="year-title">Year ${y}</div>`;

        let hasContent = false;
        [1, 2].forEach(sem => {
            let list = subjects.filter(s => s.year === y && s.semester === sem);
            if (filter !== 'all') list = list.filter(s => s.status === filter);
            if (!list.length) return;
            hasContent = true;
            yearDiv.innerHTML += `<div class="sem-title">${sem === 1 ? '1st' : '2nd'} Semester</div>`;
            yearDiv.appendChild(createTable(list));
        });

        if (hasContent) { container.appendChild(yearDiv); presentYears.push(y); }
    }

    renderYearJump(presentYears);
}

// ── Year jump bar + scroll-spy ────────────────────────────────
const YEAR_ORD = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
let yearObserver = null;

function renderYearJump(years) {
    const nav = document.getElementById('year-jump');
    if (!nav) return;

    // Nothing useful to jump between → hide the bar
    if (years.length <= 1) { nav.innerHTML = ''; nav.style.display = 'none'; return; }

    nav.style.display = '';
    nav.innerHTML = years.map(y =>
        `<button class="year-jump-btn" data-year="${y}" onclick="jumpToYear(${y})">
            ${YEAR_ORD[y]} Year
         </button>`
    ).join('');

    setupYearSpy(years);
}

function jumpToYear(y) {
    const el = document.getElementById(`year-${y}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupYearSpy(years) {
    if (yearObserver) yearObserver.disconnect();
    if (!('IntersectionObserver' in window)) return;

    yearObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            const y = e.target.id.replace('year-', '');
            document.querySelectorAll('.year-jump-btn').forEach(b =>
                b.classList.toggle('active', b.dataset.year === y));
        });
    }, { rootMargin: '-25% 0px -65% 0px' });

    years.forEach(y => {
        const el = document.getElementById(`year-${y}`);
        if (el) yearObserver.observe(el);
    });
}

function createTable(list) {
    const div   = document.createElement('div');
    div.className = 'table-container';
    const table = document.createElement('table');
    table.className = 'subjects-table curriculum-table';
    table.innerHTML = `<thead><tr>
        <th>Code</th><th>Description</th><th>Type</th><th>Units</th>
        <th>Status</th><th>PreReq</th><th>Can Enroll</th><th>Actions</th>
    </tr></thead><tbody></tbody>`;
    const tbody = table.querySelector('tbody');

    list.forEach(s => {
        const elig = getEligibility(s);
        const can  = elig.ok;

        // Prereqs as colored chips (green = passed, red = still missing)
        const prereqs = prereqList(s);
        const prereqHtml = prereqs.length
            ? prereqs.map(c =>
                `<span class="prereq-chip ${isPrereqMet(c) ? 'met' : 'unmet'}">${c}</span>`).join('')
            : '<span class="text-muted">None</span>';

        // Only explain the lock when the course is otherwise a candidate
        const showReason = !can && (s.status === 'Not Taken' || s.status === 'Failed');
        const canCell = `
            <span class="status-badge ${can ? 'status-enrolled' : 'status-not-taken'}"
                  title="${escAttr(elig.reason)}">${can ? 'YES' : 'NO'}</span>
            ${showReason ? `<small class="enroll-reason">${escAttr(elig.reason)}</small>` : ''}`;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="Code"><strong>${s.code}</strong></td>
            <td data-label="Description">${s.name}</td>
            <td data-label="Type">${s.type}</td>
            <td data-label="Units">${s.units}</td>
            <td data-label="Status"><span class="status-badge status-${s.status.toLowerCase().replace(' ','-')}">${s.status}</span></td>
            <td data-label="PreReq">${prereqHtml}</td>
            <td data-label="Can Enroll">${canCell}</td>
            <td class="cell-actions" data-label="Actions">
                ${can ? `<button class="btn btn-success" onclick="setStatus('${esc(s.code)}','${esc(s.type)}','Enrolled')">Enroll</button>` : ''}
                ${s.status === 'Enrolled' ? `<button class="btn btn-danger" onclick="setStatus('${esc(s.code)}','${esc(s.type)}','Not Taken')">Drop</button>` : ''}
                <button class="btn btn-info" onclick="editSubject('${s.uid}')">Edit</button>
                ${s.status === 'Enrolled' ? `<button class="btn btn-secondary" onclick="editSchedule('${esc(s.code)}','${esc(s.type)}')">Schedule</button>` : ''}
            </td>`;
        tbody.appendChild(row);
    });

    div.appendChild(table);
    return div;
}

// Escape single quotes for inline event handlers
function esc(str) { return (str || '').replace(/'/g, "\\'"); }
// Escape for use inside an HTML attribute (e.g. title="...")
function escAttr(str) {
    return (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// ── Status actions ────────────────────────────────────────────
// Moving a course's status moves every component (Lec + Lab) that is
// currently in the SAME status, so paired parts stay in sync. A
// component already in a different state is left untouched.
async function setStatus(code, type, status) {
    const sub = subjects.find(s => s.code === code && s.type === type);
    if (!sub) return;
    const from = sub.status;
    components(sub).forEach(s => { if (s.status === from) s.status = status; });
    await persistDB();
    updateAll();
}

function editStatus(code, type) {
    const sub = subjects.find(s => s.code === code && s.type === type);
    if (!sub) return;
    Swal.fire({
        title: `Edit: ${sub.name}`,
        input: 'select',
        inputOptions: { Passed:'Passed', Failed:'Failed', Enrolled:'Enrolled', 'Not Taken':'Not Taken' },
        inputValue: sub.status,
        showCancelButton: true,
        confirmButtonText: 'Save'
    }).then(async res => {
        if (!res.isConfirmed) return;
        const target = res.value;

        // Guard: manually enrolling a subject that isn't actually eligible
        if (target === 'Enrolled' && sub.status !== 'Enrolled') {
            const elig = getEligibility(sub);
            if (!elig.ok) {
                const override = await Swal.fire({
                    title: 'Enroll anyway?',
                    html: `<b>${sub.code}</b> isn't normally eligible:<br><span style="color:#f87171">${escAttr(elig.reason)}</span>`,
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Override & enroll'
                });
                if (!override.isConfirmed) return;
            }
        }

        sub.status = target;
        await persistDB();
        updateAll();
    });
}

function editSchedule(code, type) {
    const sub = subjects.find(s => s.code === code && s.type === type);
    if (!sub) return;
    Swal.fire({
        title: `Schedule: ${sub.name}`,
        html: `
            <input id="swal-sched" class="swal2-input" placeholder="e.g. MWF 10:00AM-11:00AM" value="${sub.schedule||''}">
            <input id="swal-room"  class="swal2-input" placeholder="Room" value="${sub.room||''}">
            <input id="swal-instr" class="swal2-input" placeholder="Instructor" value="${sub.instructor||''}">
        `,
        showCancelButton: true,
        confirmButtonText: 'Save',
        preConfirm: () => ({
            schedule:   document.getElementById('swal-sched').value.trim(),
            room:       document.getElementById('swal-room').value.trim(),
            instructor: document.getElementById('swal-instr').value.trim()
        })
    }).then(async res => {
        if (res.isConfirmed) {
            sub.schedule   = res.value.schedule;
            sub.room       = res.value.room;
            sub.instructor = res.value.instructor;
            await persistDB();
            updateAll();
        }
    });
}

// ── Finish semester (advance with correct year format) ────────
function finishSemester() {
    const stillEnrolled = subjects.some(s => s.status === 'Enrolled');
    if (stillEnrolled) {
        Swal.fire('Hold on!', 'Please mark all enrolled subjects as Passed or Failed first.', 'warning');
        return;
    }

    const nextSem  = settings.currentSemester === 2 ? 1 : 2;
    const nextYear = settings.currentSemester === 2
        ? settings.currentYear + 1   // 2nd → 1st: advance academic year
        : settings.currentYear;       // 1st → 2nd: same year

    // Preview what the next semester label will be
    const previewLabel = `${nextSem === 1 ? '1st' : '2nd'} Semester ${nextYear}–${nextYear + 1}`;

    Swal.fire({
        title: 'Finish Semester?',
        text: `Move to ${previewLabel}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, move on!'
    }).then(async r => {
        if (r.isConfirmed) {
            settings.currentSemester = nextSem;
            settings.currentYear     = nextYear;
            await persistDB();
            updateAll();
            Swal.fire('New Semester!', `Welcome to ${semesterLabel()}!`, 'success');
        }
    });
}

/* ════════════════════════════════════════════════════════════
   MANAGE — settings · subject CRUD · backup · print
   ════════════════════════════════════════════════════════════ */

// Runtime-only stable handle for each subject (not persisted to the DB)
let _uidCounter = 0;
function genUid() { return 'u' + Date.now().toString(36) + (_uidCounter++).toString(36); }
function ensureUids() { subjects.forEach(s => { if (!s.uid) s.uid = genUid(); }); }

// ── Settings ──────────────────────────────────────────────────
function populateSettingsForm() {
    const t = document.getElementById('set-total');
    const s = document.getElementById('set-sem');
    const y = document.getElementById('set-year');
    if (t) t.value = settings.totalRequired;
    if (s) s.value = settings.currentSemester;
    if (y) y.value = settings.currentYear;
}

async function saveSettings() {
    const total = parseInt(document.getElementById('set-total').value, 10);
    const sem   = parseInt(document.getElementById('set-sem').value, 10);
    const year  = parseInt(document.getElementById('set-year').value, 10);

    if (isNaN(total) || total < 1)  return Swal.fire('Invalid', 'Total units must be at least 1.', 'error');
    if (isNaN(year)  || year < 2000) return Swal.fire('Invalid', 'Enter a valid academic year.', 'error');

    settings.totalRequired   = total;
    settings.currentSemester = (sem === 1 ? 1 : 2);
    settings.currentYear     = year;
    await persistDB();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Settings saved', timer: 1200, showConfirmButton: false });
}

// ── Subject add / edit / delete ───────────────────────────────
const STATUS_OPTS = ['Not Taken', 'Enrolled', 'Passed', 'Failed'];
const TYPE_OPTS   = ['Lec', 'Lab'];

function subjectFormHtml(s) {
    s = s || {};
    const sel = (val, cur) => `<option value="${escAttr(val)}" ${val === cur ? 'selected' : ''}>${val}</option>`;
    const yearOpts = [1, 2, 3, 4].map(y => `<option value="${y}" ${Number(s.year) === y ? 'selected' : ''}>Year ${y}</option>`).join('');
    const semOpts  = [1, 2].map(n => `<option value="${n}" ${Number(s.semester) === n ? 'selected' : ''}>${n === 1 ? '1st' : '2nd'} Sem</option>`).join('');
    return `
      <div class="swal-form">
        <label>Code<input id="f-code" class="swal2-input" value="${escAttr(s.code || '')}" placeholder="e.g. IT 312"></label>
        <label>Description<input id="f-name" class="swal2-input" value="${escAttr(s.name || '')}" placeholder="Subject title"></label>
        <div class="swal-form-row">
          <label>Units<input id="f-units" class="swal2-input" type="number" min="0" value="${s.units != null ? s.units : 3}"></label>
          <label>Type<select id="f-type" class="swal2-select">${TYPE_OPTS.map(t => sel(t, s.type || 'Lec')).join('')}</select></label>
        </div>
        <div class="swal-form-row">
          <label>Year<select id="f-year" class="swal2-select">${yearOpts}</select></label>
          <label>Semester<select id="f-sem" class="swal2-select">${semOpts}</select></label>
        </div>
        <label>Status<select id="f-status" class="swal2-select">${STATUS_OPTS.map(t => sel(t, s.status || 'Not Taken')).join('')}</select></label>
        <label>Prerequisites<input id="f-prereq" class="swal2-input" value="${escAttr(s.prereq || '')}" placeholder="comma-separated, e.g. IT 203, IT 204"></label>
      </div>`;
}

function readSubjectForm() {
    const v = id => document.getElementById(id).value;
    const code  = v('f-code').trim();
    const name  = v('f-name').trim();
    const units = parseInt(v('f-units'), 10);
    if (!code) { Swal.showValidationMessage('Code is required'); return false; }
    if (!name) { Swal.showValidationMessage('Description is required'); return false; }
    if (isNaN(units) || units < 0) { Swal.showValidationMessage('Units must be 0 or more'); return false; }
    return {
        code, name, units,
        type:     v('f-type'),
        year:     parseInt(v('f-year'), 10),
        semester: parseInt(v('f-sem'), 10),
        status:   v('f-status'),
        prereq:   v('f-prereq').trim()
    };
}

async function addSubject() {
    const res = await Swal.fire({
        title: 'Add Subject',
        html: subjectFormHtml({}),
        width: 460,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Add',
        preConfirm: readSubjectForm
    });
    if (!res.isConfirmed || !res.value) return;

    const sub = res.value;
    sub.uid = genUid();
    sub.schedule = ''; sub.room = ''; sub.instructor = '';
    subjects.push(sub);
    await persistDB();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Subject added', text: `${sub.code} — ${sub.name}`, timer: 1500, showConfirmButton: false });
}

async function editSubject(uid) {
    const sub = subjects.find(s => s.uid === uid);
    if (!sub) return;
    const res = await Swal.fire({
        title: 'Edit Subject',
        html: subjectFormHtml(sub),
        width: 460,
        focusConfirm: false,
        showCancelButton: true,
        showDenyButton: true,
        denyButtonText: 'Delete',
        confirmButtonText: 'Save',
        preConfirm: readSubjectForm
    });
    if (res.isDenied) return deleteSubject(uid);
    if (!res.isConfirmed || !res.value) return;

    Object.assign(sub, res.value);
    await persistDB();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Saved', timer: 1000, showConfirmButton: false });
}

async function deleteSubject(uid) {
    const sub = subjects.find(s => s.uid === uid);
    if (!sub) return;
    const c = await Swal.fire({
        title: 'Delete subject?',
        html: `Remove <b>${escAttr(sub.code)}</b> — ${escAttr(sub.name)}?<br>This cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Delete'
    });
    if (!c.isConfirmed) return;
    subjects = subjects.filter(s => s.uid !== uid);
    await persistDB();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Deleted', timer: 1000, showConfirmButton: false });
}

// ── Backup: export / import / reset ───────────────────────────
function exportBackup() {
    const payload = {
        app: 'keir-enrollment-tracker',
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: { ...settings },
        subjects: subjects.map(({ uid, id, ...rest }) => rest)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `keir-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    Swal.fire({ icon: 'success', title: 'Backup downloaded', timer: 1300, showConfirmButton: false });
}

async function importBackup(evt) {
    const file = evt.target.files && evt.target.files[0];
    evt.target.value = '';                       // allow re-importing the same file later
    if (!file) return;

    let data;
    try { data = JSON.parse(await file.text()); }
    catch { return Swal.fire('Invalid file', 'That file is not valid JSON.', 'error'); }

    if (!data || !Array.isArray(data.subjects))
        return Swal.fire('Invalid backup', "This doesn't look like a Keir backup.", 'error');

    const confirm = await Swal.fire({
        title: 'Import backup?',
        html: `This will <b>replace</b> all current data with ${data.subjects.length} subjects from the file.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Replace & import'
    });
    if (!confirm.isConfirmed) return;

    subjects = data.subjects.map(s => ({
        code:     String(s.code || ''),
        name:     String(s.name || ''),
        units:    Number(s.units) || 0,
        year:     Number(s.year) || 1,
        semester: Number(s.semester) || 1,
        status:   s.status || 'Not Taken',
        prereq:   s.prereq || '',
        type:     s.type || 'Lec',
        schedule: s.schedule || '',
        room:     s.room || '',
        instructor: s.instructor || ''
    }));
    if (data.settings) {
        settings.totalRequired   = Number(data.settings.totalRequired)   || settings.totalRequired;
        settings.currentSemester = Number(data.settings.currentSemester) || settings.currentSemester;
        settings.currentYear     = Number(data.settings.currentYear)     || settings.currentYear;
    }
    ensureUids();
    await persistDB();
    populateSettingsForm();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Backup imported', timer: 1500, showConfirmButton: false });
}

async function resetData() {
    const c = await Swal.fire({
        title: 'Reset everything?',
        text: 'This restores the default BSIT curriculum and discards all your changes.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Reset'
    });
    if (!c.isConfirmed) return;
    subjects = getDefaultSubjects();
    settings = { totalRequired: 165, currentSemester: 2, currentYear: 2026 };
    ensureUids();
    await persistDB();
    populateSettingsForm();
    updateAll();
    Swal.fire({ icon: 'success', title: 'Reset to default', timer: 1200, showConfirmButton: false });
}

// ── Print enrollment slip ─────────────────────────────────────
function printEnrollmentSlip() {
    const enrolled = subjects.filter(s => s.status === 'Enrolled');
    if (!enrolled.length)
        return Swal.fire('Nothing to print', 'Enroll in subjects first to generate a slip.', 'info');

    const total = enrolled.reduce((a, s) => a + s.units, 0);
    const rows = enrolled.map(s => `
        <tr>
          <td>${escAttr(s.code)}</td>
          <td>${escAttr(s.name)}</td>
          <td>${escAttr(s.type)}</td>
          <td>${escAttr(s.schedule || '—')}</td>
          <td>${escAttr(s.room || '—')}</td>
          <td>${escAttr(s.instructor || '—')}</td>
          <td class="num">${s.units}</td>
        </tr>`).join('');

    document.getElementById('print-area').innerHTML = `
      <div class="slip">
        <div class="slip-head">
          <h1>Certificate of Registration</h1>
          <p>Keir &middot; BSIT &middot; ${escAttr(semesterLabel())}</p>
        </div>
        <table class="slip-table">
          <thead><tr>
            <th>Code</th><th>Description</th><th>Type</th><th>Schedule</th><th>Room</th><th>Instructor</th><th class="num">Units</th>
          </tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr><td colspan="6" class="num">Total Units</td><td class="num">${total}</td></tr></tfoot>
        </table>
        <div class="slip-foot">
          <span>Printed ${new Date().toLocaleDateString()}</span>
          <span class="sign">__________________________<br>Student Signature</span>
        </div>
      </div>`;
    window.print();
}

// ── Filter ────────────────────────────────────────────────────
function applyGlobalFilter() { renderCurriculumByYear(); }

// ── Section nav ───────────────────────────────────────────────
function showSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');

    // Highlight the matching nav button
    document.querySelectorAll('.nav-btn[data-section]').forEach(b =>
        b.classList.toggle('active', b.dataset.section === id));

    if (id === 'curriculum') renderCurriculumByYear();
    if (id === 'enrolled')   renderEnrolledSubjects();
    if (id === 'manage')     populateSettingsForm();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Bootstrap ─────────────────────────────────────────────────
async function initApp() {
    // Load sql.js WASM
    SQL = await initSqlJs({ locateFile: f => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}` });

    // Try to restore existing DB from IndexedDB
    const saved = await loadFromIDB();
    if (saved) {
        db = new SQL.Database(saved);
    } else {
        db = new SQL.Database();
    }

    initSchema();

    // Load settings first
    dbLoadSettings();

    // Load subjects from DB
    subjects = dbLoadSubjects();

    // If DB was empty (first run), seed defaults
    if (subjects.length === 0) {
        subjects = getDefaultSubjects();
        await persistDB();
    }

    ensureUids();          // stable runtime handles for add/edit/delete
    populateSettingsForm();
    updateAll();
}

initApp().catch(err => {
    console.error('App init failed:', err);
    Swal.fire('Error', 'Failed to initialize database: ' + err.message, 'error');
});