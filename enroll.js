
let subjects = [];
let settings = { totalRequired: 165, currentSemester: 2, currentYear: 2025 };

function initApp() {
    loadData();
    if (subjects.length === 0) loadDefaultData();
    updateAll();
}

function loadData() {
    const saved = localStorage.getItem('keir_tracker_v3');
    const savedSettings = localStorage.getItem('keir_settings_v3');
    if (saved) subjects = JSON.parse(saved);
    if (savedSettings) settings = JSON.parse(savedSettings);
}

function saveData() {
    localStorage.setItem('keir_tracker_v3', JSON.stringify(subjects));
    localStorage.setItem('keir_settings_v3', JSON.stringify(settings));
}

function loadDefaultData() {
    subjects = [
        // ... (all your subjects exactly as before - unchanged)
        // YEAR 1 & YEAR 2 - ALL SAME
        {code:"GE 003C",name:"Mathematics in the Modern World",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"GE 005",name:"Science, Technology & Society",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"GE 007",name:"Contemporary World",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"GELEC 004-IT",name:"Living in the IT Era",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 101",name:"Introduction to Computing",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 102",name:"Computer Programming 1",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"NCST 001",name:"Nation Builders (NCST Culture 1)",units:3,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"NSTP 001",name:"National Service Training Program 1",units:0,year:1,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"PATHFIT 1",name:"Physical Activities Towards Health & Fitness 1",units:2,year:1,semester:1,status:"Passed",prereq:"",type:"Lab"},
        {code:"GE 004",name:"Understanding the Self",units:3,year:1,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"GE 008",name:"Art Appreciation",units:3,year:1,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"GELEC 012-IT",name:"Reading Visual Art",units:3,year:1,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 103",name:"Computer Programming 2",units:3,year:1,semester:2,status:"Passed",prereq:"IT 102",type:"Lec"},
        {code:"IT 104",name:"Web System Technologies 1 (Lec)",units:3,year:1,semester:2,status:"Passed",prereq:"IT 101",type:"Lec"},
        {code:"IT 104",name:"Web System Technologies 1 (Lab)",units:0,year:1,semester:2,status:"Passed",prereq:"IT 102",type:"Lab"},
        {code:"IT 105",name:"Discrete Structures 1",units:3,year:1,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 106",name:"Networking 1",units:3,year:1,semester:2,status:"Passed",prereq:"IT 101",type:"Lec"},
        {code:"PATHFIT 2",name:"Physical Activities Towards Health & Fitness 2",units:2,year:1,semester:2,status:"Passed",prereq:"",type:"Lab"},
        {code:"NSTP 002",name:"National Service Training Program 2",units:0,year:1,semester:2,status:"Enrolled",prereq:"NSTP 001",type:"Lec",schedule:"M 8:00AM-9:00AM",room:"FLT RM. 6",instructor:"CWTS A"},
        {code:"GE 002",name:"Readings in Philippine History",units:3,year:2,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"GE 006",name:"Ethics",units:3,year:2,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 201",name:"Information Management 1",units:3,year:2,semester:1,status:"Passed",prereq:"IT 103",type:"Lec"},
        {code:"IT 202",name:"Interactive Media Design (Lec)",units:3,year:2,semester:1,status:"Passed",prereq:"GELEC 012-IT",type:"Lec"},
        {code:"IT 202",name:"Interactive Media Design (Lab)",units:0,year:2,semester:1,status:"Passed",prereq:"IT 101",type:"Lab"},
        {code:"IT 203",name:"Integrative Programming Technologies 1 (Lec)",units:3,year:2,semester:1,status:"Passed",prereq:"IT 103",type:"Lec"},
        {code:"IT 203",name:"Integrative Programming Technologies 1 (Lab)",units:0,year:2,semester:1,status:"Passed",prereq:"IT 104",type:"Lab"},
        {code:"IT 204",name:"Discrete Structures 2",units:3,year:2,semester:1,status:"Passed",prereq:"IT 105",type:"Lec"},
        {code:"IT 205",name:"Data Structures and Algorithms",units:3,year:2,semester:1,status:"Passed",prereq:"IT 103",type:"Lec"},
        {code:"IT 206",name:"Web System Technologies 2",units:3,year:2,semester:1,status:"Passed",prereq:"IT 104",type:"Lec"},
        {code:"PATHFIT 3",name:"Physical Activities Towards Health & Fitness 3",units:2,year:2,semester:1,status:"Passed",prereq:"",type:"Lab"},
        {code:"GE 001D",name:"Purposive Communication",units:3,year:2,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"GELEC 009-IT",name:"The Entrepreneurial Mind",units:3,year:2,semester:2,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 207",name:"Application Development and Emerging Technologies 1",units:3,year:2,semester:2,status:"Passed",prereq:"IT 203",type:"Lec"},
        {code:"IT 210",name:"Human Computer Interaction 1",units:3,year:2,semester:2,status:"Passed",prereq:"IT 205",type:"Lec"},
        {code:"IT 211",name:"Information Management 2",units:3,year:2,semester:2,status:"Passed",prereq:"IT 201",type:"Lec"},
        {code:"PATHFIT 4",name:"Physical Activities Towards Health & Fitness 4",units:2,year:2,semester:2,status:"Passed",prereq:"",type:"Lab"},
        {code:"IT 208",name:"Object Oriented Programming (Lec)",units:3,year:3,semester:2,status:"Enrolled",prereq:"IT 203",type:"Lec",schedule:"T 12:00PM-2:00PM",room:"BSIT-22A 21106",instructor:"VERGOM, JOEY"},
        {code:"IT 208",name:"Object Oriented Programming (Lab)",units:0,year:3,semester:2,status:"Enrolled",prereq:"IT 203",type:"Lab",schedule:"M 2:00PM-5:00PM",room:"BSIT-22A 21106",instructor:"VERGOM, JOEY"},
        {code:"IT 209",name:"Platform Technologies (Lec)",units:3,year:3,semester:2,status:"Enrolled",prereq:"IT 203",type:"Lec",schedule:"S 12:00PM-2:00PM",room:"BSIT-22E 15401",instructor:"BAUTISTA, MANUEL"},
        {code:"IT 209",name:"Platform Technologies (Lab)",units:0,year:3,semester:2,status:"Enrolled",prereq:"IT 203",type:"Lab",schedule:"F 2:00PM-5:00PM",room:"BSIT-22E 15401",instructor:"BAUTISTA, MANUEL"},
        {code:"IT 307",name:"Networking 3 (Lec)",units:3,year:3,semester:2,status:"Enrolled",prereq:"IT 303",type:"Lec",schedule:"W 12:00PM-2:00PM",room:"BSIT-32A 22211",instructor:"CLAVERIA, JEREMY"},
        {code:"IT 307",name:"Networking 3 (Lab)",units:0,year:3,semester:2,status:"Enrolled",prereq:"IT 303",type:"Lab",schedule:"Th 2:00PM-5:00PM",room:"BSIT-32A 22304",instructor:"CLAVERIA, JEREMY"},
        {code:"IT 310",name:"Information Assurance and Security 1 (Lec)",units:3,year:3,semester:2,status:"Enrolled",prereq:"IT 303",type:"Lec",schedule:"W 4:00PM-6:00PM",room:"BSIT-32A 22310",instructor:"CASTRODES, PRINCESS"},
        {code:"IT 310",name:"Information Assurance and Security 1 (Lab)",units:0,year:3,semester:2,status:"Enrolled",prereq:"IT 303",type:"Lab",schedule:"M 9:00AM-12:00PM",room:"BSIT-32A 22211",instructor:"CASTRODES, PRINCESS"},
        {code:"NCST 002",name:"Nation Builders (NCST Culture 2)",units:3,year:3,semester:2,status:"Enrolled",prereq:"NCST 001",type:"Lec",schedule:"TTh 10:00AM-11:30AM",room:"FLT RM. 12",instructor:"CANTORNA, MARK LEXTER"},
        {code:"IT 301",name:"Human Computer Interaction 2",units:3,year:3,semester:1,status:"Passed",prereq:"IT 210",type:"Lec"},
        {code:"IT 303",name:"Networking 2",units:3,year:3,semester:1,status:"Passed",prereq:"IT 106",type:"Lec"},
        {code:"IT 305",name:"Social Issues and Professional Practice",units:3,year:3,semester:1,status:"Passed",prereq:"IT 101",type:"Lec"},
        {code:"IT 302",name:"Systems Integration and Architecture 1 (Lec)",units:3,year:3,semester:1,status:"Not Taken",prereq:"IT 209",type:"Lec"},
        {code:"IT 302",name:"Systems Integration and Architecture 1 (Lab)",units:0,year:3,semester:1,status:"Not Taken",prereq:"IT 210",type:"Lab"},
        {code:"IT 304",name:"Quantitative Method",units:3,year:3,semester:1,status:"Not Taken",prereq:"IT 204",type:"Lec"},
        {code:"IT 306",name:"Integrative Programming Technologies 2",units:3,year:3,semester:1,status:"Not Taken",prereq:"IT 203",type:"Lec"},
        {code:"IT 308",name:"Systems Integration and Architecture 2",units:3,year:3,semester:2,status:"Not Taken",prereq:"IT 302",type:"Lec"},
        {code:"IT 309",name:"Mobile Systems and Application",units:3,year:3,semester:2,status:"Not Taken",prereq:"IT 306",type:"Lec"},
        {code:"IT 311",name:"IT Capstone Project 1",units:3,year:3,semester:2,status:"Not Taken",prereq:"IT 302, IT 304",type:"Lec"},
        {code:"NCST 003",name:"Nation Builders (NCST Culture 3)",units:1,year:3,semester:2,status:"Not Taken",prereq:"NCST 002",type:"Lec"},
        {code:"GE 009",name:"Rizal's Life and Works",units:3,year:4,semester:1,status:"Passed",prereq:"",type:"Lec"},
        {code:"IT 401",name:"Information Assurance and Security 2",units:3,year:4,semester:1,status:"Not Taken",prereq:"IT 310",type:"Lec"},
        {code:"IT 402",name:"Technopreneurship",units:3,year:4,semester:1,status:"Not Taken",prereq:"GELEC 009-IT",type:"Lec"},
        {code:"IT 403",name:"System Administration and Maintenance",units:3,year:4,semester:1,status:"Not Taken",prereq:"IT 310",type:"Lec"},
        {code:"IT 404",name:"IT Capstone Project 2",units:3,year:4,semester:1,status:"Not Taken",prereq:"IT 311",type:"Lec"},
        {code:"NCST 004",name:"Nation Builders (NCST Culture 4)",units:1,year:4,semester:1,status:"Not Taken",prereq:"NCST 003",type:"Lec"},
        {code:"IT 405",name:"IT Practicum (486 Hours)",units:6,year:4,semester:2,status:"Not Taken",prereq:"IT 404",type:"Lab"}
    ];
    saveData();
}

/* ========== FIXED PREREQUISITE CHECK ========== */
function checkPrereq(sub) {
    if (!sub.prereq || sub.prereq.trim() === "") return true;

    const requiredCodes = sub.prereq.split(',').map(c => c.trim());

    return requiredCodes.every(reqCode => {
        // Accept if ANY subject with this code is Passed OR Enrolled
        return subjects.some(s => 
            s.code === reqCode && 
            (s.status === "Passed" || s.status === "Enrolled")
        );
    });
}

function canEnroll(sub) {
    return sub.status !== "Passed" && 
           sub.status !== "Enrolled" && 
           checkPrereq(sub);
}
/* ============================================= */

function updateAll() {
    updateDashboard();
    renderEnrolledSubjects();
    renderCurriculumByYear();
}

function updateDashboard() {
    const enrolled = subjects.filter(s => s.status === "Enrolled").reduce((a,s) => a + s.units, 0);
    const passed = subjects.filter(s => s.status === "Passed").reduce((a,s) => a + s.units, 0);
    const failed = subjects.filter(s => s.status === "Failed").reduce((a,s) => a + s.units, 0);
    const progress = (passed / settings.totalRequired * 100).toFixed(1);

    document.getElementById('units-this-sem').textContent = enrolled;
    document.getElementById('completed-units').textContent = passed;
    document.getElementById('remaining-units').textContent = settings.totalRequired - passed;
    document.getElementById('failed-units').textContent = failed;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('progress-fill').textContent = progress + '%';
    document.getElementById('progress-text').textContent = `${passed} of ${settings.totalRequired} units completed`;
}

function renderEnrolledSubjects() {
    const tbody = document.getElementById('enrolled-subjects');
    tbody.innerHTML = '';
    const enrolled = subjects.filter(s => s.status === "Enrolled");
    let total = 0;
    enrolled.forEach(s => {
        total += s.units;
        const row = document.createElement('tr');
        row.innerHTML = `<td><strong>${s.code}</strong></td><td>${s.name}</td><td>${s.type}</td>
            <td>${s.schedule || '-'}</td><td>${s.room || '-'}</td><td>${s.instructor || '-'}</td>
            <td>${s.units}</td>
            <td><button class="btn btn-success" onclick="setStatus('${s.code}','${s.type}','Passed')">Pass</button>
                <button class="btn btn-danger" onclick="setStatus('${s.code}','${s.type}','Failed')">Fail</button></td>`;
        tbody.appendChild(row);
    });
    document.getElementById('total-enrolled-units').textContent = total;
}

function renderCurriculumByYear() {
    const container = document.getElementById('curriculum-by-year');
    container.innerHTML = '';
    const filter = document.getElementById('global-filter').value;

    for (let y = 1; y <= 4; y++) {
        const yearDiv = document.createElement('div');
        yearDiv.className = 'year-section';
        yearDiv.innerHTML = `<div class="year-title">Year ${y}</div>`;
        container.appendChild(yearDiv);

        [1, 2].forEach(sem => {
            let list = subjects.filter(s => s.year === y && s.semester === sem);
            if (filter !== "all") {
                list = list.filter(s => s.status === filter);
            }
            if (list.length === 0) return;

            yearDiv.innerHTML += `<div class="sem-title">${sem === 1 ? '1st' : '2nd'} Semester</div>`;
            yearDiv.appendChild(createTable(list));
        });
    }
}

function createTable(list) {
    const div = document.createElement('div');
    div.className = 'table-container';
    const table = document.createElement('table');
    table.className = 'subjects-table';
    table.innerHTML = `<thead><tr>
        <th>Code</th><th>Description</th><th>Type</th><th>Units</th>
        <th>Status</th><th>PreReq</th><th>Can Enroll</th><th>Actions</th>
    </tr></thead><tbody></tbody>`;
    const tbody = table.querySelector('tbody');

    list.forEach(s => {
        const can = canEnroll(s);
        tbody.innerHTML += `<tr>
            <td><strong>${s.code}</strong></td>
            <td>${s.name}</td>
            <td>${s.type}</td>
            <td>${s.units}</td>
            <td><span class="status-badge status-${s.status.toLowerCase().replace(' ','-')}">${s.status}</span></td>
            <td>${s.prereq || 'None'}</td>
            <td><span class="status-badge ${can?'status-enrolled':'status-not-taken'}">${can?'YES':'NO'}</span></td>
            <td>
                ${can ? `<button class="btn btn-success" onclick="setStatus('${s.code}','${s.type}','Enrolled')">Enroll</button>` : ''}
                ${s.status === "Enrolled" ? `<button class="btn btn-danger" onclick="setStatus('${s.code}','${s.type}','Not Taken')">Drop</button>` : ''}
                <button class="btn btn-info" onclick="editStatus('${s.code}','${s.type}')">Edit</button>
            </td>
        </tr>`;
    });
    div.appendChild(table);
    return div;
}

function applyGlobalFilter() {
    renderCurriculumByYear();
}

function setStatus(code, type, status) {
    const sub = subjects.find(s => s.code === code && s.type === type);
    if (sub) {
        sub.status = status;
        saveData();
        updateAll();
    }
}

function editStatus(code, type) {
    const sub = subjects.find(s => s.code === code && s.type === type);
    if (!sub) return;
    Swal.fire({
        title: "Change Status",
        input: "select",
        inputOptions: { "Passed": "Passed", "Failed": "Failed", "Enrolled": "Enrolled", "Not Taken": "Not Taken" },
        inputValue: sub.status,
        showCancelButton: true
    }).then(res => {
        if (res.isConfirmed) {
            sub.status = res.value;
            saveData();
            updateAll();
        }
    });
}

function finishSemester() {
    if (subjects.some(s => s.status === "Enrolled")) {
        Swal.fire("Hold on!", "Please mark all enrolled subjects as Passed or Failed first.", "warning");
        return;
    }
    Swal.fire({title:"Finish Semester?",text:"Move to next semester?",icon:"question",showCancelButton:true})
    .then(r => {
        if (r.isConfirmed) {
            settings.currentSemester = settings.currentSemester === 2 ? 1 : 2;
            if (settings.currentSemester === 1) settings.currentYear++;
            saveData();
            updateAll();
            Swal.fire("New Semester!", "Welcome to the next chapter!", "success");
        }
    });
}

function showSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'curriculum') renderCurriculumByYear();
}

initApp();
