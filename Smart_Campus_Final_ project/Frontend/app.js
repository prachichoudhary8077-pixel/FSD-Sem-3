'use strict';

const $ = id => document.getElementById(id);
const page = document.body.dataset.page;

const role = () => sessionStorage.getItem('role');
const token = () => sessionStorage.getItem('token');

const H = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const fmt = n =>
    Number.isFinite(Number(n)) && n !== null && n !== '' && n !== undefined
        ? Number(n).toLocaleString('en-IN')
        : '—';

const date = v =>
    v ? new Date(v).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }) : 'No deadline';

const yearDate = v =>
    v ? new Date(v + 'T00:00:00').toLocaleDateString('en-IN', {
        dateStyle: 'medium'
    }) : '';

const loginPages = {
    student: 'Student_login.html',
    teacher: 'teacher_login.html',
    admin: 'admin_login.html'
};

const dashPages = {
    student: 'student-dashboard.html',
    teacher: 'teacher-dashboard.html',
    admin: 'admin_dashboard.html'
};

let toastTimer;

function notify(s) {
    $('toast').textContent = s;
    $('toast').style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        $('toast').style.display = 'none';
    }, 5500);
}

function action(fn) {
    return async e => {
        e?.preventDefault();
        try {
            await fn(e);
        } catch (err) {
            notify(err.message || 'Request failed');
        }
    };
}

async function api(path, method = 'GET', data) {
    const headers = {};

    if (token()) {
        headers.Authorization = 'Bearer ' + token();
    }

    const opts = {
        method,
        headers,
        cache: 'no-store'
    };

    if (data !== undefined) {
        if (data instanceof FormData) {
            opts.body = data;
        } else {
            headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(data);
        }
    }

    const res = await fetch('/api' + path, opts);

    const out = await res.json().catch(() => ({
        message: 'Request failed (' + res.status + ')'
    }));

    if (!res.ok) {
        if (res.status === 401 && role() && !path.endsWith('/login')) {
            const previous = role();
            sessionStorage.clear();
            location.replace(loginPages[previous] || 'index.html');
        }

        throw Error(out.message || 'Request failed');
    }

    return out;
}

