/* ============================================================
   منطق التطبيق الرئيسي — موقع التقويم الذاتي المدرسي
   ============================================================ */

const app = document.getElementById("app");
let currentChart1 = null;
let currentChart2 = null;

/* ---------------- أدوات مساعدة عامة ---------------- */
function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function statusBadge(status) {
  const map = {
    "قيد التنفيذ": "badge-info",
    "شارف على الانتهاء": "badge-warning",
    "مكتملة": "badge-success",
    "متعثرة": "badge-danger",
  };
  return `<span class="badge ${map[status] || "badge-info"}">${status}</span>`;
}

function progressBar(value) {
  const v = Math.round(value);
  let cls = "low";
  if (v >= 75) cls = "high";
  else if (v >= 40) cls = "mid";
  return `
    <div class="progress-track" title="${v}%">
      <div class="progress-fill ${cls}" style="width:${v}%"></div>
    </div>
    <span class="progress-label">${v}%</span>`;
}

function domainAvgProgress(domainId) {
  const progress = Store.getProgress();
  const codes = ALL_INDICATORS.filter((i) => i.domainId === domainId).map((i) => i.code);
  if (!codes.length) return 0;
  const sum = codes.reduce((acc, c) => acc + (progress[c] ?? 0), 0);
  return sum / codes.length;
}

function overallProgress() {
  const progress = Store.getProgress();
  const codes = ALL_INDICATORS.map((i) => i.code).filter((c) => progress[c] !== undefined);
  if (!codes.length) return 0;
  const sum = codes.reduce((acc, c) => acc + progress[c], 0);
  return sum / codes.length;
}

/* ---------------- التنقل / الشريط العلوي ---------------- */
function renderNav() {
  const links = [
    ["#/", "الرئيسية"],
    ["#/standards", "المعايير"],
    ["#/plans", "خطط التحسين"],
    ["#/dashboard", "لوحة المؤشرات"],
    ["#/evidence", "الأدلة"],
  ];
  const hash = location.hash || "#/";
  const isLogged = Store.isLoggedIn();

  const nav = document.getElementById("nav-links");
  nav.innerHTML = links
    .map(
      ([href, label]) =>
        `<a href="${href}" class="nav-link ${hash === href || (href !== "#/" && hash.startsWith(href)) ? "active" : ""}">${label}</a>`
    )
    .join("");

  const authArea = document.getElementById("nav-auth");
  if (isLogged) {
    authArea.innerHTML = `
      <a href="#/admin" class="btn btn-ghost">لوحة التحكم</a>
      <button id="logout-btn" class="btn btn-outline">خروج</button>`;
    document.getElementById("logout-btn").onclick = () => {
      Store.logout();
      location.hash = "#/";
      render();
    };
  } else {
    authArea.innerHTML = `<a href="#/login" class="btn btn-outline">دخول الإدارة</a>`;
  }
}

