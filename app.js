/* =========================================================
   Vidya Niketan Inter College — Interactive ERP Logic
   Persistent Demo State via localStorage
   ========================================================= */

const STORAGE_KEY = "vnic_erp_demo_v1";

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch (_) {}
  }
  return {
    students: INITIAL_STUDENTS.map(x => ({ ...x })),
    teachers: INITIAL_TEACHERS.map(x => ({ ...x })),
    admissions: INITIAL_ADMISSIONS.map(x => ({ ...x })),
    notices: INITIAL_NOTICES.map(x => ({ ...x })),
    receipts: INITIAL_RECEIPTS.map(x => ({ ...x }))
  };
}

let db = loadState();
let currentModule = "dashboard";
let currentRole = "admin";
let currentAttTab = "students";

function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function fmtINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function streamFee(stream) {
  if (stream.includes("Science")) return 18000;
  if (stream.includes("Commerce")) return 15000;
  return 13000;
}

function feeStatusOf(stu) {
  if (stu.paidFee >= stu.totalFee) return "paid";
  if (stu.paidFee > 0) return "partial";
  return "due";
}

function showToast(msg) {
  const wrap = $("#toastWrap");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---------- Navigation & Role Switch ----------
const MODULE_TITLES = {
  dashboard: ["Dashboard Overview", "Vidya Niketan Inter College • Class XI & XII (Science, Commerce, Arts)"],
  admissions: ["Online Admissions", "Manage Class 11 & 12 admission forms & enrollment"],
  fees: ["Fees & Receipts", "Track student dues, collect payments & print instant receipts"],
  attendance: ["Attendance Register", "Daily attendance tracking for students & teachers"],
  teachers: ["Teacher Records", "Faculty profiles, assigned classes, salaries & status"],
  students: ["Students Directory", "Enrolled students across Science, Commerce & Arts streams"],
  notices: ["Fee & Holiday Notices", "Publish circulars for fee deadlines, holidays & exams"]
};

function goModule(mod) {
  currentModule = mod;
  $$(".module").forEach(m => m.classList.remove("active"));
  $(`#mod-${mod}`).classList.add("active");
  $$(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.module === mod));
  const [title, sub] = MODULE_TITLES[mod] || ["Portal", ""];
  $("#pageHeading").textContent = title;
  $("#pageSub").textContent = sub;
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").classList.remove("open");
  renderAll();
}

function applyRoleVisibility() {
  const isAdmin = currentRole === "admin";
  const isTeacherOrAdmin = currentRole === "admin" || currentRole === "teacher";
  $$(".admin-only").forEach(el => {
    el.style.display = isAdmin ? "" : "none";
  });
  $$(".teacher-or-admin").forEach(el => {
    el.style.display = isTeacherOrAdmin ? "" : "none";
  });
}

// ---------- Render All ----------
function renderAll() {
  renderDashboard();
  renderAdmissions();
  renderFees();
  renderAttendance();
  renderTeachers();
  renderStudents();
  renderNotices();
  applyRoleVisibility();
}