async function download(path, name = 'academic-document.pdf') {
    const res = await fetch('/api' + path, {
        headers: {
            Authorization: 'Bearer ' + token()
        },
        cache: 'no-store'
    });

    if (!res.ok) {
        throw Error('PDF unavailable or access denied');
    }

    const a = document.createElement('a');
    const url = URL.createObjectURL(await res.blob());

    a.href = url;
    a.download = name.replace(/[^a-zA-Z0-9 ._-]/g, '_').slice(0, 120);

    document.body.append(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function logout() {
    sessionStorage.clear();
    location.href = 'index.html';
}

function btn(label, fn, cls = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.onclick = action(fn);
    return b;
}

function field(label, name, type = 'text', attrs = '') {
    return '<label>' + H(label) +
        '<input name="' + H(name) +
        '" type="' + type + '" ' + attrs + '></label>';
}

function select(label, name, entries, attrs = '') {
    return '<label>' + H(label) +
        '<select name="' + H(name) + '" ' + attrs + '>' +
        entries.map(e =>
            '<option value="' + H(Array.isArray(e) ? e[0] : e) +
            '">' + H(Array.isArray(e) ? e[1] : e) +
            '</option>'
        ).join('') +
        '</select></label>';
}

// ---------- Page rendering ----------
const main = $('main');
const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
const panel = (title, body = '') => { const s = el('<section class="glass stack"><h2>' + H(title) + '</h2>' + body + '</section>'); main.append(s); return s; };
const empty = '<p class="empty-message">Nothing here yet.</p>';
const vals = f => Object.fromEntries(new FormData(f));
const onSubmit = (f, fn) => f.addEventListener('submit', action(() => fn(f)));
const submit = t => '<button class="btn" type="submit">' + t + '</button>';
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
const classFields = () => field('Branch', 'branch', 'text', 'required') + select('Semester', 'semester', semesters) + field('Section', 'section', 'text', 'required');
const reload = () => setTimeout(() => location.reload(), 700);
const done = m => { sessionStorage.setItem('flash', m + ' successfully'); sessionStorage.setItem('scroll', scrollY); location.reload(); };

function table(parent, heads, rows) {
    if (!rows.length) return parent.append(el(empty));
    const w = el('<div class="tablewrap"><table><thead><tr>' + heads.map(h => '<th>' + H(h) + '</th>').join('') + '</tr></thead><tbody></tbody></table></div>');
    rows.forEach(cells => {
        const tr = document.createElement('tr');
        cells.forEach(c => { const td = document.createElement('td'); td.append(...[].concat(c ?? '—').map(x => x instanceof Node ? x : String(x))); tr.append(td); });
        w.querySelector('tbody').append(tr);
    });
    parent.append(w);
}

function layout() {
    const links = [['index.html', 'Home'], ['academics.html', 'Academics'], ['faculty.html', 'Faculty'], ['campus_map.html', 'Campus'], ['calendar.html', 'Calendar']];
    $('header').innerHTML = '<a class="brand" href="index.html">Smart Campus</a><nav>' + links.map(l => '<a href="' + l[0] + '">' + l[1] + '</a>').join('') + '</nav>';
    const nav = $('header').querySelector('nav');
    if (role()) nav.append(el('<a href="' + dashPages[role()] + '">Dashboard</a>'), btn('Logout', logout));
    nav.append(btn('Light / Dark', () => {
        const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = localStorage.theme = t;
    }));
    document.documentElement.dataset.theme = localStorage.theme || 'dark';
}

async function contentList(kind, title) {
    const list = await api('/content/' + kind);
    if (kind === 'calendar') list.sort((a, b) => a.date.localeCompare(b.date));
    panel(title, list.map(c => '<div class="line"><h3>' + H(c.title) + '</h3><p>' + H(yearDate(c.date)) + ' ' + H(c.details) + '</p></div>').join('') || empty);
}

function loginPage(who, label, key, type) {
    main.innerHTML = '<div class="login-wrap"><div class="glass"><h1>' + who[0].toUpperCase() + who.slice(1) + ' login</h1><form class="stack">' + field(label, key, type, 'required') + field('Password', 'password', 'password', 'required') + submit('Log in') + '</form></div></div>';
    onSubmit(main.querySelector('form'), async f => {
        const out = await api('/' + who + '/login', 'POST', vals(f));
        sessionStorage.setItem('token', out.token);
        sessionStorage.setItem('role', who);
        location.href = dashPages[who];
    });
}

async function facultyPage() {
    const list = await api('/faculty-directory');
    panel('Faculty directory', list.length ? '' : empty);
    list.forEach(t => panel(t.name, (/^data:image\//.test(t.photo) ? '<div class="avatar"><img alt="" src="' + H(t.photo) + '"></div>' : '') + '<p>' + H([t.designation, t.department].filter(Boolean).join(', ')) + '</p><p>Cabin: ' + H(t.cabin || '—') + '</p>'));
    await contentList('faculty', 'More faculty information');
}

function pdfForm(path, fixed) {
    const p = panel('Publish PDF', '<form class="formgrid">' + (fixed ? '' : select('Type', 'kind', ['assignments', 'timetable', 'results']) + classFields() + field('Subject', 'subject')) + field('Title', 'title', 'text', 'required') + field('Deadline', 'deadline', 'datetime-local') + field('PDF (max 10 MB)', 'pdf', 'file', 'accept="application/pdf" required') + submit('Publish') + '</form>');
    onSubmit(p.querySelector('form'), async f => {
        const d = new FormData(f);
        for (const k in fixed || {}) d.set(k, fixed[k]);
        if (d.get('deadline')) d.set('deadline', new Date(d.get('deadline')).toISOString());
        await api(path, 'POST', d);
        done('Published');
    });
    return p;
}

async function pdfList(prefix, docs) {
    const p = panel('Academic PDFs');
    const report = panel('Submissions', '<p class="muted">Choose an assignment to see submissions.</p>');
    table(p, ['Title', 'Class', 'Type', 'Deadline', 'Actions'], docs.map(d => {
        const base = prefix + '/academic-pdfs/' + d._id;
        const actions = [btn('Download', () => download(base + '/download', d.title + '.pdf'))];
        if (d.kind === 'assignments') actions.push(btn('Submissions', async () => {
            const r = await api(prefix + '/assignments/' + d._id + '/submissions');
            report.innerHTML = '<h2>' + H(r.title) + ': ' + r.submitted + ' of ' + r.total + ' submitted</h2>';
            table(report, ['Admission no.', 'Name', 'Status', 'File'], r.rows.map(s => [s.admissionNo, s.name, s.submission ? (s.submission.late ? 'Late' : 'Submitted') : 'Pending',
                s.submission ? btn('Download', () => download(prefix + '/assignments/' + d._id + '/submissions/' + s.submission._id + '/download', s.admissionNo + '.pdf')) : '—']));
        }));
        actions.push(btn('Delete', async () => { if (confirm('Delete this PDF?')) { await api(base, 'DELETE'); done('Deleted'); } }, 'danger'));
        return [d.title, d.branch + ' ' + d.semester + ' ' + d.section, d.kind, date(d.deadline), actions];
    }));
}

async function studentPage() {
    const [s, records, docs] = await Promise.all([api('/student/me'), api('/student/subject-records'), api('/student/academic-pdfs')]);
    panel('Digital ID: ' + s.name, '<div class="avatar">' + H(s.name.charAt(0)) + '</div><p>' + H(s.admissionNo) + '</p><p>' + H(s.branch + ', semester ' + s.semester + ', section ' + (s.section || '—')) + '</p><p>Attendance: ' + fmt(s.attendance) + '% | CGPA: ' + fmt(s.cgpa) + '</p>').classList.add('id-card');
    table(panel('Subject performance'), ['Subject', 'Attendance %', 'Marks'], records.map(r => [r.subject, fmt(r.attendance), fmt(r.marks) + ' / ' + fmt(r.maxMarks)]));
    if (!docs.length) panel('Assignments and documents', empty);
    docs.forEach(d => {
        const sub = d.submission;
        const p = panel(d.title, '<p>' + H(d.kind) + ' | ' + H(date(d.deadline)) + '</p>');
        p.append(btn('Download PDF', () => download('/student/academic-pdfs/' + d._id + '/download', d.title + '.pdf'), 'btn'));
        if (d.kind !== 'assignments') return;
        p.append(el('<p>' + (sub ? (sub.late ? 'Submitted late, ' : 'Submitted, ') + H(date(sub.submittedAt)) : 'Not submitted') + '</p>'));
        const base = '/student/assignments/' + d._id + '/submission';
        if (sub) p.append(btn('Download my solution', () => download(base + '/download', 'solution.pdf'), 'btn'));
        const f = el('<form>' + field('Solution PDF', 'pdf', 'file', 'accept="application/pdf" required') + submit(sub ? 'Replace solution' : 'Submit solution') + '</form>');
        p.append(f);
        onSubmit(f, async () => { await api(base, 'POST', new FormData(f)); done('Submitted'); });
    });
    await contentList('notices', 'Notices');
}

async function teacherPage() {
    const t = await api('/teacher/me');
    const prof = panel('Welcome, ' + t.name, '<form class="formgrid">' + field('Email', 'email', 'email') + field('Cabin', 'cabin') + field('Photo (JPG/PNG, max 300 KB)', 'file', 'file', 'accept="image/png,image/jpeg"') + submit('Save profile') + '</form>');
    const f = prof.querySelector('form');
    f.elements.email.value = t.email || ''; f.elements.cabin.value = t.cabin || '';
    onSubmit(f, async () => {
        const d = { email: f.elements.email.value, cabin: f.elements.cabin.value }, file = f.elements.file.files[0];
        if (file) d.photo = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });
        await api('/teacher/profile', 'PUT', d);
        notify('Profile saved');
    });
    const classes = panel('My classes', t.classes.length ? '' : empty);
    const work = document.createElement('div');
    t.classes.forEach(c => classes.append(btn([c.branch, c.semester, c.section, c.subject].join(' / '), async () => {
        const q = '?' + new URLSearchParams(c);
        const [students, records] = await Promise.all([api('/teacher/class-students' + q), api('/teacher/subject-records' + q)]);
        work.innerHTML = '';
        const p = panel('Performance: ' + c.subject);
        work.append(p);
        table(p, ['Student', 'Attendance %', 'Marks', 'Maximum', ''], students.map(s => {
            const old = records.find(r => r.student === s._id) || {};
            const inputs = ['attendance', 'marks', 'maxMarks'].map(k => { const i = document.createElement('input'); i.type = 'number'; i.name = k; i.value = old[k] ?? ''; return i; });
            return [s.admissionNo + ' ' + s.name, ...inputs, btn('Save', async () => {
                await api('/teacher/subject-records/' + s._id, 'PUT', { ...c, ...Object.fromEntries(inputs.map(i => [i.name, i.value])) });
                notify('Saved');
            })];
        }));
        work.append(pdfForm('/teacher/academic-pdfs', { kind: 'assignments', ...c }));
    }, 'btn')));
    main.append(work);
    await pdfList('/teacher', await api('/teacher/academic-pdfs'));
}

function crud(title, path, items, fieldsHtml, columns, prepare, fill) {
    const p = panel(title, '<form class="formgrid">' + fieldsHtml + submit('Save') + '</form>');
    const f = p.querySelector('form');
    let id = '';
    onSubmit(f, async () => {
        await api(path + (id ? '/' + id : ''), id ? 'PUT' : 'POST', prepare(vals(f)));
        done('Saved');
    });
    table(p, [...columns, 'Actions'], items.map(x => [...columns.map(k => x[k]), [
        btn('Edit', () => { id = x._id; fill(f, x); f.elements.password.required = false; f.scrollIntoView(); }),
        btn('Delete', async () => { if (confirm('Delete this record?')) { await api(path + '/' + x._id, 'DELETE'); done('Deleted'); } }, 'danger')
    ]]));
}

function parseCSV(text) {
    const rows = [[]]; let cell = '', q = false;
    text = text.replace(/^\uFEFF/, '').replace(/\r/g, '');
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === '"') { if (q && text[i + 1] === '"') { cell += c; i++; } else q = !q; }
        else if (!q && (c === ',' || c === '\n')) { rows.at(-1).push(cell); cell = ''; if (c === '\n') rows.push([]); }
        else cell += c;
    }
    rows.at(-1).push(cell);
    const [head, ...body] = rows.filter(r => r.some(Boolean));
    return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

async function adminPage() {
    const [students, teachers, docs] = await Promise.all([api('/students'), api('/teachers'), api('/academic-pdfs')]);
    const pass = field('Password (12+ characters)', 'password', 'password', 'required minlength="12"');
    const copy = (f, x) => [...f.elements].forEach(i => { if (i.name && i.name !== 'password') i.value = x[i.name] ?? ''; });

    crud('Students', '/students', students,
        field('Admission no.', 'admissionNo', 'text', 'required') + field('Name', 'name', 'text', 'required') + classFields() + field('Email', 'email', 'email') + field('CGPA', 'cgpa', 'number', 'step="0.01" min="0" max="10"') + field('Attendance %', 'attendance', 'number', 'min="0" max="100"') + pass,
        ['admissionNo', 'name', 'branch', 'semester', 'section'], d => d, copy);

    const bulk = panel('Bulk CSV upload', '<form>' + field('CSV file', 'csv', 'file', 'accept=".csv" required') + submit('Upload') + '</form>');
    onSubmit(bulk.querySelector('form'), async f => {
        const out = await api('/students/bulk', 'POST', { rows: parseCSV(await f.elements.csv.files[0].text()) });
        notify('Added ' + out.added + ', failed ' + out.errors.length);
    });

    crud('Teachers', '/teachers', teachers,
        field('Faculty ID', 'facultyId', 'text', 'required') + field('Name', 'name', 'text', 'required') + field('Department', 'department', 'text', 'required') + field('Designation', 'designation') + field('Email', 'email', 'email') + field('Cabin', 'cabin') + pass + '<label class="field-wide">Classes, one per line: CSE-DS,3,A,Data Structures<textarea name="classes"></textarea></label>',
        ['facultyId', 'name', 'department'],
        d => ({ ...d, classes: d.classes.split('\n').filter(l => l.trim()).map(l => { const [branch, semester, section, ...s] = l.split(','); return { branch, semester, section, subject: s.join(',') }; }) }),
        (f, x) => copy(f, { ...x, classes: x.classes.map(c => [c.branch, c.semester, c.section, c.subject].join(',')).join('\n') }));

    pdfForm('/academic-pdfs');
    await pdfList('', docs);

    const kinds = ['notices', 'faculty', 'campus', 'calendar'];
    const c = panel('Notices, faculty, campus and calendar', '<form class="formgrid">' + select('Category', 'kind', kinds) + field('Title', 'title', 'text', 'required') + field('Date (calendar only)', 'date', 'date') + '<label class="field-wide">Details<textarea name="details" required></textarea></label>' + submit('Publish') + '</form>');
    onSubmit(c.querySelector('form'), async f => { await api('/content', 'POST', vals(f)); done('Published'); });
    const all = (await Promise.all(kinds.map(k => api('/content/' + k)))).flat();
    table(c, ['Category', 'Title', ''], all.map(x => [x.kind, x.title, btn('Delete', async () => { await api('/content/' + x._id, 'DELETE'); done('Deleted'); }, 'danger')]));
}

// ---------- Home, map, calendar and dashboard layout ----------
async function homePage() {
    const cards = [['🎓', 'Academics', 'Timetables, assignments and results', 'academics.html'], ['👩‍🏫', 'Faculty', 'Departments and cabins', 'faculty.html'], ['🗺️', 'Campus map', 'Explore the campus', 'campus_map.html'], ['📅', 'Calendar', 'Academic dates and events', 'calendar.html']];
    main.innerHTML = '<section class="hero"><h1>Welcome to <span class="gradient">Smart Campus</span></h1><p>ABES Engineering College</p><div class="actions"><a class="btn" href="Student_login.html">Student login</a> <a class="btn" href="teacher_login.html">Teacher login</a> <a class="btn" href="admin_login.html">Admin login</a></div></section><div class="stats"></div><div class="grid">' +
        cards.map(c => '<a class="card3d" href="' + c[3] + '"><span class="symbol">' + c[0] + '</span><h3>' + c[1] + '</h3><p>' + c[2] + '</p><span class="card-link">Open</span></a>').join('') + '</div>';
    const s = await api('/stats');
    main.querySelector('.stats').innerHTML = [['students', 'Students'], ['faculty', 'Faculty'], ['semesters', 'Semesters']].map(x => '<div class="card3d"><div class="number">' + fmt(s[x[0]]) + '</div><p>' + x[1] + '</p></div>').join('');
    await contentList('notices', 'Latest notices');
}

async function mapPage() {
    const places = [['Main Gate', 250, 320], ['Admin Block', 250, 210], ['Academic Block', 60, 90], ['Library', 250, 90], ['Computer Labs', 440, 90], ['Cafeteria', 60, 210], ['Auditorium', 440, 210], ['Sports Ground', 440, 320], ['Hostel', 60, 320]];
    const info = await api('/content/campus');
    const p = panel('Interactive campus map', '<p class="muted">Schematic view. Choose a building.</p><div class="map-wrap"><svg viewBox="0 0 600 400">' +
        places.map(b => '<g class="building" tabindex="0" role="button" data-name="' + b[0] + '"><rect x="' + b[1] + '" y="' + (b[2] - 40) + '" width="130" height="70" rx="12"></rect><text x="' + (b[1] + 65) + '" y="' + (b[2]) + '" text-anchor="middle">' + b[0] + '</text></g>').join('') + '</svg></div>');
    const out = panel('Building details', '<p>Select a building on the map.</p>');
    p.querySelectorAll('.building').forEach(g => {
        const show = () => {
            p.querySelectorAll('.building').forEach(x => x.classList.toggle('selected', x === g));
            const name = g.dataset.name, found = info.filter(c => c.title.toLowerCase().includes(name.toLowerCase()));
            out.innerHTML = '<h2>' + H(name) + '</h2>' + (found.map(c => '<p>' + H(c.details) + '</p>').join('') || '<p>No details added yet.</p>');
        };
        g.addEventListener('click', show);
        g.addEventListener('keydown', e => { if (e.key === 'Enter') show(); });
    });
    await contentList('campus', 'Campus information');
}

async function calendarPage() {
    const events = await api('/content/calendar');
    const p = panel('Academic calendar');
    const box = document.createElement('div');
    let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const move = n => () => { month = new Date(month.getFullYear(), month.getMonth() + n, 1); draw(); };
    const controls = el('<div class="cal-controls"></div>');
    const title = document.createElement('h3');
    controls.append(btn('Previous', move(-1), 'btn'), title, btn('Next', move(1), 'btn'));
    p.append(controls, box);
    function draw() {
        const y = month.getFullYear(), m = month.getMonth();
        title.textContent = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => '<div class="weekday">' + d + '</div>').join('') + '<div class="empty"></div>'.repeat(month.getDay());
        for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
            const key = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
            const list = events.filter(e => e.date === key);
            html += '<div class="' + (list.length ? 'event-day' : '') + '">' + d + list.map(e => '<small title="' + H(e.details) + '">' + H(e.title) + '</small>').join('') + '</div>';
        }
        box.innerHTML = '<div class="calendar">' + html + '</div>';
    }
    draw();
    await contentList('calendar', 'All events');
}