/* ---------------- الصفحة الرئيسية ---------------- */
function pageHome() {
  const overall = overallProgress();
  const totalIndicators = ALL_INDICATORS.length;
  const totalDomains = DOMAINS.length;
  const totalStandards = DOMAINS.reduce((a, d) => a + d.standards.length, 0);

  const cardsHtml = DOMAINS.map((d) => {
    const avg = domainAvgProgress(d.id);
    return `
      <a href="#/standards/${d.id}" class="glass-card domain-card" style="--accent:${d.color}">
        <div class="domain-card-icon">${d.icon}</div>
        <h3>${d.name}</h3>
        <p>${d.desc}</p>
        <div class="domain-card-footer">
          <span>${d.standards.length} معايير</span>
          <span>${d.standards.reduce((a, s) => a + s.indicators.length, 0)} مؤشر</span>
        </div>
        ${progressBar(avg)}
      </a>`;
  }).join("");

  app.innerHTML = `
    <section class="hero">
      <div class="hero-pattern" aria-hidden="true"></div>
      <div class="hero-content">
        <p class="eyebrow">منصة التقويم الذاتي المدرسي · 1447هـ</p>
        <h1>${SCHOOL_INFO.name}</h1>
        <p class="hero-sub">
          منصة رقمية متكاملة لمتابعة تحقق معايير ومؤشرات التقويم والاعتماد المدرسي،
          وربطها بالأدلة وخطط التحسين، لدعم رحلة مدرستنا نحو التميز المستدام
          تحقيقًا لرؤية المملكة 2030.
        </p>
        <div class="hero-actions">
          <a href="#/standards" class="btn btn-primary">استعراض المعايير</a>
          <a href="#/dashboard" class="btn btn-outline-invert">لوحة المؤشرات</a>
        </div>
      </div>
      <div class="hero-ring">
        <svg viewBox="0 0 140 140" class="ring-svg">
          <circle cx="70" cy="70" r="60" class="ring-bg"/>
          <circle cx="70" cy="70" r="60" class="ring-fg" style="stroke-dasharray:${
            2 * Math.PI * 60
          }; stroke-dashoffset:${2 * Math.PI * 60 * (1 - overall / 100)}"/>
        </svg>
        <div class="ring-label">
          <span class="ring-value">${Math.round(overall)}%</span>
          <span class="ring-caption">نسبة الإنجاز العامة</span>
        </div>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">نبذة عن التقويم الذاتي المدرسي</h2>
      <p class="section-text">
        يهدف التقويم الذاتي المدرسي إلى تمكين المدرسة من تحليل واقعها التعليمي والإداري،
        والاستثمار الأمثل لمواردها البشرية والمادية، وتلبية احتياجات جميع المتعلمين،
        عبر أربعة مجالات رئيسية تضم ${totalStandards} معيارًا و ${totalIndicators} مؤشرًا.
      </p>
    </section>

    <section class="section">
      <h2 class="section-title">مجالات المعايير</h2>
      <div class="grid domains-grid">${cardsHtml}</div>
    </section>

    <section class="section stats-strip">
      <div class="stat-box"><span>${totalDomains}</span><label>مجالات</label></div>
      <div class="stat-box"><span>${totalStandards}</span><label>معايير</label></div>
      <div class="stat-box"><span>${totalIndicators}</span><label>مؤشرات</label></div>
      <div class="stat-box"><span>${Store.getPlans().length}</span><label>خطط تحسين نشطة</label></div>
    </section>
  `;
}

/* ---------------- صفحة المعايير ---------------- */
function pageStandards(domainId) {
  if (domainId) return pageStandardDetail(domainId);

  const cardsHtml = DOMAINS.map((d) => {
    const avg = domainAvgProgress(d.id);
    return `
      <a href="#/standards/${d.id}" class="glass-card domain-card" style="--accent:${d.color}">
        <div class="domain-card-icon">${d.icon}</div>
        <h3>${d.name}</h3>
        <p>${d.desc}</p>
        <div class="domain-card-footer">
          <span>${d.standards.length} معايير</span>
          <span>${d.standards.reduce((a, s) => a + s.indicators.length, 0)} مؤشر</span>
        </div>
        ${progressBar(avg)}
      </a>`;
  }).join("");

  app.innerHTML = `
    <section class="page-header">
      <h1>معايير التقويم والاعتماد المدرسي</h1>
      <p>استعرض المجالات الأربعة والمعايير والمؤشرات الخاصة بكل منها.</p>
    </section>
    <section class="section">
      <div class="grid domains-grid">${cardsHtml}</div>
    </section>
  `;
}