// ---------- 1. Dashboard ----------
function renderDashboard() {
  const totalFee = db.students.reduce((a, s) => a + s.totalFee, 0);
  const collected = db.students.reduce((a, s) => a + s.paidFee, 0);
  const pending = Math.max(0, totalFee - collected);
  const presentStu = db.students.filter(s => s.attendance === "Present").length;
  const attPct = db.students.length ? Math.round((presentStu / db.students.length) * 100) : 0;
  const pendingAdm = db.admissions.filter(a => a.status === "Pending").length;

  $("#dashboardKpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Total Students</span><span class="kpi-icon">🎓</span></div>
      <div class="kpi-value">${db.students.length}</div>
      <div class="kpi-sub">${pendingAdm} pending admission(s)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Teachers / Staff</span><span class="kpi-icon" style="background:var(--purple-soft);">👩‍🏫</span></div>
      <div class="kpi-value">${db.teachers.length}</div>
      <div class="kpi-sub">${db.teachers.filter(t => t.attendance === "Present").length} present today</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Fees Collected</span><span class="kpi-icon" style="background:var(--success-soft);">💳</span></div>
      <div class="kpi-value">${fmtINR(collected)}</div>
      <div class="kpi-sub">Pending: ${fmtINR(pending)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Today's Attendance</span><span class="kpi-icon" style="background:var(--warning-soft);">✅</span></div>
      <div class="kpi-value">${attPct}%</div>
      <div class="kpi-sub">${presentStu} of ${db.students.length} students present</div>
    </div>
  `;

  $("#dashNotices").innerHTML = db.notices.slice(0, 3).map(n => `
    <div class="notice-item ${n.type}">
      <div class="notice-head">
        <h4>${n.title}</h4>
        <span class="badge badge-${n.type.toLowerCase()}">${n.type}</span>
      </div>
      <p class="notice-body">${n.body}</p>
      <div class="notice-meta">
        <span>📅 Date: ${n.date}</span>
        <span>⏰ Effective/Last Date: ${n.deadline}</span>
      </div>
    </div>
  `).join("");

  $("#dashReceipts").innerHTML = db.receipts.slice(0, 5).map(r => `
    <tr>
      <td><strong>${r.receiptNo}</strong><div style="font-size:0.74rem; color:var(--text-soft);">${r.date}</div></td>
      <td>${r.studentName}</td>
      <td><strong style="color:var(--success);">${fmtINR(r.amount)}</strong></td>
    </tr>
  `).join("");
}

// ---------- 2. Admissions ----------
function renderAdmissions() {
  const tbody = $("#admissionsTableBody");
  tbody.innerHTML = db.admissions.map(a => {
    const badgeCls = a.status === "Approved" ? "badge-approved" : "badge-pending";
    const actionHtml = a.status === "Pending"
      ? `<button class="btn btn-success btn-sm" data-approve="${a.appId}">Approve & Enroll</button>`
      : `<span style="font-size:0.78rem; color:var(--text-soft);">Enrolled</span>`;
    return `
      <tr>
        <td><strong>${a.appId}</strong></td>
        <td>${a.name}<div style="font-size:0.74rem; color:var(--text-soft);">Applied: ${a.date}</div></td>
        <td>${a.className} • ${a.stream}</td>
        <td>${a.prevMarks}</td>
        <td>${a.phone}</td>
        <td><span class="badge ${badgeCls}">${a.status}</span></td>
        <td class="admin-only">${actionHtml}</td>
      </tr>
    `;
  }).join("");
}

// ---------- 3. Fees & Receipts ----------
function renderFees() {
  const totalFee = db.students.reduce((a, s) => a + s.totalFee, 0);
  const collected = db.students.reduce((a, s) => a + s.paidFee, 0);
  const pending = Math.max(0, totalFee - collected);
  const dueCount = db.students.filter(s => feeStatusOf(s) !== "paid").length;

  $("#feeKpis").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Total Annual Fee</div><div class="kpi-value">${fmtINR(totalFee)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Total Collected</div><div class="kpi-value" style="color:var(--success);">${fmtINR(collected)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Pending Dues</div><div class="kpi-value" style="color:var(--danger);">${fmtINR(pending)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Students With Dues</div><div class="kpi-value">${dueCount}</div></div>
  `;

  const q = ($("#feeSearch").value || "").toLowerCase();
  const filter = $("#feeFilter").value || "all";

  const filtered = db.students.filter(s => {
    const st = feeStatusOf(s);
    const matchF = filter === "all" || st === filter;
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.stream.toLowerCase().includes(q);
    return matchF && matchQ;
  });

  $("#feesTableBody").innerHTML = filtered.map(s => {
    const bal = Math.max(0, s.totalFee - s.paidFee);
    const st = feeStatusOf(s);
    const label = st === "paid" ? "Paid" : st === "partial" ? "Partial" : "Due";
    return `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.name}</td>
        <td>${s.className} • ${s.stream}</td>
        <td>${fmtINR(s.totalFee)}</td>
        <td style="color:var(--success); font-weight:600;">${fmtINR(s.paidFee)}</td>
        <td style="color:${bal > 0 ? "var(--danger)" : "var(--text-soft)"}; font-weight:600;">${fmtINR(bal)}</td>
        <td><span class="badge badge-${st}">${label}</span></td>
        <td>
          ${bal > 0
            ? `<button class="btn btn-primary btn-sm" data-pay="${s.id}">Collect Fee</button>`
            : `<button class="btn btn-secondary btn-sm" disabled>Cleared</button>`
          }
        </td>
      </tr>
    `;
  }).join("");

  $("#receiptsTableBody").innerHTML = db.receipts.map(r => `
    <tr>
      <td><strong>${r.receiptNo}</strong></td>
      <td>${r.date}</td>
      <td>${r.studentName} <span style="font-size:0.74rem; color:var(--text-soft);">(${r.studentId})</span></td>
      <td>${r.mode}</td>
      <td><strong style="color:var(--success);">${fmtINR(r.amount)}</strong></td>
      <td><button class="btn btn-secondary btn-sm" data-view-receipt="${r.receiptNo}">View / Print</button></td>
    </tr>
  `).join("");
}

function openPayModal(studentId) {
  const s = db.students.find(x => x.id === studentId);
  if (!s) return;
  const bal = Math.max(0, s.totalFee - s.paidFee);
  $("#payStudentId").value = s.id;
  $("#payStudentSub").textContent = `${s.name} (${s.id}) • ${s.className} ${s.stream}`;
  $("#payBalance").value = fmtINR(bal);
  $("#payAmount").value = bal;
  $("#payAmount").max = bal;
  openOverlay("payOverlay");
}

function openReceiptModal(receiptNo) {
  const r = db.receipts.find(x => x.receiptNo === receiptNo);
  if (!r) return;
  $("#receiptContent").innerHTML = `
    <div class="receipt-head">
      <h3 style="margin-bottom:2px;">Vidya Niketan Inter College</h3>
      <div style="font-size:0.78rem; color:var(--text-soft);">Civil Lines, Main Road • Session 2026–27</div>
      <div style="margin-top:8px;"><span class="badge badge-paid">OFFICIAL FEE RECEIPT</span></div>
    </div>
    <div class="receipt-row"><span>Receipt No:</span><strong>${r.receiptNo}</strong></div>
    <div class="receipt-row"><span>Payment Date:</span><strong>${r.date}</strong></div>
    <div class="receipt-row"><span>Student Name:</span><strong>${r.studentName} (${r.studentId})</strong></div>
    <div class="receipt-row"><span>Class & Stream:</span><strong>${r.className}</strong></div>
    <div class="receipt-row"><span>Payment Mode:</span><strong>${r.mode}</strong></div>
    <div class="receipt-row total"><span>Amount Paid:</span><span>${fmtINR(r.amount)}</span></div>
    <div style="text-align:center; font-size:0.74rem; color:var(--text-soft); margin-top:12px;">
      This is a computer-generated receipt from the College ERP Demo Portal.
    </div>
  `;
  openOverlay("receiptOverlay");
}

// ---------- 4. Attendance ----------
function renderAttendance() {
  $("#attDateLabel").textContent = `Today's Register • ${todayISO()}`;
  const list = currentAttTab === "students" ? db.students : db.teachers;
  const p = list.filter(x => x.attendance === "Present").length;
  const a = list.filter(x => x.attendance === "Absent").length;
  const l = list.filter(x => x.attendance === "Leave").length;
  const pct = list.length ? Math.round((p / list.length) * 100) : 0;

  $("#attSummaryKpis").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Present</div><div class="kpi-value" style="color:var(--success);">${p}</div></div>
    <div class="kpi-card"><div class="kpi-label">Absent</div><div class="kpi-value" style="color:var(--danger);">${a}</div></div>
    <div class="kpi-card"><div class="kpi-label">On Leave</div><div class="kpi-value" style="color:var(--warning);">${l}</div></div>
    <div class="kpi-card"><div class="kpi-label">Attendance %</div><div class="kpi-value">${pct}%</div></div>
  `;

  if (currentAttTab === "students") {
    $("#attTableHead").innerHTML = `<th>Roll / ID</th><th>Student Name</th><th>Class & Stream</th><th>Status</th><th>Mark Today</th>`;
    $("#attTableBody").innerHTML = db.students.map(s => `
      <tr>
        <td><strong>#${s.roll}</strong> <span style="font-size:0.74rem; color:var(--text-soft);">(${s.id})</span></td>
        <td>${s.name}</td>
        <td>${s.className} • ${s.stream}</td>
        <td><span class="badge badge-${s.attendance.toLowerCase()}">${s.attendance}</span></td>
        <td>
          <div class="att-group">
            <button class="att-btn ${s.attendance === "Present" ? "active-P" : ""}" data-att-type="students" data-att-id="${s.id}" data-att-val="Present">P</button>
            <button class="att-btn ${s.attendance === "Absent" ? "active-A" : ""}" data-att-type="students" data-att-id="${s.id}" data-att-val="Absent">A</button>
            <button class="att-btn ${s.attendance === "Leave" ? "active-L" : ""}" data-att-type="students" data-att-id="${s.id}" data-att-val="Leave">L</button>
          </div>
        </td>
      </tr>
    `).join("");
  } else {
    $("#attTableHead").innerHTML = `<th>ID</th><th>Teacher Name</th><th>Subject & Classes</th><th>Status</th><th>Mark Today</th>`;
    $("#attTableBody").innerHTML = db.teachers.map(t => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${t.name}</td>
        <td>${t.subject} • ${t.classes}</td>
        <td><span class="badge badge-${t.attendance.toLowerCase()}">${t.attendance}</span></td>
        <td>
          <div class="att-group">
            <button class="att-btn ${t.attendance === "Present" ? "active-P" : ""}" data-att-type="teachers" data-att-id="${t.id}" data-att-val="Present">P</button>
            <button class="att-btn ${t.attendance === "Absent" ? "active-A" : ""}" data-att-type="teachers" data-att-id="${t.id}" data-att-val="Absent">A</button>
            <button class="att-btn ${t.attendance === "Leave" ? "active-L" : ""}" data-att-type="teachers" data-att-id="${t.id}" data-att-val="Leave">L</button>
          </div>
        </td>
      </tr>
    `).join("");
  }
}

