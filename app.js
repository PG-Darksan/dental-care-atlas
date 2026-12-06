/* ==========================================================================
   歯のケア図鑑 (DENTAL CARE ATLAS) — Interactive UI Controller
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.DENTAL_DATA;
  if (!DATA) return;

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  const THEME_KEY = "dental_care_atlas_theme_v1";

  const SUN_ICON =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  const MOON_ICON =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function initTheme() {
    const btn = document.getElementById("theme-toggle-btn");
    const root = document.documentElement;
    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_KEY);
    } catch (_) {}

    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");

    function apply(theme) {
      root.setAttribute("data-theme", theme);
      if (btn) {
        btn.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
        btn.setAttribute(
          "aria-label",
          theme === "dark" ? "ライトモードに切り替え" : "ダークモードに切り替え"
        );
      }
    }

    apply(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        apply(next);
        try {
          window.localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer & Scroll Spy
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (menuBtn && drawer) {
      const closeDrawer = () => {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      };

      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });

      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeDrawer);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          closeDrawer();
          menuBtn.focus();
        }
      });
    }

    const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
    const sectionIds = navLinks
      .map((a) => a.getAttribute("href"))
      .filter((h) => h && h.startsWith("#"))
      .map((h) => h.slice(1));

    if ("IntersectionObserver" in window && sectionIds.length) {
      const linkMap = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navLinks.forEach((l) => l.classList.remove("is-active"));
              const active = linkMap.get(entry.target.id);
              if (active) active.classList.add("is-active");
            }
          });
        },
        { rootMargin: "-28% 0px -58% 0px", threshold: 0.01 }
      );
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Section 1: Interactive C0-C4 Tooth Cross-Section Explorer
     ------------------------------------------------------------------------ */
  function renderToothCrossSectionSvg(stage) {
    const state = stage.svgState;
    const isCollapsed = state === "c4";

    const lesionMarkup = {
      co: `
        <!-- CO: Chalky demineralization band on enamel surface only -->
        <path d="M138 78 Q160 95 182 78 Q160 88 138 78 Z" fill="#ffffff" stroke="#2f7d64" stroke-width="2" stroke-dasharray="3 2" opacity="0.95"/>
        <ellipse cx="160" cy="84" rx="18" ry="6" fill="#d9efe6" opacity="0.85"/>
        <line x1="178" y1="74" x2="246" y2="48" stroke="#2f7d64" stroke-width="1.6"/>
        <circle cx="176" cy="75" r="3.5" fill="#2f7d64"/>
        <rect x="244" y="34" width="88" height="24" rx="6" fill="#2f7d64"/>
        <text x="288" y="50" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">表面の脱灰のみ</text>
      `,
      c1: `
        <!-- C1: Shallow brown pit within enamel -->
        <path d="M144 76 Q160 105 176 76 Q160 86 144 76 Z" fill="#7c5617" stroke="#53370a" stroke-width="1.5"/>
        <line x1="172" y1="84" x2="244" y2="54" stroke="#9a7416" stroke-width="1.6"/>
        <circle cx="169" cy="85" r="3.5" fill="#9a7416"/>
        <rect x="242" y="40" width="92" height="24" rx="6" fill="#9a7416"/>
        <text x="288" y="56" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">エナメル質に穴</text>
      `,
      c2: `
        <!-- C2: Penetrates enamel and widens flask-like inside dentin -->
        <path d="M146 76 Q160 85 174 76 L172 98 C195 106 196 136 160 144 C124 136 125 106 148 98 Z" fill="#8b4614" stroke="#572909" stroke-width="1.6"/>
        <path d="M151 82 Q160 88 169 82 L167 101 C182 108 182 128 160 134 C138 128 138 108 153 101 Z" fill="#5e2c0b" opacity="0.72"/>
        <line x1="186" y1="118" x2="244" y2="86" stroke="#c06014" stroke-width="1.6"/>
        <circle cx="182" cy="119" r="3.5" fill="#c06014"/>
        <rect x="242" y="72" width="92" height="24" rx="6" fill="#c06014"/>
        <text x="288" y="88" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">象牙質で拡大</text>
      `,
      c3: `
        <!-- C3: Deep cavity reaching pulp chamber + inflammation -->
        <path d="M138 74 Q160 88 182 74 L179 102 C205 112 204 156 160 174 C116 156 115 112 141 102 Z" fill="#5c1f1a" stroke="#360e0b" stroke-width="1.8"/>
        <circle cx="160" cy="174" r="18" fill="#d93b2e" opacity="0.34"/>
        <path d="M148 168 L140 160 M172 168 L180 160 M160 156 L160 146" stroke="#bd382c" stroke-width="2" stroke-linecap="round"/>
        <line x1="184" y1="162" x2="244" y2="128" stroke="#bd382c" stroke-width="1.6"/>
        <circle cx="179" cy="164" r="3.5" fill="#bd382c"/>
        <rect x="242" y="114" width="92" height="24" rx="6" fill="#bd382c"/>
        <text x="288" y="130" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">神経(歯髄)に到達</text>
      `,
      c4: `
        <!-- C4: Crown collapsed + dark necrotic canals + root tip abscess -->
        <path d="M98 166 L122 144 L145 162 L168 148 L194 164 L222 166 L216 184 L104 184 Z" fill="#462023" stroke="#2c1013" stroke-width="1.8"/>
        <!-- Apical abscess sac under left root -->
        <ellipse cx="128" cy="276" rx="22" ry="15" fill="#c94c5b" opacity="0.28"/>
        <ellipse cx="128" cy="276" rx="14" ry="9.5" fill="#d98c45" stroke="#8f2431" stroke-width="1.6"/>
        <line x1="144" y1="274" x2="240" y2="256" stroke="#7f1d28" stroke-width="1.6"/>
        <circle cx="141" cy="275" r="3.5" fill="#7f1d28"/>
        <rect x="236" y="242" width="98" height="24" rx="6" fill="#7f1d28"/>
        <text x="285" y="258" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">歯根の先に膿</text>
      `
    };

    const pulpFill = state === "c4" ? "#5a3c3f" : state === "c3" ? "#d63026" : "var(--svg-pulp)";

    const crownMarkup = isCollapsed
      ? `
        <!-- Collapsed residual crown outline (ghost reference) -->
        <path d="M95 158 C88 112 104 68 136 68 C150 68 154 78 160 78 C166 78 170 68 184 68 C216 68 232 112 225 158" fill="none" stroke="var(--svg-enamel-stroke)" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.65"/>
        <!-- Remaining dentin base -->
        <path d="M104 166 L216 166 L208 228 C204 252 195 270 186 270 C177 270 173 242 164 218 C162 212 158 212 156 218 C147 242 143 270 134 270 C125 270 116 252 112 228 Z" fill="var(--svg-dentin)" stroke="var(--svg-enamel-stroke)" stroke-width="1.8"/>
      `
      : `
        <!-- Intact Enamel Outer Layer -->
        <path d="M95 164 C86 112 102 66 135 66 C149 66 154 78 160 78 C166 78 171 66 185 66 C218 66 234 112 225 164 L216 182 L104 182 Z" fill="var(--svg-enamel)" stroke="var(--svg-enamel-stroke)" stroke-width="2"/>
        <!-- Dentin Layer + Roots -->
        <path d="M108 164 C104 122 116 88 138 88 C150 88 154 96 160 96 C166 96 170 88 182 88 C204 88 216 122 212 164 L208 228 C204 252 195 270 186 270 C177 270 173 242 164 218 C162 212 158 212 156 218 C147 242 143 270 134 270 C125 270 116 252 112 228 Z" fill="var(--svg-dentin)" stroke="var(--svg-enamel-stroke)" stroke-width="1.5"/>
      `;

    return `
      <svg class="tooth-svg" viewBox="0 0 344 306" role="img" aria-label="${stage.code} ${stage.name} の歯の断面図">
        <!-- Alveolar Bone Background -->
        <path d="M40 194 Q160 184 280 194 L280 296 Q160 302 40 296 Z" fill="var(--svg-bone)" opacity="0.65"/>

        <!-- Gum (Gingiva) -->
        <path d="M40 172 Q82 160 105 168 L215 168 Q238 160 280 172 L280 202 Q160 192 40 202 Z" fill="var(--svg-gum)" opacity="0.88"/>

        ${crownMarkup}

        <!-- Pulp Chamber & Root Canals (Nerve) -->
        <path d="M138 154 C138 138 148 130 160 130 C172 130 182 138 182 154 C182 170 177 184 180 206 C183 226 187 248 186 260 C182 260 178 242 174 218 C170 198 166 190 160 190 C154 190 150 198 146 218 C142 242 138 260 134 260 C133 248 137 226 140 206 C143 184 138 170 138 154 Z" fill="${pulpFill}"/>

        <!-- Stage-Specific Cavity Lesion -->
        ${lesionMarkup[state] || ""}

        <!-- Subtle Anatomical Labels on Left -->
        <g font-family="Noto Sans JP, sans-serif" font-size="10.5" fill="var(--ink-secondary)">
          <line x1="74" y1="90" x2="104" y2="96" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="8" y="93">エナメル質</text>

          <line x1="68" y1="132" x2="116" y2="132" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="16" y="135">象牙質</text>

          <line x1="74" y1="162" x2="142" y2="162" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="4" y="165">歯髄(神経)</text>

          <line x1="68" y1="186" x2="90" y2="186" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="16" y="189">歯ぐき</text>
        </g>
      </svg>
    `;
  }

  function initCariesExplorer() {
    const tabsEl = document.getElementById("stage-tabs");
    const diagramEl = document.getElementById("tooth-diagram-mount");
    const detailEl = document.getElementById("stage-detail-mount");
    const tableBody = document.getElementById("caries-table-body");
    if (!tabsEl || !diagramEl || !detailEl || !tableBody) return;

    let activeIndex = 0;

    function renderAll() {
      const stages = DATA.cariesStages;
      const current = stages[activeIndex];

      // Render Tabs
      tabsEl.innerHTML = stages
        .map((st, idx) => {
          const active = idx === activeIndex;
          return `
            <button type="button"
                    class="stage-tab ${active ? "is-active" : ""}"
                    role="tab"
                    id="stage-tab-${st.id}"
                    aria-selected="${active}"
                    aria-controls="stage-detail-mount"
                    style="--stage-color:${st.colorVar};--stage-bg:${st.bgVar};"
                    data-stage-idx="${idx}">
              <span class="stage-tab-code">${st.shortCode}</span>
              <span class="stage-tab-label">${st.name}</span>
              <span class="stage-tab-layer">${st.layer}</span>
            </button>
          `;
        })
        .join("");

      tabsEl.querySelectorAll(".stage-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeIndex = Number(btn.dataset.stageIdx);
          renderAll();
        });
      });

      // Render SVG Diagram
      diagramEl.innerHTML = renderToothCrossSectionSvg(current);

      // Render Stage Detail Panel
      detailEl.innerHTML = `
        <div class="stage-detail-head">
          <span class="stage-badge" style="background:${current.bgVar};color:${current.colorVar};">${current.code} · ${current.reading}</span>
          <span class="stage-recover-badge">${current.recoverability}</span>
        </div>
        <h3 class="stage-detail-title">${current.name}</h3>
        <p class="stage-detail-summary">${current.summary}</p>
        <div class="stage-meta-list">
          <div class="stage-meta-box">
            <span class="stage-meta-label">進行している場所</span>
            <span class="stage-meta-val">${current.layer}（${current.depthText}）</span>
          </div>
          <div class="stage-meta-box">
            <span class="stage-meta-label">主な自覚症状・見た目</span>
            <span class="stage-meta-val">${current.symptoms}</span>
          </div>
          <div class="stage-meta-box">
            <span class="stage-meta-label">歯科医院での治療法</span>
            <span class="stage-meta-val">${current.treatment}</span>
          </div>
          <div class="stage-meta-box">
            <span class="stage-meta-label">通院回数の目安</span>
            <span class="stage-meta-val">${current.visits}</span>
          </div>
        </div>
        <div class="stage-advice-box">
          <strong>ポイント：</strong>${current.advice}
        </div>
      `;

      // Render Full Comparison Table
      tableBody.innerHTML = stages
        .map((st, idx) => {
          const active = idx === activeIndex;
          return `
            <tr class="${active ? "is-highlighted" : ""}" data-row-idx="${idx}" style="cursor:pointer;">
              <td><span class="table-stage-pill" style="background:${st.bgVar};color:${st.colorVar};">${st.code}</span></td>
              <td><strong>${st.name}</strong><br><span style="font-size:0.78rem;color:var(--ink-muted);">${st.layer}</span></td>
              <td>${st.symptoms}</td>
              <td>${st.treatment}</td>
              <td>${st.recoverability}</td>
            </tr>
          `;
        })
        .join("");

      tableBody.querySelectorAll("tr").forEach((tr) => {
        tr.addEventListener("click", () => {
          activeIndex = Number(tr.dataset.rowIdx);
          renderAll();
        });
      });
    }

    renderAll();
  }

  /* ------------------------------------------------------------------------
     Section 2: Interactive Dental Arch Brushing Zone Map
     ------------------------------------------------------------------------ */
  function initBrushingMap() {
    const svgMount = document.getElementById("arch-svg-mount");
    const zoneListEl = document.getElementById("zone-list");
    const detailMount = document.getElementById("zone-detail-mount");
    if (!svgMount || !zoneListEl || !detailMount) return;

    const hotspots = [
      { id: "interdental", cx: 112, cy: 86, label: "1" },
      { id: "occlusal", cx: 288, cy: 132, label: "2" },
      { id: "gumline", cx: 262, cy: 76, label: "3" },
      { id: "back-molar", cx: 68, cy: 168, label: "4" },
      { id: "lower-incisor-back", cx: 180, cy: 274, label: "5" },
      { id: "crowded-edge", cx: 256, cy: 254, label: "6" }
    ];

    let activeZoneId = DATA.brushingZones[0].id;

    // Generate clean stylized upper & lower arch teeth positions
    function buildArchTeethSvg() {
      const upperAngles = [-78, -64, -50, -37, -25, -14, -5, 5, 14, 25, 37, 50, 64, 78];
      const lowerAngles = [-78, -64, -50, -37, -25, -14, -5, 5, 14, 25, 37, 50, 64, 78];

      const renderSet = (angles, cyOrigin, rx, ry, isUpper) =>
        angles
          .map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 180 + Math.sin(rad) * rx;
            const y = isUpper
              ? cyOrigin - Math.cos(rad) * ry
              : cyOrigin + Math.cos(rad) * ry;
            const isMolar = idx <= 2 || idx >= 11;
            const isPremolar = idx === 3 || idx === 4 || idx === 9 || idx === 10;
            const w = isMolar ? 23 : isPremolar ? 17 : 14;
            const h = isMolar ? 19 : isPremolar ? 15 : 13;
            const rot = isUpper ? deg * 0.85 : -deg * 0.85;
            const groove = isMolar
              ? `<path d="M${-w * 0.28} 0 H${w * 0.28} M0 ${-h * 0.24} V${h * 0.24}" stroke="var(--svg-tooth-stroke)" stroke-width="1" opacity="0.6"/>`
              : "";
            return `
              <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)})">
                <rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${isMolar ? 6 : 5}" fill="var(--svg-tooth)" stroke="var(--svg-tooth-stroke)" stroke-width="1.4"/>
                ${groove}
              </g>
            `;
          })
          .join("");

      return `
        <!-- Upper Gum Arch -->
        <path d="M58 172 C58 58 112 34 180 34 C248 34 302 58 302 172 C286 176 276 172 272 152 C268 90 232 68 180 68 C128 68 92 90 88 152 C84 172 74 176 58 172 Z" fill="var(--svg-gum)" opacity="0.45"/>
        <!-- Lower Gum Arch -->
        <path d="M64 198 C64 304 114 328 180 328 C246 328 296 304 296 198 C280 194 270 198 266 218 C262 274 230 296 180 296 C130 296 98 274 94 218 C90 198 80 194 64 198 Z" fill="var(--svg-gum)" opacity="0.45"/>

        <text x="180" y="114" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink-muted)">上の歯列（上顎）</text>
        <line x1="60" y1="185" x2="300" y2="185" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="180" y="248" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink-muted)">下の歯列（下顎）</text>

        ${renderSet(upperAngles, 174, 114, 118, true)}
        ${renderSet(lowerAngles, 196, 108, 110, false)}
      `;
    }

    function render() {
      const activeZone =
        DATA.brushingZones.find((z) => z.id === activeZoneId) || DATA.brushingZones[0];

      // Render SVG
      const hsMarkup = hotspots
        .map((hs) => {
          const isActive = hs.id === activeZoneId;
          const zone = DATA.brushingZones.find((z) => z.id === hs.id);
          return `
            <g class="arch-hotspot ${isActive ? "is-active" : ""}"
               role="button"
               tabindex="0"
               data-zone-id="${hs.id}"
               aria-label="${zone ? zone.title : hs.id}">
              <circle class="hs-ring" cx="${hs.cx}" cy="${hs.cy}" r="${isActive ? 20 : 15}" fill="${isActive ? "var(--accent)" : "transparent"}" opacity="${isActive ? 0.2 : 0}" stroke="var(--accent)" stroke-width="${isActive ? 2 : 0}"/>
              <circle class="hs-core" cx="${hs.cx}" cy="${hs.cy}" r="12" fill="${isActive ? "var(--accent)" : "#c06014"}" stroke="#ffffff" stroke-width="2"/>
              <text x="${hs.cx}" y="${hs.cy + 4}" text-anchor="middle" font-family="DM Mono, monospace" font-size="11.5" font-weight="700" fill="#ffffff">${hs.label}</text>
            </g>
          `;
        })
        .join("");

      svgMount.innerHTML = `
        <svg class="arch-svg" viewBox="0 0 360 356" role="img" aria-label="虫歯になりやすい6大磨き残しマップ">
          ${buildArchTeethSvg()}
          ${hsMarkup}
        </svg>
      `;

      svgMount.querySelectorAll(".arch-hotspot").forEach((el) => {
        const select = () => {
          activeZoneId = el.dataset.zoneId;
          render();
        };
        el.addEventListener("click", select);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select();
          }
        });
      });

      // Render Zone Buttons
      zoneListEl.innerHTML = DATA.brushingZones
        .map((z) => {
          const active = z.id === activeZoneId;
          return `
            <button type="button"
                    class="zone-chip ${active ? "is-active" : ""}"
                    aria-pressed="${active}"
                    data-zone-btn="${z.id}">
              <span class="zone-num">${z.num}</span>
              <span>${z.title.replace(/（.*?）/g, "")}</span>
            </button>
          `;
        })
        .join("");

      zoneListEl.querySelectorAll("[data-zone-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeZoneId = btn.dataset.zoneBtn;
          render();
        });
      });

      // Render Detail Card
      detailMount.innerHTML = `
        <div class="zone-risk-row">
          <span class="risk-tag">${activeZone.risk}</span>
          <span class="zone-area-tag">SPOT 0${activeZone.num} · ${activeZone.areaCode}</span>
        </div>
        <h3 class="zone-detail-title">${activeZone.title}</h3>
        <p class="zone-detail-why">${activeZone.why}</p>
        <div class="zone-steps">
          <div class="zone-step-item">
            <span class="zone-step-label">正しい毛先の当て方・動かし方</span>
            <p class="zone-step-text">${activeZone.angle}</p>
          </div>
          <div class="zone-step-item">
            <span class="zone-step-label">相性の良いアイテム</span>
            <p class="zone-step-text">${activeZone.tool}</p>
          </div>
        </div>
        <div class="zone-ng-box">
          <strong>よくあるNG：</strong>${activeZone.ng}
        </div>
      `;
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Section 2b: Interactive Brushing Guide Timer (2 min / 3 min)
     ------------------------------------------------------------------------ */
  function initBrushingTimer() {
    const clockEl = document.getElementById("timer-clock");
    const phaseEl = document.getElementById("timer-phase-num");
    const zoneEl = document.getElementById("timer-current-zone");
    const tipEl = document.getElementById("timer-current-tip");
    const dotsEl = document.getElementById("timer-step-dots");
    const ringEl = document.getElementById("timer-ring-progress");
    const startBtn = document.getElementById("timer-start-btn");
    const resetBtn = document.getElementById("timer-reset-btn");
    const nextBtn = document.getElementById("timer-next-btn");
    const soundBtn = document.getElementById("timer-sound-btn");
    const modeBtns = document.querySelectorAll("[data-timer-mode]");

    if (!clockEl || !startBtn || !ringEl) return;

    const CIRCUMFERENCE = 2 * Math.PI * 74;
    ringEl.style.strokeDasharray = String(CIRCUMFERENCE);

    const steps = DATA.timerSteps;
    let totalSeconds = 180; // Default 3 min (30s x 6)
    let remaining = totalSeconds;
    let running = false;
    let soundOn = true;
    let intervalId = null;
    let lastStepIndex = 0;

    function playChime(isComplete) {
      if (!soundOn) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        const ctx = new AudioCtx();
        const freqs = isComplete ? [523.25, 659.25, 783.99] : [587.33];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = f;
          const t = ctx.currentTime + idx * 0.14;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      } catch (_) {}
    }

    function formatClock(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    }

    function getStepIndex() {
      const elapsed = totalSeconds - remaining;
      const perStep = totalSeconds / steps.length;
      return Math.min(steps.length - 1, Math.floor(elapsed / perStep));
    }

    function updateUI() {
      const idx = getStepIndex();
      const finished = remaining === 0;
      clockEl.textContent = formatClock(remaining);
      phaseEl.textContent = finished ? "完了!" : `エリア ${idx + 1} / ${steps.length}`;

      const progress = (totalSeconds - remaining) / totalSeconds;
      ringEl.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));

      if (finished) {
        zoneEl.textContent = "ブラッシング完了！お疲れさまでした";
        tipEl.textContent =
          "仕上げは大さじ1杯（10〜15mL）の少量の水で1回だけ軽くゆすぎ、フッ素を口の中に残しましょう。";
      } else {
        zoneEl.textContent = steps[idx].zone;
        tipEl.textContent = steps[idx].tip;
      }

      if (dotsEl) {
        dotsEl.innerHTML = steps
          .map((_, i) => {
            const cls = finished || i < idx ? "is-done" : i === idx ? "is-current" : "";
            return `<span class="timer-step-bar ${cls}"></span>`;
          })
          .join("");
      }

      startBtn.textContent = running ? "一時停止" : remaining === totalSeconds ? "タイマー開始" : remaining === 0 ? "もう一度スタート" : "再開";
    }

    function stopInterval() {
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
      running = false;
    }

    startBtn.addEventListener("click", () => {
      if (running) {
        stopInterval();
        updateUI();
        return;
      }
      if (remaining === 0) {
        remaining = totalSeconds;
        lastStepIndex = 0;
      }
      running = true;
      updateUI();
      intervalId = window.setInterval(() => {
        remaining = Math.max(0, remaining - 1);
        const curIdx = getStepIndex();
        if (remaining === 0) {
          stopInterval();
          playChime(true);
        } else if (curIdx !== lastStepIndex) {
          lastStepIndex = curIdx;
          playChime(false);
        }
        updateUI();
      }, 1000);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        stopInterval();
        remaining = totalSeconds;
        lastStepIndex = 0;
        updateUI();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const perStep = totalSeconds / steps.length;
        const curIdx = getStepIndex();
        const nextIdx = (curIdx + 1) % steps.length;
        remaining = Math.max(1, Math.round(totalSeconds - nextIdx * perStep));
        lastStepIndex = nextIdx;
        updateUI();
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        soundOn = !soundOn;
        soundBtn.textContent = soundOn ? "通知音: ON" : "通知音: OFF";
        soundBtn.setAttribute("aria-pressed", String(soundOn));
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sec = Number(btn.dataset.timerMode);
        if (!sec) return;
        stopInterval();
        totalSeconds = sec;
        remaining = sec;
        lastStepIndex = 0;
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        updateUI();
      });
    });

    updateUI();
  }

  /* ------------------------------------------------------------------------
     Section 3: Render Toothbrush Specs, Compare Table & Subtools
     ------------------------------------------------------------------------ */
  function initToothbrushSection() {
    const specGrid = document.getElementById("spec-grid");
    const compareBody = document.getElementById("brush-compare-body");
    const subtoolsGrid = document.getElementById("subtools-grid");
    const fluorideBody = document.getElementById("fluoride-table-body");

    if (specGrid) {
      specGrid.innerHTML = DATA.toothbrushSpecs
        .map(
          (s) => `
          <article class="spec-card">
            <span class="spec-index">POINT ${s.num}</span>
            <h3 class="spec-title">${s.title}</h3>
            <div class="spec-pick">${s.pick}</div>
            <p class="spec-body">${s.body}</p>
          </article>
        `
        )
        .join("");
    }

    if (compareBody) {
      compareBody.innerHTML = DATA.brushTypesCompare
        .map(
          (row) => `
          <tr>
            <td><strong>${row.type}</strong></td>
            <td>${row.mechanism}</td>
            <td>${row.strength}</td>
            <td>${row.caution}</td>
            <td>${row.bestFor}</td>
          </tr>
        `
        )
        .join("");
    }

    if (subtoolsGrid) {
      subtoolsGrid.innerHTML = DATA.subTools
        .map(
          (t) => `
          <article class="subtool-card">
            <div class="subtool-head">
              <h3 class="subtool-title">${t.title}</h3>
              <span class="subtool-badge">${t.badge}</span>
            </div>
            <p class="subtool-desc">${t.desc}</p>
            <p class="subtool-tip"><strong>選び方・コツ：</strong>${t.tip}</p>
          </article>
        `
        )
        .join("");
    }

    if (fluorideBody) {
      fluorideBody.innerHTML = DATA.fluorideGuide
        .map(
          (r) => `
          <tr>
            <td><strong>${r.age}</strong></td>
            <td class="tabular" style="font-weight:600;color:var(--accent);">${r.ppm}</td>
            <td>${r.amount}</td>
            <td>${r.note}</td>
          </tr>
        `
        )
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     Section 4: Interactive 3-Question Oral Care Kit Finder
     ------------------------------------------------------------------------ */
  function initKitFinder() {
    const resultEl = document.getElementById("finder-result");
    const optBtns = document.querySelectorAll("[data-finder-q]");
    if (!resultEl || !optBtns.length) return;

    const state = {
      goal: "cavity",
      style: "hard",
      interdental: "none"
    };

    function computeRecommendation() {
      let brushSpec = "コンパクトヘッド × 毛の硬さ「ふつう」× フラット（平切り）毛";
      let electricNote = "手磨きで丁寧な3分磨き、または押し付け防止センサー付き音波ブラシが好相性";
      let subTool = "Y字型デンタルフロス（奥歯に入れやすく初心者でも続けやすい）";
      let toothpaste = "高濃度フッ素 1,450ppm配合・低発泡ペースト（またはジェル）";
      let title = "虫歯徹底ガード・基本バランスセット";
      let tip = "まずは毎晩の歯磨き「前」にフロスを1分だけ通す習慣から始めましょう。";

      // Q1: Primary goal
      if (state.goal === "gum") {
        title = "虫歯＋歯周ポケット同時ケアセット";
        brushSpec = "超コンパクトヘッド × 「やわらかめ」× 極細毛（またはハイブリッド毛）";
        toothpaste = "フッ素 1,450ppm ＋ 殺菌成分（IPMP／CPC）・抗炎症成分配合タイプ";
      } else if (state.goal === "sensitive") {
        title = "しみ対策・やさしい低刺激ケアセット";
        brushSpec = "コンパクトヘッド × 「やわらかめ」× ストレートハンドル";
        toothpaste = "フッ素 1,450ppm ＋ 硝酸カリウム／乳酸アルミニウム配合（低研磨・研磨剤無配合）";
      } else if (state.goal === "crowded") {
        title = "歯並び段差・奥歯死角クリアセット";
        brushSpec = "超コンパクト・スリムヘッド × 「ふつう」× 細めネック";
        toothpaste = "フッ素 1,450ppm配合・低発泡ジェル（段差や隙間にフッ素が流れ込みやすい）";
      }

      // Q2: Brushing style
      if (state.style === "hard") {
        if (state.goal === "cavity") {
          brushSpec = "コンパクトヘッド × 「やわらかめ」× ストレート柄（ペングリップ推奨）";
        }
        electricNote = "押し付け防止センサー付きの「音波振動式電動歯ブラシ」なら力み過ぎを自動で防げます。";
        tip = "鉛筆持ち（ペングリップ）に変えて「毛先が曲がらない軽さ（150g）」を意識するだけで歯ぐきとエナメル質を守れます。";
      } else if (state.style === "quick") {
        electricNote = "時短重視なら「丸型回転式」または「音波振動式」の2分タイマー付き電動歯ブラシが効率抜群です。";
        tip = "忙しい朝は電動で手早く2分、就寝前だけはフロス＋丁寧磨き＋少量うがいに集中するメリハリ運用がおすすめです。";
      } else {
        electricNote = "手磨きでも十分ハイレベルなケアが可能。鏡を見ながら一筆書きの順番で3分間磨きましょう。";
        tip = "仕上げに「大さじ1杯の水で1回だけゆすぐ」少量洗口を取り入れると、フッ素の虫歯予防効果が一段上がります。";
      }

      // Q3: Interdental habit
      if (state.interdental === "none") {
        subTool =
          state.goal === "crowded"
            ? "Y字型フロス ＋ ワンタフトブラシ（重なった歯・親知らずの仕上げ用）"
            : "Y字型ホルダー付きデンタルフロス（まずは就寝前1回からスタート）";
      } else if (state.interdental === "sometimes") {
        subTool =
          state.goal === "gum"
            ? "フロス ＋ 抵抗なく通る細めサイズ（4S〜SS）の歯間ブラシ"
            : "ワックス付きロール（糸巻き）フロス ＋ ワンタフトブラシ";
      } else {
        subTool =
          "フロス／歯間ブラシの毎日継続 ＋ ワンタフトブラシ（一番奥の後ろ側と被せ物の境目専用）";
      }

      return { title, brushSpec, electricNote, subTool, toothpaste, tip };
    }

    function renderResult() {
      const rec = computeRecommendation();
      resultEl.innerHTML = `
        <div>
          <span class="finder-res-kicker">RECOMMENDED ORAL CARE KIT</span>
          <h3 class="finder-res-title">${rec.title}</h3>
          <ul class="finder-res-list">
            <li><strong>おすすめ歯ブラシ仕様</strong>${rec.brushSpec}</li>
            <li><strong>手磨き・電動の相性</strong>${rec.electricNote}</li>
            <li><strong>プラスしたい補助アイテム</strong>${rec.subTool}</li>
            <li><strong>歯磨き粉のチェックポイント</strong>${rec.toothpaste}</li>
          </ul>
        </div>
        <p class="finder-res-tip"><strong>今日からのワンポイント：</strong>${rec.tip}</p>
      `;
    }

    optBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.finderQ;
        const val = btn.dataset.finderVal;
        state[q] = val;
        document.querySelectorAll(`[data-finder-q="${q}"]`).forEach((b) => {
          const sel = b === btn;
          b.classList.toggle("is-selected", sel);
          b.setAttribute("aria-pressed", String(sel));
        });
        renderResult();
      });
    });

    renderResult();
  }

  /* ------------------------------------------------------------------------
     Section 5: Interactive Stephan Curve Simulator (pH 5.5 Visualization)
     ------------------------------------------------------------------------ */
  function initStephanCurve() {
    const svgMount = document.getElementById("stephan-svg-mount");
    const captionEl = document.getElementById("stephan-caption");
    const modeBtns = document.querySelectorAll("[data-stephan-mode]");
    if (!svgMount || !captionEl) return;

    // Coordinates: x from 58 (8:00) to 668 (24:00); y: pH 7.2 -> 24, pH 5.5 -> 122, pH 4.5 -> 180
    const curves = {
      regular: {
        path: "M58 40 L92 40 L108 148 Q128 148 158 46 L256 42 L272 152 Q294 152 326 44 L478 42 L494 156 Q518 156 552 44 L668 40",
        dangerArea:
          "M100 122 L108 148 Q124 148 136 122 Z M264 122 L272 152 Q290 152 304 122 Z M486 122 L494 156 Q514 156 528 122 Z",
        events: [
          { x: 108, label: "朝食" },
          { x: 272, label: "昼食" },
          { x: 494, label: "夕食" }
        ],
        summary: "脱灰時間（pH5.5以下）：1日合計 約1.5時間 → 唾液による再石灰化の時間がたっぷり確保でき、虫歯になりにくい状態です。"
      },
      snacking: {
        path: "M58 40 L92 40 L108 152 Q126 150 144 92 L166 154 Q186 152 208 106 L236 158 Q258 156 276 110 L300 160 Q328 158 354 114 L384 162 Q410 158 432 108 L466 164 Q492 162 522 108 L556 162 Q584 158 614 88 L668 48",
        dangerArea:
          "M100 122 L108 152 Q122 150 132 122 Z M156 122 L166 154 Q182 152 196 122 Z M226 122 L236 158 Q256 156 270 122 Z M292 122 L300 160 Q326 158 346 122 Z M376 122 L384 162 Q408 158 424 122 Z M458 122 L466 164 Q492 162 512 122 Z M548 122 L556 162 Q580 158 598 122 Z",
        events: [
          { x: 108, label: "朝食" },
          { x: 166, label: "加糖カフェ" },
          { x: 236, label: "飴・お菓子" },
          { x: 300, label: "昼食" },
          { x: 384, label: "間食" },
          { x: 466, label: "スポーツ飲料" },
          { x: 556, label: "夜食" }
        ],
        summary: "脱灰時間（pH5.5以下）：1日合計 5時間以上！唾液が中性に戻す前に次の糖が入るため、歯が溶け続け（脱灰優位）、毎日歯を磨いていても虫歯が進行しやすくなります。"
      }
    };

    function render(mode) {
      const cfg = curves[mode] || curves.regular;
      const isDanger = mode === "snacking";
      const strokeColor = isDanger ? "var(--stage-c3)" : "var(--accent)";

      const eventLabels = cfg.events
        .map(
          (ev) => `
          <line x1="${ev.x}" y1="30" x2="${ev.x}" y2="178" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>
          <text x="${ev.x}" y="20" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink-secondary)">${ev.label}</text>
        `
        )
        .join("");

      svgMount.innerHTML = `
        <svg viewBox="0 0 700 242" role="img" aria-label="ステファンカーブ（食事回数と口内pH変化グラフ）">
          <!-- Danger zone shading below pH 5.5 -->
          <rect x="58" y="122" width="610" height="62" fill="var(--stage-c3)" opacity="0.08"/>

          <!-- Axes -->
          <line x1="58" y1="26" x2="58" y2="184" stroke="var(--border-strong)" stroke-width="1.4"/>
          <line x1="58" y1="184" x2="668" y2="184" stroke="var(--border-strong)" stroke-width="1.4"/>

          <!-- pH 7.0 Neutral guide -->
          <line x1="58" y1="40" x2="668" y2="40" stroke="var(--border)" stroke-width="1"/>
          <text x="50" y="44" text-anchor="end" font-family="DM Mono, monospace" font-size="10.5" fill="var(--ink-muted)">pH 7.0</text>

          <!-- pH 5.5 Critical Line -->
          <line x1="58" y1="122" x2="668" y2="122" stroke="var(--stage-c3)" stroke-width="1.5" stroke-dasharray="6 4"/>
          <text x="50" y="126" text-anchor="end" font-family="DM Mono, monospace" font-size="10.5" font-weight="700" fill="var(--stage-c3)">pH 5.5</text>

          <text x="50" y="180" text-anchor="end" font-family="DM Mono, monospace" font-size="10.5" fill="var(--ink-muted)">pH 4.5</text>

          ${eventLabels}

          <!-- Demineralization shaded area under pH 5.5 -->
          <path d="${cfg.dangerArea}" fill="var(--stage-c3)" opacity="0.32"/>

          <!-- pH Curve -->
          <path d="${cfg.path}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

          <!-- Time Axis Labels -->
          <g font-family="DM Mono, monospace" font-size="10.5" fill="var(--ink-muted)" text-anchor="middle">
            <text x="58" y="202">8:00</text>
            <text x="210" y="202">12:00</text>
            <text x="363" y="202">16:00</text>
            <text x="515" y="202">20:00</text>
            <text x="668" y="202">24:00</text>
          </g>

          <!-- Clean Unobstructed Legend Row -->
          <g font-family="Noto Sans JP, sans-serif" font-size="10.5" fill="var(--ink-secondary)">
            <line x1="60" y1="227" x2="86" y2="227" stroke="var(--stage-c3)" stroke-width="1.8" stroke-dasharray="5 3"/>
            <text x="92" y="231" fill="var(--stage-c3)" font-weight="600">pH 5.5 臨界ライン（エナメル質が溶け始める境界）</text>
            <rect x="378" y="220" width="14" height="12" rx="3" fill="var(--stage-c3)" opacity="0.34"/>
            <text x="398" y="231">脱灰ゾーン（歯が溶けている時間）</text>
          </g>
        </svg>
      `;

      captionEl.innerHTML = `<strong>シミュレーション結果：</strong>${cfg.summary}`;
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.stephanMode;
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        render(mode);
      });
    });

    render("regular");
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaq() {
    const listEl = document.getElementById("faq-list");
    if (!listEl) return;

    listEl.innerHTML = DATA.faqs
      .map(
        (item, idx) => `
        <div class="faq-item ${idx === 0 ? "is-open" : ""}">
          <button type="button"
                  class="faq-trigger"
                  id="faq-btn-${idx}"
                  aria-expanded="${idx === 0}"
                  aria-controls="faq-panel-${idx}">
            <span>Q. ${item.q}</span>
            <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="faq-panel" id="faq-panel-${idx}" role="region" aria-labelledby="faq-btn-${idx}" ${idx === 0 ? "" : "hidden"}>
            ${item.a}
          </div>
        </div>
      `
      )
      .join("");

    listEl.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const panel = document.getElementById(btn.getAttribute("aria-controls"));
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
        if (panel) panel.hidden = !isOpen;
      });
    });
  }

  /* ------------------------------------------------------------------------
     Oral Care Knowledge Quiz (8 Questions)
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const box = document.getElementById("quiz-container");
    if (!box) return;

    const questions = DATA.quiz;
    let current = 0;
    let score = 0;
    let answered = false;

    function renderQuestion() {
      if (current >= questions.length) {
        const pct = Math.round((score / questions.length) * 100);
        const rank =
          score === questions.length
            ? "オーラルケア・マスター（満点！）"
            : score >= 6
            ? "虫歯予防上級者！あと少しで完璧です"
            : score >= 4
            ? "基本クリア！弱点ポイントを今日から実践しましょう"
            : "伸びしろたっぷり！上の図鑑を見返して再挑戦してみてください";

        box.innerHTML = `
          <div class="quiz-meta">
            <span>結果発表</span>
            <span class="tabular">${score} / ${questions.length} 問正解（${pct}%）</span>
          </div>
          <h3 class="quiz-question">${rank}</h3>
          <p style="color:var(--ink-secondary);margin:0 0 20px;">
            「COのうちに再石灰化」「フロス併用で約80%以上」「就寝前の1,450ppmフッ素＋少量うがい」の3つを押さえるだけでも、将来の虫歯リスクは大きく下がります。
          </p>
          <button type="button" id="quiz-retry-btn" class="btn btn-primary">もう一度クイズに挑戦する</button>
        `;
        document.getElementById("quiz-retry-btn").addEventListener("click", () => {
          current = 0;
          score = 0;
          answered = false;
          renderQuestion();
        });
        return;
      }

      const q = questions[current];
      answered = false;

      box.innerHTML = `
        <div class="quiz-meta">
          <span class="tabular">QUESTION ${current + 1} / ${questions.length}</span>
          <span class="tabular">現在の正解数: ${score}</span>
        </div>
        <h3 class="quiz-question">${q.q}</h3>
        <div class="quiz-choices">
          ${q.choices
            .map(
              (c, i) => `
              <button type="button" class="quiz-choice" data-choice="${i}">${c}</button>
            `
            )
            .join("")}
        </div>
        <div id="quiz-feedback-area"></div>
      `;

      box.querySelectorAll(".quiz-choice").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const picked = Number(btn.dataset.choice);
          const isCorrect = picked === q.answer;
          if (isCorrect) score += 1;

          box.querySelectorAll(".quiz-choice").forEach((b, i) => {
            b.disabled = true;
            if (i === q.answer) b.classList.add("is-correct");
            else if (i === picked && !isCorrect) b.classList.add("is-wrong");
          });

          const fb = document.getElementById("quiz-feedback-area");
          fb.innerHTML = `
            <div class="quiz-feedback">
              <strong>${isCorrect ? "正解！" : "惜しい！"}</strong> ${q.explain}
            </div>
            <button type="button" id="quiz-next-btn" class="btn btn-primary btn-sm">
              ${current + 1 < questions.length ? "次の問題へ →" : "結果を見る →"}
            </button>
          `;

          document.getElementById("quiz-next-btn").addEventListener("click", () => {
            current += 1;
            renderQuestion();
          });
        });
      });
    }

    renderQuestion();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initCariesExplorer();
    initBrushingMap();
    initBrushingTimer();
    initToothbrushSection();
    initKitFinder();
    initStephanCurve();
    initFaq();
    initQuiz();

    if (typeof window.initDentalVisitorCounter === "function") {
      window.initDentalVisitorCounter();
    }
  });
})();