function pageStandardDetail(domainId) {
  const domain = DOMAINS.find((d) => d.id === domainId);
  if (!domain) return pageNotFound();
  const progress = Store.getProgress();
  const isAdmin = Store.isLoggedIn();

  const standardsHtml = domain.standards
    .map((s) => {
      const indicatorsHtml = s.indicators
        .map((i) => {
          const val = progress[i.code] ?? 0;
          const tipsHtml = i.tips && i.tips.length
            ? `<ul class="tips-list">${i.tips.map((t) => `<li>${t}</li>`).join("")}</ul>`
            : s.groupTips
            ? `<ul class="tips-list">${s.groupTips.map((t) => `<li>${t}</li>`).join("")}</ul>`
            : "";
          const toolsHtml = i.tools && i.tools.length
            ? `<div class="tools-row">${i.tools.map((t) => `<span class="tool-chip">${t}</span>`).join("")}</div>`
            : "";
          return `
            <details class="indicator-item">
              <summary>
                <span class="indicator-code">${i.code}</span>
                <span class="indicator-text">${i.text}</span>
                <span class="indicator-progress">${progressBar(val)}</span>
              </summary>
              <div class="indicator-body">
                ${toolsHtml}
                ${tipsHtml}
                ${
                  isAdmin
                    ? `<div class="admin-inline">
                        <label>تحديث نسبة الإنجاز:
                          <input type="range" min="0" max="100" value="${val}" data-code="${i.code}" class="progress-input"/>
                          <span class="range-val">${val}%</span>
                        </label>
                      </div>`
                    : ""
                }
              </div>
            </details>`;
        })
        .join("");
      return `
        <div class="standard-block">
          <h3 class="standard-title">${s.name} <span class="muted">(${s.indicators.length} مؤشر)</span></h3>
          ${indicatorsHtml}
        </div>`;
    })
    .join("");

  app.innerHTML = `
    <section class="page-header" style="--accent:${domain.color}">
      <a href="#/standards" class="back-link">‹ رجوع لكل المجالات</a>
      <h1>${domain.icon} ${domain.name}</h1>
      <p>${domain.desc}</p>
      ${progressBar(domainAvgProgress(domain.id))}
    </section>
    <section class="section">${standardsHtml}</section>
  `;

  if (isAdmin) {
    app.querySelectorAll(".progress-input").forEach((input) => {
      input.addEventListener("input", (e) => {
        const code = e.target.dataset.code;
        const val = e.target.value;
        e.target.nextElementSibling.textContent = val + "%";
        Store.setIndicatorProgress(code, val);
      });
    });
  }
}

function pageNotFound() {
  app.innerHTML = `<section class="section"><h1>404</h1><p>الصفحة غير موجودة.</p></section>`;
}

/* ---------------- صفحة خطط التحسين ---------------- */
function pagePlans() {
  const plans = Store.getPlans();
  const isAdmin = Store.isLoggedIn();

  const rows = plans
    .map(
      (p) => `
      <div class="plan-card glass-card">
        <div class="plan-head">
          <h3>${p.name}</h3>
          ${statusBadge(p.status)}
        </div>
        <p class="plan-meta">${p.domainId ? DOMAINS.find((d) => d.id === p.domainId)?.name || "" : ""} · ${p.standardName || ""} ${
        p.indicatorCode ? "· مؤشر " + p.indicatorCode : ""
      }</p>
        <p><strong>الهدف:</strong> ${p.goal}</p>
        <p><strong>الإجراءات:</strong> ${p.actions}</p>
        <p class="plan-meta"><strong>المسؤول:</strong> ${p.owner} &nbsp;|&nbsp; ${p.startDate} → ${p.endDate}</p>
        <div class="plan-progress">
          ${progressBar(p.progress)}
          ${
            isAdmin
              ? `<input type="range" min="0" max="100" value="${p.progress}" class="progress-input plan-progress-input" data-id="${p.id}"/>`
              : ""
          }
        </div>
        ${
          isAdmin
            ? `<div class="plan-actions">
                <button class="btn btn-outline btn-sm edit-plan" data-id="${p.id}">تعديل</button>
                <button class="btn btn-danger btn-sm delete-plan" data-id="${p.id}">حذف</button>
              </div>`
            : ""
        }
      </div>`
    )
    .join("");

  app.innerHTML = `
    <section class="page-header">
      <h1>خطط التحسين</h1>
      <p>متابعة خطط التحسين المرتبطة بمجالات ومؤشرات التقويم الذاتي.</p>
      ${isAdmin ? `<button id="add-plan-btn" class="btn btn-primary">+ إضافة خطة جديدة</button>` : ""}
    </section>
    <section class="section">
      <div class="grid plans-grid">${rows || "<p>لا توجد خطط تحسين مضافة بعد.</p>"}</div>
    </section>
    <div id="plan-modal-root"></div>
  `;

  if (isAdmin) {
    document.getElementById("add-plan-btn").onclick = () => openPlanModal();
    app.querySelectorAll(".edit-plan").forEach((btn) => {
      btn.onclick = () => openPlanModal(plans.find((p) => p.id === btn.dataset.id));
    });
    app.querySelectorAll(".delete-plan").forEach((btn) => {
      btn.onclick = () => {
        if (confirm("هل أنت متأكدة من حذف هذه الخطة؟")) {
          Store.deletePlan(btn.dataset.id);
          pagePlans();
        }
      };
    });
    app.querySelectorAll(".plan-progress-input").forEach((input) => {
      input.addEventListener("change", (e) => {
        const plans2 = Store.getPlans();
        const plan = plans2.find((p) => p.id === e.target.dataset.id);
        if (plan) {
          plan.progress = Number(e.target.value);
          Store.savePlan(plan);
          pagePlans();
        }
      });
    });
  }
}