// ---------- 5. Teachers ----------
function renderTeachers() {
  const q = ($("#teacherSearch").value || "").toLowerCase();
  const filtered = db.teachers.filter(t =>
    !q ||
    t.name.toLowerCase().includes(q) ||
    t.subject.toLowerCase().includes(q) ||
    t.id.toLowerCase().includes(q)
  );

  $("#teachersTableBody").innerHTML = filtered.map(t => {
    const badgeCls = t.status === "Active" ? "badge-active" : "badge-leave";
    return `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td><strong>${t.name}</strong><div style="font-size:0.74rem; color:var(--text-soft);">${t.qualification}</div></td>
        <td>${t.subject}</td>
        <td>${t.classes}</td>
        <td>${t.phone}</td>
        <td class="admin-only">${fmtINR(t.salary)}/mo</td>
        <td><span class="badge ${badgeCls}">${t.status}</span></td>
        <td class="admin-only">
          <div style="display:flex; gap:6px;">
            <button class="btn btn-secondary btn-sm" data-toggle-tch="${t.id}">${t.status === "Active" ? "Set Leave" : "Set Active"}</button>
            <button class="btn btn-danger-soft btn-sm" data-del-tch="${t.id}">✕</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// ---------- 6. Students Directory ----------
function renderStudents() {
  const q = ($("#studentSearch").value || "").toLowerCase();
  const cls = $("#studentClassFilter").value || "all";

  const filtered = db.students.filter(s => {
    const matchC = cls === "all" || s.className === cls;
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.stream.toLowerCase().includes(q) || String(s.roll).includes(q);
    return matchC && matchQ;
  });

  $("#studentsTableBody").innerHTML = filtered.map(s => {
    const st = feeStatusOf(s);
    const bal = Math.max(0, s.totalFee - s.paidFee);
    return `
      <tr>
        <td><strong>${s.id}</strong><div style="font-size:0.74rem; color:var(--text-soft);">Roll #${s.roll}</div></td>
        <td><strong>${s.name}</strong></td>
        <td>${s.className} • ${s.stream}</td>
        <td>${s.parent}<div style="font-size:0.74rem; color:var(--text-soft);">📞 ${s.phone}</div></td>
        <td><span class="badge badge-${s.attendance.toLowerCase()}">${s.attendance}</span></td>
        <td><span class="badge badge-${st}">${st === "paid" ? "Paid" : "Due " + fmtINR(bal)}</span></td>
      </tr>
    `;
  }).join("");
}

// ---------- 7. Notices ----------
function renderNotices() {
  const filter = $("#noticeFilter").value || "All";
  const filtered = db.notices.filter(n => filter === "All" || n.type === filter);

  $("#allNoticesList").innerHTML = filtered.map(n => `
    <div class="notice-item ${n.type}">
      <div class="notice-head">
        <h4>${n.title}</h4>
        <div style="display:flex; gap:6px; align-items:center;">
          <span class="badge badge-${n.type.toLowerCase()}">${n.type}</span>
          <button class="btn btn-danger-soft btn-sm teacher-or-admin" data-del-notice="${n.id}" title="Delete notice">✕</button>
        </div>
      </div>
      <p class="notice-body">${n.body}</p>
      <div class="notice-meta">
        <span>📅 Published: ${n.date}</span>
        <span>⏰ Effective/Last Date: ${n.deadline}</span>
        <span>👥 ${n.audience}</span>
      </div>
    </div>
  `).join("");
}

// ---------- Overlays ----------
function openOverlay(id) {
  document.getElementById(id).classList.add("open");
}
function closeOverlay(id) {
  document.getElementById(id).classList.remove("open");
}

// ---------- Wire Events ----------
function init() {
  $("#ntcDeadline").value = todayISO();

  // Sidebar navigation
  $$(".nav-btn").forEach(btn => btn.addEventListener("click", () => goModule(btn.dataset.module)));
  $$("[data-go]").forEach(btn => btn.addEventListener("click", () => goModule(btn.dataset.go)));

  // Mobile sidebar
  $("#mobileMenuBtn").addEventListener("click", () => {
    $("#sidebar").classList.add("open");
    $("#sidebarBackdrop").classList.add("open");
  });
  $("#sidebarBackdrop").addEventListener("click", () => {
    $("#sidebar").classList.remove("open");
    $("#sidebarBackdrop").classList.remove("open");
  });

  // Role switcher
  $("#roleSelect").addEventListener("change", (e) => {
    currentRole = e.target.value;
    applyRoleVisibility();
    showToast(`Switched view to: ${e.target.options[e.target.selectedIndex].text}`);
  });

  // Reset demo data
  $("#resetDemoBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    db = loadState();
    renderAll();
    showToast("Demo data reset to fresh state!");
  });

  // Admission form submit
  $("#admissionForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const appId = "ADM-2026-" + Math.floor(404 + Math.random() * 590);
    db.admissions.unshift({
      appId,
      name: $("#admName").value.trim(),
      parent: $("#admParent").value.trim(),
      className: $("#admClass").value,
      stream: $("#admStream").value,
      prevMarks: $("#admMarks").value.trim(),
      phone: $("#admPhone").value.trim(),
      status: "Pending",
      date: todayISO()
    });
    saveDB();
    e.target.reset();
    renderAll();
    showToast(`Application ${appId} submitted!`);
  });

  // Collect Fee form submit
  $("#payForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = $("#payStudentId").value;
    const amt = Number($("#payAmount").value);
    const mode = $("#payMode").value;
    const stu = db.students.find(x => x.id === id);
    if (!stu || amt <= 0) return;

    stu.paidFee = Math.min(stu.totalFee, stu.paidFee + amt);
    stu.lastPaid = todayISO();

    const receiptNo = "RCP-" + Math.floor(8903 + Math.random() * 990);
    db.receipts.unshift({
      receiptNo,
      studentId: stu.id,
      studentName: stu.name,
      className: `${stu.className} • ${stu.stream}`,
      amount: amt,
      mode,
      date: todayISO()
    });

    saveDB();
    closeOverlay("payOverlay");
    renderAll();
    openReceiptModal(receiptNo);
    showToast(`Collected ${fmtINR(amt)} from ${stu.name}!`);
  });

  $("#printReceiptBtn").addEventListener("click", () => window.print());

  // Attendance tabs & mark all present
  $$("[data-att-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      $$("[data-att-tab]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentAttTab = btn.dataset.attTab;
      renderAttendance();
    });
  });

  $("#markAllPresentBtn").addEventListener("click", () => {
    const list = currentAttTab === "students" ? db.students : db.teachers;
    list.forEach(item => { item.attendance = "Present"; });
    saveDB();
    renderAll();
    showToast(`Marked all ${currentAttTab} Present for today!`);
  });

  // Teacher form submit
  $("#teacherForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = "TCH-" + String(db.teachers.length + 1).padStart(2, "0");
    db.teachers.unshift({
      id,
      name: $("#tchName").value.trim(),
      subject: $("#tchSubject").value.trim(),
      qualification: $("#tchQual").value.trim(),
      classes: $("#tchClasses").value.trim(),
      phone: $("#tchPhone").value.trim(),
      salary: Number($("#tchSalary").value),
      status: "Active",
      attendance: "Present"
    });
    saveDB();
    e.target.reset();
    renderAll();
    showToast(`Added teacher record ${id}!`);
  });

  // Notice form submit
  $("#noticeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = "NTC-" + Date.now();
    db.notices.unshift({
      id,
      type: $("#ntcType").value,
      title: $("#ntcTitle").value.trim(),
      date: todayISO(),
      deadline: $("#ntcDeadline").value,
      audience: $("#ntcAudience").value,
      body: $("#ntcBody").value.trim()
    });
    saveDB();
    e.target.reset();
    $("#ntcDeadline").value = todayISO();
    renderAll();
    showToast("Notice published live to Dashboard & Board!");
  });

  // Search & filters
  $("#feeSearch").addEventListener("input", renderFees);
  $("#feeFilter").addEventListener("change", renderFees);
  $("#teacherSearch").addEventListener("input", renderTeachers);
  $("#studentSearch").addEventListener("input", renderStudents);
  $("#studentClassFilter").addEventListener("change", renderStudents);
  $("#noticeFilter").addEventListener("change", renderNotices);

  // Delegated actions
  document.addEventListener("click", (e) => {
    const approveBtn = e.target.closest("[data-approve]");
    if (approveBtn) {
      const app = db.admissions.find(a => a.appId === approveBtn.dataset.approve);
      if (app && app.status === "Pending") {
        app.status = "Approved";
        const newId = "VN-" + (101 + db.students.length);
        db.students.unshift({
          id: newId,
          name: app.name,
          className: app.className,
          stream: app.stream,
          roll: db.students.length + 1,
          parent: app.parent || "Guardian",
          phone: app.phone,
          attendance: "Present",
          totalFee: streamFee(app.stream),
          paidFee: 0,
          lastPaid: "-"
        });
        saveDB();
        renderAll();
        showToast(`Approved ${app.name} & enrolled as ${newId}!`);
      }
      return;
    }

    const payBtn = e.target.closest("[data-pay]");
    if (payBtn) {
      openPayModal(payBtn.dataset.pay);
      return;
    }

    const rcpBtn = e.target.closest("[data-view-receipt]");
    if (rcpBtn) {
      openReceiptModal(rcpBtn.dataset.viewReceipt);
      return;
    }

    const attBtn = e.target.closest("[data-att-id]");
    if (attBtn) {
      const list = attBtn.dataset.attType === "students" ? db.students : db.teachers;
      const item = list.find(x => x.id === attBtn.dataset.attId);
      if (item) {
        item.attendance = attBtn.dataset.attVal;
        saveDB();
        renderAll();
      }
      return;
    }

    const tToggle = e.target.closest("[data-toggle-tch]");
    if (tToggle) {
      const tch = db.teachers.find(x => x.id === tToggle.dataset.toggleTch);
      if (tch) {
        tch.status = tch.status === "Active" ? "On Leave" : "Active";
        tch.attendance = tch.status === "Active" ? "Present" : "Leave";
        saveDB();
        renderAll();
        showToast(`Updated ${tch.name} status to ${tch.status}`);
      }
      return;
    }

    const tDel = e.target.closest("[data-del-tch]");
    if (tDel) {
      db.teachers = db.teachers.filter(x => x.id !== tDel.dataset.delTch);
      saveDB();
      renderAll();
      showToast("Teacher record removed");
      return;
    }

    const nDel = e.target.closest("[data-del-notice]");
    if (nDel) {
      db.notices = db.notices.filter(x => x.id !== nDel.dataset.delNotice);
      saveDB();
      renderAll();
      showToast("Notice deleted");
      return;
    }

    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) {
      closeOverlay(closeBtn.dataset.close);
    }
  });

  $$(".overlay").forEach(ov => {
    ov.addEventListener("click", (e) => {
      if (e.target === ov) closeOverlay(ov.id);
    });
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