function sidebar() {
    const wrap = el('<div class="dashboard"><aside class="sidebar glass"></aside><div class="dashboard-content stack"></div></div>');
    const side = wrap.firstElementChild, content = wrap.lastElementChild;
    content.append(...main.childNodes);
    content.querySelectorAll('h2').forEach(h => {
        const section = h.parentElement;
        side.append(btn(h.textContent.split(':')[0], () => section.scrollIntoView({ behavior: 'smooth' })));
    });
    side.append(btn('Logout', logout, 'danger'));
    main.append(wrap);
}

const pages = {
    home: homePage,
    academics: () => { panel('Academics', '<p>Timetables, assignments and results are available after student login.</p><a class="btn" href="Student_login.html">Student login</a>'); },
    faculty: facultyPage,
    map: mapPage,
    calendar: calendarPage,
    'student-login': () => loginPage('student', 'Admission number', 'admissionNo', 'text'),
    'teacher-login': () => loginPage('teacher', 'Faculty ID', 'facultyId', 'text'),
    'admin-login': () => loginPage('admin', 'Email', 'email', 'email'),
    student: studentPage,
    teacher: teacherPage,
    admin: adminPage
};
(async () => {
    if (dashPages[page] && role() !== page) return location.replace(loginPages[page]);
    main.innerHTML = '';
    layout();
    try { await pages[page](); if (dashPages[page]) sidebar();
        const flash = sessionStorage.getItem('flash');
        if (flash) { notify(flash); scrollTo(0, Number(sessionStorage.getItem('scroll'))); sessionStorage.removeItem('flash'); sessionStorage.removeItem('scroll'); }
    }
    catch (err) { main.append(el('<p class="empty-message">' + H(err.message) + '. Check that the server is running.</p>')); }
})();