function openPlanModal(existing) {
  const isEdit = !!existing;
  const modalRoot = document.getElementById("plan-modal-root");
  const domainOptions = DOMAINS.map(
    (d) => `<option value="${d.id}" ${existing?.domainId === d.id ? "selected" : ""}>${d.name}</option>`
  ).join("");

  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal glass-card">
        <h2>${isEdit ? "تعديل خطة تحسين" : "إضافة خطة تحسين"}</h2>
        <form id="plan-form" class="form-grid">
          <label>اسم الخطة <input required name="name" value="${existing?.name || ""}"/></label>
          <label>المجال
            <select name="domainId">${domainOptions}</select>
          </label>
          <label>المؤشر / المعيار <input name="standardName" value="${existing?.standardName || ""}" placeholder="مثال: التخطيط"/></label>
          <label>رمز المؤشر <input name="indicatorCode" value="${existing?.indicatorCode || ""}" placeholder="مثال: 1-1-1-1"/></label>
          <label>الهدف <textarea name="goal" required>${existing?.goal || ""}</textarea></label>
          <label>الإجراءات <textarea name="actions">${existing?.actions || ""}</textarea></label>
          <label>المسؤول <input name="owner" value="${existing?.owner || ""}"/></label>
          <label>تاريخ البداية <input type="date" name="startDate" value="${existing?.startDate || ""}"/></label>
          <label>تاريخ النهاية <input type="date" name="endDate" value="${existing?.endDate || ""}"/></label>
          <label>نسبة الإنجاز
            <input type="number" min="0" max="100" name="progress" value="${existing?.progress ?? 0}"/>
          </label>
          <label>حالة التنفيذ
            <select name="status">
              ${["قيد التنفيذ", "شارف على الانتهاء", "مكتملة", "متعثرة"]
                .map((s) => `<option ${existing?.status === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </label>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">${isEdit ? "حفظ التعديلات" : "إضافة الخطة"}</button>
            <button type="button" id="cancel-modal" class="btn btn-outline">إلغاء</button>
          </div>
        </form>
      </div>
    </div>`;

  document.getElementById("cancel-modal").onclick = () => (modalRoot.innerHTML = "");
  document.getElementById("plan-form").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const plan = {
      id: existing?.id || "plan-" + Date.now(),
      name: fd.get("name"),
      domainId: fd.get("domainId"),
      standardName: fd.get("standardName"),
      indicatorCode: fd.get("indicatorCode"),
      goal: fd.get("goal"),
      actions: fd.get("actions"),
      owner: fd.get("owner"),
      startDate: fd.get("startDate"),
      endDate: fd.get("endDate"),
      progress: Number(fd.get("progress")),
      status: fd.get("status"),
    };
    Store.savePlan(plan);
    modalRoot.innerHTML = "";
    pagePlans();
  };
}

/* ---------------- لوحة المؤشرات ---------------- */
function pageDashboard() {
  const progress = Store.getProgress();
  const totalIndicators = ALL_INDICATORS.length;
  const completed = Object.values(progress).filter((v) => v >= 100).length;
  const overall = overallProgress();

  app.innerHTML = `
    <section class="page-header">
      <h1>لوحة المؤشرات</h1>
      <p>نظرة عامة على نسب تحقق المعايير والمؤشرات في المدرسة.</p>
    </section>
    <section class="section stats-strip">
      <div class="stat-box"><span>${DOMAINS.length}</span><label>عدد المجالات</label></div>
      <div class="stat-box"><span>${totalIndicators}</span><label>عدد المؤشرات</label></div>
      <div class="stat-box"><span>${completed}</span><label>مؤشرات مكتملة</label></div>
      <div class="stat-box"><span>${Math.round(overall)}%</span><label>نسبة الإنجاز العامة</label></div>
    </section>
    <section class="section charts-grid">
      <div class="glass-card chart-card">
        <h3>متوسط الإنجاز حسب المجال</h3>
        <canvas id="chartDomains"></canvas>
      </div>
      <div class="glass-card chart-card">
        <h3>الإنجاز العام</h3>
        <canvas id="chartOverall"></canvas>
      </div>
    </section>
  `;

  const domainLabels = DOMAINS.map((d) => d.name);
  const domainData = DOMAINS.map((d) => Math.round(domainAvgProgress(d.id)));
  const domainColors = DOMAINS.map((d) => d.color);

  if (currentChart1) currentChart1.destroy();
  if (currentChart2) currentChart2.destroy();

  const ctx1 = document.getElementById("chartDomains").getContext("2d");
  currentChart1 = new Chart(ctx1, {
    type: "bar",
    data: {
      labels: domainLabels,
      datasets: [{ label: "نسبة الإنجاز %", data: domainData, backgroundColor: domainColors, borderRadius: 8 }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100 } },
    },
  });

  const ctx2 = document.getElementById("chartOverall").getContext("2d");
  currentChart2 = new Chart(ctx2, {
    type: "doughnut",
    data: {
      labels: ["مكتمل", "متبقٍّ"],
      datasets: [{ data: [Math.round(overall), 100 - Math.round(overall)], backgroundColor: ["#14877a", "#e5ece9"] }],
    },
    options: { responsive: true, plugins: { legend: { position: "bottom" } } },
  });
}

