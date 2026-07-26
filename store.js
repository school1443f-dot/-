/* ============================================================
   طبقة التخزين المحلي (localStorage)
   تُستخدم لحفظ: نسب الإنجاز، خطط التحسين، سجل الأدلة، وجلسة الدخول.
   ملاحظة: هذا تخزين على متصفح الجهاز فقط (Demo)، ولا يستبدل قاعدة بيانات
   حقيقية عند رفع الموقع لبيئة إنتاج فعلية.
   ============================================================ */

const DB_KEYS = {
  PROGRESS: "sem_progress_v1",
  PLANS: "sem_plans_v1",
  EVIDENCE: "sem_evidence_v1",
  AUTH: "sem_auth_v1",
  THEME: "sem_theme_v1",
};

const Store = {
  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("تعذر الحفظ محليًا", e);
    }
  },

  /* ---------- نسب إنجاز المؤشرات ---------- */
  getProgress() {
    let p = this._read(DB_KEYS.PROGRESS, null);
    if (!p) {
      p = {};
      ALL_INDICATORS.forEach((ind, idx) => {
        // بيانات تجريبية أولية عشوائية لأغراض العرض
        const seedVal = (idx * 37) % 100;
        p[ind.code] = Math.max(10, seedVal);
      });
      this._write(DB_KEYS.PROGRESS, p);
    }
    return p;
  },
  setIndicatorProgress(code, value) {
    const p = this.getProgress();
    p[code] = Math.min(100, Math.max(0, Number(value)));
    this._write(DB_KEYS.PROGRESS, p);
    return p;
  },

  /* ---------- خطط التحسين ---------- */
  getPlans() {
    let plans = this._read(DB_KEYS.PLANS, null);
    if (!plans) {
      plans = [
        {
          id: "plan-1",
          name: "خطة تحسين نتائج القراءة",
          domainId: "outcomes",
          standardName: "التحصيل التعليمي",
          indicatorCode: "1-1-1-3",
          goal: "رفع نسبة تحقق المتعلمين لنتائج مرتفعة في القراءة وفق اختبارات نافس بنسبة 15%.",
          actions: "برامج علاجية أسبوعية، مسابقات قرائية، تفعيل الحصة الحرة للقراءة.",
          owner: "فوزية عسيري",
          startDate: "2026-08-01",
          endDate: "2027-04-30",
          progress: 40,
          status: "قيد التنفيذ",
        },
        {
          id: "plan-2",
          name: "خطة تعزيز الانضباط المدرسي",
          domainId: "admin",
          standardName: "قيادة العملية التعليمية",
          indicatorCode: "3-1-2-1",
          goal: "خفض نسبة المخالفات السلوكية بنسبة 20% خلال الفصل الدراسي.",
          actions: "تفعيل نظام الحوافز، جلسات إرشادية، تواصل أسبوعي مع الأسرة.",
          owner: "بنان عسيري",
          startDate: "2026-08-15",
          endDate: "2027-01-30",
          progress: 65,
          status: "قيد التنفيذ",
        },
        {
          id: "plan-3",
          name: "خطة صيانة وتجهيز المعامل",
          domainId: "environment",
          standardName: "المبنى المدرسي",
          indicatorCode: "3-1-1-4",
          goal: "تجهيز معملي العلوم والحاسب بالكامل قبل نهاية الفصل الأول.",
          actions: "حصر الاحتياجات، التنسيق مع إدارة التعليم، متابعة التوريد والتركيب.",
          owner: "نورة العتيبي",
          startDate: "2026-08-01",
          endDate: "2026-11-01",
          progress: 90,
          status: "شارف على الانتهاء",
        },
      ];
      this._write(DB_KEYS.PLANS, plans);
    }
    return plans;
  },
  savePlan(plan) {
    const plans = this.getPlans();
    const idx = plans.findIndex((p) => p.id === plan.id);
    if (idx >= 0) plans[idx] = plan;
    else plans.push(plan);
    this._write(DB_KEYS.PLANS, plans);
    return plans;
  },
  deletePlan(id) {
    const plans = this.getPlans().filter((p) => p.id !== id);
    this._write(DB_KEYS.PLANS, plans);
    return plans;
  },

  /* ---------- سجل الأدلة (بيانات وصفية فقط) ---------- */
  getEvidence() {
    let ev = this._read(DB_KEYS.EVIDENCE, null);
    if (!ev) {
      ev = [
        { id: "ev-1", indicatorCode: "1-1-1-1", fileName: "الخطة_التشغيلية_1447.pdf", type: "pdf", date: "2026-08-05" },
        { id: "ev-2", indicatorCode: "6-1-4-1", fileName: "تقرير_التقويم_الذاتي.docx", type: "word", date: "2026-09-10" },
        { id: "ev-3", indicatorCode: "1-1-1-4", fileName: "صورة_المبنى.jpg", type: "image", date: "2026-08-20" },
      ];
      this._write(DB_KEYS.EVIDENCE, ev);
    }
    return ev;
  },
  addEvidence(item) {
    const ev = this.getEvidence();
    ev.unshift(item);
    this._write(DB_KEYS.EVIDENCE, ev);
    return ev;
  },
  deleteEvidence(id) {
    const ev = this.getEvidence().filter((e) => e.id !== id);
    this._write(DB_KEYS.EVIDENCE, ev);
    return ev;
  },

  /* ---------- تسجيل الدخول ---------- */
  ADMIN_CREDENTIALS: { username: "fawzia", password: "eval1447" },
  isLoggedIn() {
    return this._read(DB_KEYS.AUTH, false) === true;
  },
  login(username, password) {
    if (
      username === this.ADMIN_CREDENTIALS.username &&
      password === this.ADMIN_CREDENTIALS.password
    ) {
      this._write(DB_KEYS.AUTH, true);
      return true;
    }
    return false;
  },
  logout() {
    this._write(DB_KEYS.AUTH, false);
  },

  /* ---------- المظهر (فاتح/داكن) ---------- */
  getTheme() {
    return this._read(DB_KEYS.THEME, "light");
  },
  setTheme(t) {
    this._write(DB_KEYS.THEME, t);
  },
};