// ---------- Animated galaxy background ----------
(() => {
    const canvas = $('galaxy');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w, h, stars;
    const colors = ['#ffffff', '#9ecbff', '#c9a7ff', '#ff9ede'];

    function resize() {
        w = canvas.width = innerWidth;
        h = canvas.height = innerHeight;
        stars = Array.from({ length: Math.min(700, Math.floor(w * h / 2200)) }, (_, i) => {
            const r = Math.pow(Math.random(), 0.7) * Math.hypot(w, h) / 2;
            return {
                r,
                a: (i % 3) * 2.094 + r * 0.008 + (Math.random() - 0.5) * 1.3,
                size: Math.random() * 1.6 + 0.4,
                color: colors[i % colors.length],
                phase: Math.random() * 6.28
            };
        });
    }

    function draw(t) {
        const light = document.documentElement.dataset.theme === 'light';
        ctx.clearRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 2);
        glow.addColorStop(0, 'rgba(140,90,255,0.28)');
        glow.addColorStop(1, 'rgba(140,90,255,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        for (const s of stars) {
            const a = s.a + t * 0.00006;
            ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.002 + s.phase);
            ctx.fillStyle = light ? '#5b4bb7' : s.color;
            ctx.beginPath();
            ctx.arc(w / 2 + Math.cos(a) * s.r, h / 2 + Math.sin(a) * s.r * 0.65, s.size, 0, 6.29);
            ctx.fill();
        }
        requestAnimationFrame(draw);
    }

    addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
})();