/* ---------------- صفحة الأدلة ---------------- */
function pageEvidence() {
  const isAdmin = Store.isLoggedIn();
  const evidence = Store.getEvidence();

  const rows = evidence
    .map((e) => {
      const ind = ALL_INDICATORS.find((i) => i.code === e.indicatorCode);
      return `
      <tr>
        <td>${e.indicatorCode}</td>
        <td>${ind ? ind.text : "-"}</td>
        <td>${e.fileName}</td>
        <td><span class="tool-chip">${e.type}</span></td>
        <td>${e.date}</td>
        ${isAdmin ? `<td><button class="btn btn-danger btn-sm delete-ev" data-id="${e.id}">حذف</button></td>` : ""}
      </tr>`;
    })
    .join("");

  const indicatorOptions = ALL_INDICATORS.map((i) => `<option value="${i.code}">${i.code} — ${i.text.slice(0, 40)}...</option>`).join("");

  app.innerHTML = `
    <section class="page-header">
      <h1>سجل الأدلة</h1>
      <p>عرض الأدلة المرفوعة (PDF، صور، Word) المرتبطة بكل مؤشر.</p>
    </section>
    ${
      isAdmin
        ? `<section class="section">
            <div class="glass-card">
              <h3>رفع دليل جديد</h3>
              <form id="evidence-form" class="form-grid">
                <label>المؤشر المرتبط <select name="indicatorCode" required>${indicatorOptions}</select></label>
                <label>اختر الملف <input type="file" name="file" accept=".pdf,.doc,.docx,image/*" required/></label>
                <div class="form-actions"><button class="btn btn-primary" type="submit">رفع الدليل</button></div>
              </form>
              <p class="muted small-note">* في هذا العرض التجريبي يتم حفظ اسم الملف ونوعه فقط داخل المتصفح. لتخزين الملفات الفعلية يلزم ربط الموقع بخادم/تخزين سحابي عند النشر.</p>
            </div>
          </section>`
        : ""
    }
    <section class="section">
      <div class="table-wrap glass-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>رمز المؤشر</th><th>وصف المؤشر</th><th>اسم الملف</th><th>النوع</th><th>التاريخ</th>
              ${isAdmin ? "<th></th>" : ""}
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6">لا توجد أدلة مرفوعة بعد.</td></tr>`}</tbody>
        </table>
      </div>
    </section>
  `;

  if (isAdmin) {
    document.getElementById("evidence-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const file = fd.get("file");
      if (!file || !file.name) return;
      const ext = file.name.split(".").pop().toLowerCase();
      let type = "ملف";
      if (["pdf"].includes(ext)) type = "pdf";
      else if (["doc", "docx"].includes(ext)) type = "word";
      else if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) type = "image";
      Store.addEvidence({
        id: "ev-" + Date.now(),
        indicatorCode: fd.get("indicatorCode"),
        fileName: file.name,
        type,
        date: new Date().toISOString().slice(0, 10),
      });
      pageEvidence();
    };
    app.querySelectorAll(".delete-ev").forEach((btn) => {
      btn.onclick = () => {
        Store.deleteEvidence(btn.dataset.id);
        pageEvidence();
      };
    });
  }
}

/* ---------------- تسجيل الدخول ---------------- */
function pageLogin() {
  if (Store.isLoggedIn()) {
    location.hash = "#/admin";
    return;
  }
  app.innerHTML = `
    <section class="section login-section">
      <div class="glass-card login-card">
        <h1>تسجيل دخول الإدارة</h1>
        <p class="muted">خاص بمديرة المدرسة أو مسؤولة التقويم الذاتي.</p>
        <form id="login-form" class="form-grid">
          <label>اسم المستخدم <input name="username" required/></label>
          <label>كلمة المرور <input type="password" name="password" required/></label>
          <div class="form-actions"><button class="btn btn-primary" type="submit">دخول</button></div>
        </form>
        <p id="login-error" class="error-text"></p>
        <p class="muted small-note">بيانات تجريبية: fawzia / eval1447</p>
      </div>
    </section>
  `;
  document.getElementById("login-form").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const ok = Store.login(fd.get("username"), fd.get("password"));
    if (ok) {
      location.hash = "#/admin";
      render();
    } else {
      document.getElementById("login-error").textContent = "بيانات الدخول غير صحيحة.";
    }
  };
}

/* ---------------- لوحة الإدارة ---------------- */
function pageAdmin() {
  if (!Store.isLoggedIn()) {
    location.hash = "#/login";
    return;
  }
  const plans = Store.getPlans();
  const evidence = Store.getEvidence();
  const overall = overallProgress();

  app.innerHTML = `
    <section class="page-header">
      <h1>لوحة تحكم التقويم الذاتي</h1>
      <p>مرحبًا ${SCHOOL_INFO.coordinator} — يمكنك إدارة المجالات والمؤشرات وخطط التحسين والأدلة من هنا.</p>
    </section>
    <section class="section stats-strip">
      <div class="stat-box"><span>${DOMAINS.length}</span><label>مجالات</label></div>
      <div class="stat-box"><span>${ALL_INDICATORS.length}</span><label>مؤشرات</label></div>
      <div class="stat-box"><span>${plans.length}</span><label>خطط تحسين</label></div>
      <div class="stat-box"><span>${evidence.length}</span><label>أدلة مرفوعة</label></div>
      <div class="stat-box"><span>${Math.round(overall)}%</span><label>الإنجاز العام</label></div>
    </section>
    <section class="section">
      <div class="grid admin-links-grid">
        <a href="#/standards" class="glass-card admin-link-card">📋 تعديل نسب إنجاز المؤشرات</a>
        <a href="#/plans" class="glass-card admin-link-card">🗂️ إدارة خطط التحسين</a>
        <a href="#/evidence" class="glass-card admin-link-card">📎 رفع وإدارة الأدلة</a>
        <a href="#/dashboard" class="glass-card admin-link-card">📊 عرض لوحة المؤشرات</a>
      </div>
    </section>
    <section class="section">
      <div class="glass-card">
        <h3>بيانات المدرسة</h3>
        <ul class="school-info-list">
          <li><strong>اسم المدرسة:</strong> ${SCHOOL_INFO.name}</li>
          <li><strong>مديرة المدرسة:</strong> ${SCHOOL_INFO.principal}</li>
          <li><strong>وكيلة المدرسة:</strong> ${SCHOOL_INFO.deputy}</li>
          <li><strong>مسؤولة التقويم الذاتي:</strong> ${SCHOOL_INFO.coordinator}</li>
        </ul>
      </div>
    </section>
  `;
}

/* ---------------- البحث ---------------- */
function pageSearch(query) {
  const q = (query || "").trim().toLowerCase();
  let results = [];
  if (q) {
    ALL_INDICATORS.forEach((i) => {
      if (i.text.toLowerCase().includes(q) || i.code.includes(q) || i.standardName.toLowerCase().includes(q) || i.domainName.toLowerCase().includes(q)) {
        results.push({ kind: "مؤشر", title: `${i.code} — ${i.text}`, link: `#/standards/${i.domainId}` });
      }
    });
    Store.getPlans().forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.goal.toLowerCase().includes(q)) {
        results.push({ kind: "خطة تحسين", title: p.name, link: "#/plans" });
      }
    });
  }

  app.innerHTML = `
    <section class="page-header">
      <h1>نتائج البحث</h1>
      <form id="search-form" class="search-form">
        <input type="search" name="q" placeholder="ابحث في المجالات والمؤشرات والمعايير وخطط التحسين..." value="${query || ""}" />
        <button class="btn btn-primary" type="submit">بحث</button>
      </form>
    </section>
    <section class="section">
      ${
        q
          ? `<p class="muted">${results.length} نتيجة عن «${query}»</p>
             <div class="search-results">${
               results.map((r) => `<a href="${r.link}" class="glass-card search-result"><span class="tool-chip">${r.kind}</span><p>${r.title}</p></a>`).join("") ||
               "<p>لا توجد نتائج مطابقة.</p>"
             }</div>`
          : `<p class="muted">اكتب كلمة للبحث في محتوى الموقع.</p>`
      }
    </section>
  `;

  document.getElementById("search-form").onsubmit = (e) => {
    e.preventDefault();
    const val = new FormData(e.target).get("q");
    location.hash = "#/search/" + encodeURIComponent(val);
  };
}

/* ---------------- التذييل ---------------- */
function renderFooter() {
  document.getElementById("footer-content").innerHTML = `
    <div class="footer-grid">
      <div>
        <h4>${SCHOOL_INFO.name}</h4>
        <p>${SCHOOL_INFO.region}</p>
      </div>
      <div>
        <h4>فريق التقويم الذاتي</h4>
        <p>مديرة المدرسة: ${SCHOOL_INFO.principal}</p>
        <p>وكيلة المدرسة: ${SCHOOL_INFO.deputy}</p>
        <p>مسؤولة التقويم الذاتي: ${SCHOOL_INFO.coordinator}</p>
      </div>
      <div>
        <h4>روابط سريعة</h4>
        <a href="#/standards">المعايير</a><br/>
        <a href="#/plans">خطط التحسين</a><br/>
        <a href="#/dashboard">لوحة المؤشرات</a>
      </div>
    </div>
    <p class="footer-copy">© ${SCHOOL_INFO.year} — منصة التقويم الذاتي المدرسي</p>
  `;
}

/* ---------------- الموجه (Router) ---------------- */
function render() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/").filter(Boolean);

  renderNav();

  if (parts.length === 0) pageHome();
  else if (parts[0] === "standards") pageStandards(parts[1]);
  else if (parts[0] === "plans") pagePlans();
  else if (parts[0] === "dashboard") pageDashboard();
  else if (parts[0] === "evidence") pageEvidence();
  else if (parts[0] === "login") pageLogin();
  else if (parts[0] === "admin") pageAdmin();
  else if (parts[0] === "search") pageSearch(decodeURIComponent(parts[1] || ""));
  else pageNotFound();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", () => {
  // تفعيل المظهر المحفوظ
  const theme = Store.getTheme();
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("theme-toggle").textContent = theme === "dark" ? "☀️" : "🌙";

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    Store.setTheme(next);
    document.getElementById("theme-toggle").textContent = next === "dark" ? "☀️" : "🌙";
  });

  document.getElementById("global-search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = new FormData(e.target).get("q");
    location.hash = "#/search/" + encodeURIComponent(val || "");
  });

  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.getElementById("site-header").classList.toggle("menu-open");
  });

  renderFooter();
  render();
});
