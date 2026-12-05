(function () {
  "use strict";

  // First-time visit auto refresh
  try {
    if (!sessionStorage.getItem("app_initialized_refresh")) {
      sessionStorage.setItem("app_initialized_refresh", "1");
      window.location.reload();
      return;
    }
  } catch (e) {}

  const STORAGE_KEY = "classroom_lost_found_v1";
  const THEME_KEY = "classroom_lost_found_theme";

  const PRIORITY_SECTIONS = [
    {
      level: 1,
      pill: "Priority 1 • Urgent",
      pillClass: "p1",
      title: "Identity Cards, Keys & Wallets",
      subnote: "Always pinned at the top so IDs and keys return fast"
    },
    {
      level: 2,
      pill: "Priority 2 • Medium",
      pillClass: "p2",
      title: "Electronics & Calculators",
      subnote: "Calculators, earbuds, chargers & classroom devices"
    },
    {
      level: 3,
      pill: "Priority 3 • Everyday",
      pillClass: "p3",
      title: "Bottles, Books & Classroom Essentials",
      subnote: "Water bottles, notebooks, stationery & accessories"
    }
  ];

  const CATEGORY_ICONS = {
    "ID Cards & Documents": "🪪",
    "Keys & Wallets": "🔑",
    "Electronics & Calculators": "🧮",
    "Bottles & Lunchboxes": "🧴",
    "Books & Stationery": "📓",
    "Clothing & Accessories": "🧥",
    Other: "🎒"
  };

  const CATEGORY_DEFAULT_PRIORITY = {
    "ID Cards & Documents": 1,
    "Keys & Wallets": 1,
    "Electronics & Calculators": 2,
    "Bottles & Lunchboxes": 3,
    "Books & Stationery": 3,
    "Clothing & Accessories": 3,
    Other: 3
  };

  const HANDOVER_LABELS = {
    personal: "Wants personal handover",
    office: "Drop at Front Desk / Staffroom",
    message: "Coordinate via in-app message"
  };

  const STOP_WORDS = new Set([
    "the", "and", "with", "near", "from", "this", "that", "lost", "found",
    "item", "room", "floor", "school", "color", "very", "have", "has", "for"
  ]);

  const SEED_ITEMS = [
    {
      id: "seed-id-1",
      type: "lost",
      name: "Student ID Card (Purple Lanyard)",
      category: "ID Cards & Documents",
      priority: 1,
      where: "Library 2nd Floor, Study Table 4",
      when: "Today, 10:15 AM",
      shortDesc: "School ID card inside a clear sleeve on a lavender lanyard.",
      fullDesc:
        "School student ID card in a transparent plastic holder attached to a pastel purple woven lanyard with a small silver star clip.",
      ownerMessage:
        "Please hand this to me personally near Room 204 during lunch break, or message me here so we can meet!",
      handover: "personal",
      verifyQuestion: "What is drawn on the blue tag sticker?",
      verifyAnswer: "star",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 140
    },
    {
      id: "seed-key-1",
      type: "found",
      name: "Locker Key with Brass Keyring",
      category: "Keys & Wallets",
      priority: 1,
      where: "Science Wing Hallway, near Lab B",
      when: "Today, 11:40 AM",
      shortDesc: "Single silver locker key on a round brass ring with a blue tag.",
      fullDesc:
        "Found on the bench outside Science Lab B. Has one silver locker key and a small rubber blue tag with a faded sticker.",
      ownerMessage:
        "I am keeping it safe until afternoon dismissal. Send an anonymous message telling me what is drawn on the sticker so I can hand it to you!",
      handover: "personal",
      verifyQuestion: "What is drawn on the blue tag sticker?",
      verifyAnswer: "star",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 95
    },
    {
      id: "seed-calc-1",
      type: "lost",
      name: "Casio Scientific Calculator (fx-991EX)",
      category: "Electronics & Calculators",
      priority: 2,
      where: "Math Classroom 108",
      when: "Yesterday, 2:30 PM",
      shortDesc: "Black scientific calculator with slide cover; small lilac tape strip.",
      fullDesc:
        "Black Casio fx-991EX ClassWiz calculator with slide-on hard case. There is a tiny strip of pastel purple washi tape on the back of the cover.",
      ownerMessage:
        "I have a math quiz tomorrow! Please drop it at the Front Desk or message me here if you prefer handing it over personally.",
      handover: "office",
      verifyQuestion: "What brand are the earbuds inside the lavender case?",
      verifyAnswer: "sony",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 260
    },
    {
      id: "seed-earbuds-1",
      type: "found",
      name: "Earbuds in Lavender Silicone Case",
      category: "Electronics & Calculators",
      priority: 2,
      where: "Auditorium Steps",
      when: "Today, 9:05 AM",
      shortDesc: "Wireless earbuds inside a matte pastel purple protective case.",
      fullDesc:
        "Found on the left-side stairs of the school auditorium after morning assembly. Case has a tiny clip loop on the side.",
      ownerMessage:
        "Left safely with the Reception Front Desk—or message here to confirm the brand inside!",
      handover: "office",
      verifyQuestion: "What brand are the earbuds inside the lavender case?",
      verifyAnswer: "sony",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 180
    },
    {
      id: "seed-bottle-lost",
      type: "lost",
      name: "Blue Water Bottle (Stainless Steel)",
      category: "Bottles & Lunchboxes",
      priority: 3,
      where: "Basketball Court Bench",
      when: "Today, 12:30 PM",
      shortDesc: "Sky-blue steel water bottle with two planet stickers on the bottom.",
      fullDesc:
        "750ml sky-blue insulated stainless steel water bottle with a black flip straw lid and two small space/planet stickers near the base.",
      ownerMessage:
        "Message me anonymously here if you picked it up—I would love to collect it personally after 6th period!",
      handover: "personal",
      verifyQuestion: "What is drawn on the blue tag sticker?",
      verifyAnswer: "star",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 70
    },
    {
      id: "seed-bottle-found",
      type: "found",
      name: "Blue Insulated Bottle",
      category: "Bottles & Lunchboxes",
      priority: 3,
      where: "Gym / Basketball Court Exit",
      when: "Today, 1:05 PM",
      shortDesc: "Blue metal bottle with black cap left near the gym water cooler.",
      fullDesc:
        "Picked up a blue insulated bottle near the gym exit by the basketball court. Has a black handle cap and stickers at the bottom.",
      ownerMessage:
        "Happy to hand it over in person near the Main Lobby or leave it at the office—just reply here!",
      handover: "message",
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 40
    },
    {
      id: "seed-book-1",
      type: "lost",
      name: "Spiral Geometry Notebook",
      category: "Books & Stationery",
      priority: 3,
      where: "Cafeteria Table 6",
      when: "Yesterday, 1:15 PM",
      shortDesc: "Pastel purple A4 spiral notebook with graph paper and sticky tabs.",
      fullDesc:
        "A4 spiral-bound notebook with a soft purple plastic cover, rainbow sticky tabs along the right edge, and geometry class notes inside.",
      ownerMessage:
        "Please hand it to me personally if you are in Grade 9, or leave it in the Staffroom Lost Box!",
      handover: "personal",
      verifyQuestion: "What is drawn on the blue tag sticker?",
      verifyAnswer: "star",
      handoverPin: "",
      ownershipVerified: false,
      photo: "",
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now() - 1000 * 60 * 320
    }
  ];

  // Application State
  let items = loadItems();
  let filters = {
    status: "all",
    category: "all",
    zone: "all",
    search: ""
  };
  let activeDetailId = null;
  let pendingPhotoDataUrl = "";
  let pendingConnectPhotoDataUrl = "";
  let toastTimer = null;

  // DOM References
  const boardContainer = document.getElementById("boardContainer");
  const statLost = document.getElementById("statLost");
  const statFound = document.getElementById("statFound");
  const statReturned = document.getElementById("statReturned");

  const statusTabButtons = document.querySelectorAll(".tab-btn");
  const zonePillButtons = document.querySelectorAll(".zone-pill");
  const categoryFilter = document.getElementById("categoryFilter");
  const searchInput = document.getElementById("searchInput");

  const openPostBtn = document.getElementById("openPostBtn");
  const openReturnedBtn = document.getElementById("openReturnedBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  const postModalBackdrop = document.getElementById("postModalBackdrop");
  const detailModalBackdrop = document.getElementById("detailModalBackdrop");
  const returnedModalBackdrop = document.getElementById("returnedModalBackdrop");
  const zoomModalBackdrop = document.getElementById("zoomModalBackdrop");
  const zoomModalTitle = document.getElementById("zoomModalTitle");
  const zoomModalImg = document.getElementById("zoomModalImg");

  const postForm = document.getElementById("postForm");
  const verifyFieldsGroup = document.getElementById("verifyFieldsGroup");
  const verifyQuestionInput = document.getElementById("verifyQuestionInput");
  const verifyAnswerInput = document.getElementById("verifyAnswerInput");
  const itemCategorySelect = document.getElementById("itemCategory");
  const itemPrioritySelect = document.getElementById("itemPriority");
  const itemPhotoInput = document.getElementById("itemPhoto");
  const photoDropzone = document.getElementById("photoDropzone");
  const photoPreviewWrap = document.getElementById("photoPreviewWrap");
  const photoPreviewImg = document.getElementById("photoPreviewImg");
  const photoFileName = document.getElementById("photoFileName");
  const clearPhotoBtn = document.getElementById("clearPhotoBtn");

  const detailTypeBadge = document.getElementById("detailTypeBadge");
  const detailPriorityBadge = document.getElementById("detailPriorityBadge");
  const detailTitle = document.getElementById("detailTitle");
  const detailMeta = document.getElementById("detailMeta");
  const detailPhotoBox = document.getElementById("detailPhotoBox");
  const detailPhotoImg = document.getElementById("detailPhotoImg");
  const detailFullDesc = document.getElementById("detailFullDesc");
  const detailHandoverPill = document.getElementById("detailHandoverPill");
  const detailOwnerMessage = document.getElementById("detailOwnerMessage");
  const detailMatchBox = document.getElementById("detailMatchBox");
  const detailMatchList = document.getElementById("detailMatchList");
  const markReturnedBtn = document.getElementById("markReturnedBtn");

  const connectHeading = document.getElementById("connectHeading");
  const messageThread = document.getElementById("messageThread");
  const connectForm = document.getElementById("connectForm");
  const senderLabelInput = document.getElementById("senderLabel");
  const foundWhereField = document.getElementById("foundWhereField");
  const foundWhereInput = document.getElementById("foundWhereInput");
  const connectMessageInput = document.getElementById("connectMessage");
  const connectSubmitBtn = document.getElementById("connectSubmitBtn");
  const connectPhotoInput = document.getElementById("connectPhoto");
  const connectPhotoDropzone = document.getElementById("connectPhotoDropzone");
  const connectPhotoPreviewWrap = document.getElementById("connectPhotoPreviewWrap");
  const connectPhotoPreviewImg = document.getElementById("connectPhotoPreviewImg");
  const connectPhotoFileName = document.getElementById("connectPhotoFileName");
  const clearConnectPhotoBtn = document.getElementById("clearConnectPhotoBtn");

  const ownershipChallengeBox = document.getElementById("ownershipChallengeBox");
  const ownershipQuestionText = document.getElementById("ownershipQuestionText");
  const ownershipFormRow = document.getElementById("ownershipFormRow");
  const ownershipAnswerInput = document.getElementById("ownershipAnswerInput");
  const verifyOwnershipBtn = document.getElementById("verifyOwnershipBtn");
  const ownershipFeedback = document.getElementById("ownershipFeedback");
  const ownershipPinCard = document.getElementById("ownershipPinCard");
  const ownershipPinValue = document.getElementById("ownershipPinValue");

  const returnedList = document.getElementById("returnedList");
  const toastEl = document.getElementById("toast");

  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure seeded Found items gain default verification questions if missing
          const seedMap = new Map(SEED_ITEMS.map((s) => [s.id, s]));
          return parsed.map((item) => {
            const seed = seedMap.get(item.id);
            if (seed && seed.verifyQuestion && !item.verifyQuestion) {
              return {
                ...item,
                verifyQuestion: seed.verifyQuestion,
                verifyAnswer: seed.verifyAnswer,
                handoverPin: item.handoverPin || "",
                ownershipVerified: Boolean(item.ownershipVerified)
              };
            }
            return item;
          });
        }
      }
    } catch (err) {
      // Fall back to seed data if storage is unavailable
    }
    const copy = SEED_ITEMS.map((item) => ({ ...item, messages: [...item.messages] }));
    saveItems(copy);
    return copy;
  }

  function saveItems(nextItems) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    } catch (err) {
      showToast("Could not save to browser storage (storage might be full).");
    }
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function tokenize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  }

  function findMatchesForItem(targetItem) {
    if (!targetItem || targetItem.status !== "active") return [];
    const targetTokens = new Set(
      tokenize(`${targetItem.name} ${targetItem.shortDesc} ${targetItem.where}`)
    );

    const candidates = items.filter(
      (other) =>
        other.status === "active" &&
        other.id !== targetItem.id &&
        other.type !== targetItem.type
    );

    const scored = [];
    for (const candidate of candidates) {
      const candTokens = tokenize(
        `${candidate.name} ${candidate.shortDesc} ${candidate.where}`
      );
      let overlap = 0;
      for (const tok of candTokens) {
        if (targetTokens.has(tok)) overlap += 1;
      }
      if (candidate.category === targetItem.category && overlap >= 1) {
        overlap += 1;
      }
      if (overlap >= 2) {
        scored.push({ item: candidate, score: overlap });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((entry) => entry.item);
  }

  function updateStats() {
    const active = items.filter((item) => item.status === "active");
    const lostCount = active.filter((item) => item.type === "lost").length;
    const foundCount = active.filter((item) => item.type === "found").length;
    const returnedCount = items.filter((item) => item.status === "returned").length;

    statLost.textContent = `${lostCount} Lost`;
    statFound.textContent = `${foundCount} Found`;
    statReturned.textContent = String(returnedCount);
  }

  function matchesZone(item, zone) {
    if (!zone || zone === "all") return true;
    const where = String(item.where || "").toLowerCase();
    if (zone === "library") return where.includes("library");
    if (zone === "science") return /science|lab/.test(where);
    if (zone === "gym") return /gym|basketball|court|field/.test(where);
    if (zone === "auditorium") return /auditorium|hall|stage/.test(where);
    if (zone === "cafeteria") return /cafeteria|canteen|lunch/.test(where);
    if (zone === "classrooms") return /room|classroom|math|grade|wing/.test(where);
    return true;
  }

  function getFilteredActiveItems() {
    const q = filters.search.trim().toLowerCase();

    return items
      .filter((item) => item.status === "active")
      .filter((item) => (filters.status === "all" ? true : item.type === filters.status))
      .filter((item) =>
        filters.category === "all" ? true : item.category === filters.category
      )
      .filter((item) => matchesZone(item, filters.zone))
      .filter((item) => {
        if (!q) return true;
        const haystack = [
          item.name,
          item.category,
          item.where,
          item.when,
          item.shortDesc,
          item.fullDesc,
          item.ownerMessage
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return b.createdAt - a.createdAt;
      });
  }

  function renderBoard() {
    updateStats();
    const filtered = getFilteredActiveItems();

    if (filtered.length === 0) {
      boardContainer.innerHTML = `
        <div class="empty-state">
          <h3>No matching items on the board right now</h3>
          <p>Try clearing your filters, searching a different keyword, or posting a new Lost / Found notice.</p>
          <button type="button" class="btn btn-secondary" id="resetFiltersBtn">Reset Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          filters = { status: "all", category: "all", zone: "all", search: "" };
          categoryFilter.value = "all";
          searchInput.value = "";
          statusTabButtons.forEach((btn) => {
            const isAll = btn.dataset.status === "all";
            btn.classList.toggle("active", isAll);
            btn.setAttribute("aria-selected", String(isAll));
          });
          zonePillButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.zone === "all");
          });
          renderBoard();
        });
      }
      return;
    }

    const sectionsHtml = PRIORITY_SECTIONS.map((sec) => {
      const sectionItems = filtered.filter((item) => Number(item.priority) === sec.level);
      if (sectionItems.length === 0) return "";

      const cardsHtml = sectionItems.map((item) => renderItemCard(item)).join("");
      return `
        <section class="priority-section priority-${sec.level}" aria-labelledby="sec-title-${sec.level}">
          <div class="priority-header">
            <div class="priority-title-wrap">
              <span class="priority-pill ${sec.pillClass}">${escapeHtml(sec.pill)}</span>
              <div>
                <h2 class="priority-heading" id="sec-title-${sec.level}">${escapeHtml(sec.title)}</h2>
                <div class="priority-subnote">${escapeHtml(sec.subnote)}</div>
              </div>
            </div>
            <span class="section-count">${sectionItems.length} ${sectionItems.length === 1 ? "item" : "items"}</span>
          </div>
          <div class="cards-stack">
            ${cardsHtml}
          </div>
        </section>
      `;
    }).join("");

    boardContainer.innerHTML = sectionsHtml;
  }

  function getItemIcon(item) {
    const name = String(item && item.name ? item.name : "").toLowerCase();
    if (/(earbud|headphone|airpod|headset)/.test(name)) return "🎧";
    if (/(watch|smartwatch)/.test(name)) return "⌚";
    if (/(charger|cable|usb|adapter)/.test(name)) return "🔌";
    if (/(calculator|calc)/.test(name)) return "🧮";
    if (/(id card|student id|passport|badge)/.test(name)) return "🪪";
    if (/(key|keychain|keyring)/.test(name)) return "🔑";
    if (/(wallet|purse)/.test(name)) return "👛";
    if (/(bottle|flask|tumbler)/.test(name)) return "🧴";
    if (/(lunch|tiffin|box)/.test(name)) return "🍱";
    if (/(notebook|book|diary|journal|binder)/.test(name)) return "📓";
    if (/(pen|pencil|marker)/.test(name)) return "✏️";
    if (/(jacket|hoodie|sweater|coat|scarf|cap)/.test(name)) return "🧥";
    return CATEGORY_ICONS[item.category] || "🎒";
  }

  function renderItemCard(item) {
    const icon = getItemIcon(item);
    const typeLabel = item.type === "lost" ? "Lost" : "Found";
    const typeBadgeClass = item.type === "lost" ? "badge-lost" : "badge-found";
    const actionLabel = item.type === "lost" ? "I Found This" : "This is Mine";
    const actionBtnClass = item.type === "lost" ? "btn-action-found" : "btn-action-mine";
    const handoverLabel = HANDOVER_LABELS[item.handover] || HANDOVER_LABELS.message;
    const ownerMsgText =
      item.ownerMessage && item.ownerMessage.trim()
        ? item.ownerMessage
        : "No extra note added — click to message anonymously.";
    const matches = findMatchesForItem(item);

    const thumbBlock = item.photo
      ? `<button type="button" class="card-thumb is-zoomable" data-zoom-photo="${escapeHtml(
          item.id
        )}" title="Click to zoom photo" aria-label="Zoom photo of ${escapeHtml(item.name)}">
          <img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" />
        </button>`
      : `<div class="card-thumb"><span aria-hidden="true">${icon}</span></div>`;

    const pinBadge =
      item.type === "found" && item.ownershipVerified
        ? `<span class="badge badge-pin-verified">🔐 PIN Verified</span>`
        : "";

    const matchBadge =
      matches.length > 0
        ? `<span class="badge badge-match">✨ Possible Match (${matches.length})</span>`
        : "";

    const reportedBadge = item.foundReported
      ? `<span class="badge badge-reported">📩 Found Report Sent</span>`
      : "";

    const messageCountBadge =
      item.messages && item.messages.length > 0
        ? `<span class="badge badge-handover">💬 ${item.messages.length} ${
            item.messages.length === 1 ? "note" : "notes"
          }</span>`
        : "";

    const replyPhotoCount = Array.isArray(item.messages)
      ? item.messages.filter((m) => Boolean(m.photo)).length
      : 0;

    const photoBadge = item.photo
      ? `<span class="badge badge-photo-yes">📷 Photo attached</span>`
      : replyPhotoCount > 0
      ? `<span class="badge badge-photo-yes">📷 ${replyPhotoCount} reply ${
          replyPhotoCount === 1 ? "photo" : "photos"
        }</span>`
      : `<span class="badge badge-photo-no">No photo attached</span>`;

    return `
      <article class="item-card" data-item-id="${escapeHtml(item.id)}">
        ${thumbBlock}

        <div class="card-main">
          <div class="card-top-row">
            <button type="button" class="card-title-btn" data-open-detail="${escapeHtml(item.id)}">
              ${escapeHtml(item.name)}
            </button>
            <span class="badge ${typeBadgeClass}">${typeLabel}</span>
            <span class="badge badge-anon">Anonymous</span>
            ${pinBadge}
            ${matchBadge}
            ${reportedBadge}
          </div>

          <div class="card-meta">
            <span>📁 ${escapeHtml(item.category)}</span>
            <span>📍 ${escapeHtml(item.where)}</span>
            <span>🕒 ${escapeHtml(item.when)}</span>
          </div>

          <div class="desc-hover-zone" tabindex="0" aria-label="Hover or focus for full description and owner message">
            <p class="short-desc">
              <span>${escapeHtml(item.shortDesc)}</span>
              <span class="hover-hint">Hover for full note</span>
            </p>
            <div class="hover-box" role="tooltip">
              <div class="hover-box-label">Full Description</div>
              <p>${escapeHtml(item.fullDesc)}</p>
              <div class="hover-owner-msg">
                <strong>Message by ${item.type === "lost" ? "Owner" : "Finder"} • ${escapeHtml(
                  handoverLabel
                )}</strong>
                <span>${escapeHtml(ownerMsgText)}</span>
              </div>
            </div>
          </div>

          <div class="card-badges-row">
            <span class="badge badge-handover">🤝 ${escapeHtml(handoverLabel)}</span>
            ${photoBadge}
            ${messageCountBadge}
          </div>
        </div>

        <div class="card-right-actions">
          <button
            type="button"
            class="btn ${actionBtnClass}"
            data-open-action="${escapeHtml(item.id)}"
          >
            ${actionLabel}
          </button>
          <button
            type="button"
            class="btn-link"
            data-open-detail="${escapeHtml(item.id)}"
          >
            Open details
          </button>
        </div>
      </article>
    `;
  }

  function openModal(backdrop) {
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(backdrop) {
    backdrop.hidden = true;
    if (
      postModalBackdrop.hidden &&
      detailModalBackdrop.hidden &&
      returnedModalBackdrop.hidden &&
      zoomModalBackdrop.hidden
    ) {
      document.body.style.overflow = "";
    }
  }

  function openPhotoZoom(photoSrc, titleText) {
    if (!photoSrc) return;
    zoomModalTitle.textContent = titleText || "Photo Preview";
    zoomModalImg.src = photoSrc;
    openModal(zoomModalBackdrop);
  }

  function openDetailModal(itemId, focusMessageInput = false) {
    const item = items.find((entry) => entry.id === itemId);
    if (!item) return;

    activeDetailId = item.id;
    const priorityMeta =
      PRIORITY_SECTIONS.find((s) => s.level === Number(item.priority)) ||
      PRIORITY_SECTIONS[2];

    detailTypeBadge.textContent = item.type === "lost" ? "Lost Item" : "Found Item";
    detailTypeBadge.className = `badge ${
      item.type === "lost" ? "badge-lost" : "badge-found"
    }`;
    detailPriorityBadge.textContent = priorityMeta.pill;

    detailTitle.textContent = item.name;
    detailMeta.textContent = `${item.category} • ${item.where} • ${item.when}`;

    if (item.photo) {
      detailPhotoImg.src = item.photo;
      detailPhotoBox.hidden = false;
      detailPhotoBox.classList.add("is-zoomable");
      detailPhotoBox.title = "Click to zoom photo";
    } else {
      detailPhotoBox.hidden = true;
      detailPhotoBox.classList.remove("is-zoomable");
      detailPhotoImg.removeAttribute("src");
    }

    detailFullDesc.textContent = item.fullDesc;
    detailHandoverPill.textContent =
      HANDOVER_LABELS[item.handover] || HANDOVER_LABELS.message;
    detailOwnerMessage.textContent =
      item.ownerMessage && item.ownerMessage.trim()
        ? item.ownerMessage
        : "No personal message provided. Send an anonymous message on the right to coordinate!";

    // Auto-suggested matches
    const matches = findMatchesForItem(item);
    if (matches.length > 0) {
      detailMatchList.innerHTML = matches
        .map(
          (m) => `
          <button type="button" class="match-item-btn" data-jump-match="${escapeHtml(m.id)}">
            <span>
              <strong>${m.type === "lost" ? "Lost" : "Found"}:</strong>
              ${escapeHtml(m.name)} (${escapeHtml(m.where)})
            </span>
            <span>View →</span>
          </button>
        `
        )
        .join("");
      detailMatchBox.hidden = false;
    } else {
      detailMatchBox.hidden = true;
      detailMatchList.innerHTML = "";
    }

    // Connect / Report Found form wording
    if (item.type === "lost") {
      connectHeading.textContent = "Report as Found & Message Owner";
      foundWhereField.hidden = false;
      connectSubmitBtn.textContent = "Report Found & Send Message";
      connectMessageInput.placeholder =
        "Let the owner know where/when you found it or how you'd like to hand it over...";
      ownershipChallengeBox.hidden = true;
    } else {
      connectHeading.textContent = "This is Mine — Message Finder";
      foundWhereField.hidden = true;
      connectSubmitBtn.textContent = "Send Anonymous Claim Message";
      connectMessageInput.placeholder =
        "Describe a detail that proves it's yours and how you'd like to collect it...";
      renderOwnershipChallenge(item);
    }

    connectForm.reset();
    pendingConnectPhotoDataUrl = "";
    connectPhotoPreviewWrap.hidden = true;
    connectPhotoPreviewImg.removeAttribute("src");
    renderMessageThread(item);
    openModal(detailModalBackdrop);
    const modalEl = detailModalBackdrop.querySelector(".modal");
    if (modalEl) modalEl.scrollTop = 0;

    if (focusMessageInput) {
      setTimeout(() => {
        try {
          connectMessageInput.focus({ preventScroll: true });
        } catch (err) {
          connectMessageInput.focus();
        }
      }, 60);
    }
  }

  function renderOwnershipChallenge(item) {
    if (!item || item.type !== "found" || !item.verifyQuestion) {
      ownershipChallengeBox.hidden = true;
      return;
    }
    ownershipChallengeBox.hidden = false;
    ownershipQuestionText.textContent = item.verifyQuestion;
    ownershipAnswerInput.value = "";
    ownershipFeedback.hidden = true;

    if (item.ownershipVerified && item.handoverPin) {
      ownershipFormRow.hidden = true;
      ownershipPinValue.textContent = `PIN #${item.handoverPin}`;
      ownershipPinCard.hidden = false;
    } else {
      ownershipFormRow.hidden = false;
      ownershipPinCard.hidden = true;
    }
  }

  function renderMessageThread(item) {
    const msgs = item.messages || [];
    if (msgs.length === 0) {
      messageThread.innerHTML = `
        <div class="msg-empty">
          No messages yet. Start an anonymous conversation below without sharing any phone number or email.
        </div>
      `;
      return;
    }

    messageThread.innerHTML = msgs
      .map(
        (m) => `
        <div class="msg-bubble">
          <div class="msg-head">
            <span>${escapeHtml(m.sender || "Anonymous")}</span>
            <span>${escapeHtml(m.timeLabel)}</span>
          </div>
          ${m.foundWhere ? `<div class="msg-where">📍 ${escapeHtml(m.foundWhere)}</div>` : ""}
          <div>${escapeHtml(m.text)}</div>
          ${m.photo ? `<img class="msg-photo" src="${escapeHtml(m.photo)}" alt="Attached item photo" />` : ""}
        </div>
      `
      )
      .join("");
  }

  function renderReturnedModal() {
    const returned = items
      .filter((item) => item.status === "returned")
      .sort((a, b) => (b.returnedAt || 0) - (a.returnedAt || 0));

    if (returned.length === 0) {
      returnedList.innerHTML = `
        <div class="msg-empty">
          No items marked as returned yet. Once an item is returned to its owner, mark it as Returned to move it here!
        </div>
      `;
      return;
    }

    returnedList.innerHTML = returned
      .map(
        (item) => `
        <div class="returned-row">
          <div class="returned-row-info">
            <strong>${escapeHtml(item.name)} (${item.type === "lost" ? "Was Lost" : "Was Found"})</strong>
            <span>${escapeHtml(item.category)} • ${escapeHtml(item.where)} • Returned ${escapeHtml(
              item.returnedTimeLabel || "recently"
            )}</span>
          </div>
          <button type="button" class="btn btn-secondary" data-restore-item="${escapeHtml(item.id)}">
            Restore to Board
          </button>
        </div>
      `
      )
      .join("");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3800);
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(String(reader.result));
        img.onload = () => {
          const maxWidth = 640;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  // Event Listeners
  statusTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.status = btn.dataset.status;
      statusTabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderBoard();
    });
  });

  zonePillButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.zone = btn.dataset.zone || "all";
      zonePillButtons.forEach((b) => b.classList.toggle("active", b === btn));
      renderBoard();
    });
  });

  categoryFilter.addEventListener("change", () => {
    filters.category = categoryFilter.value;
    renderBoard();
  });

  searchInput.addEventListener("input", () => {
    filters.search = searchInput.value;
    renderBoard();
  });

  boardContainer.addEventListener("click", (e) => {
    const zoomBtn = e.target.closest("[data-zoom-photo]");
    if (zoomBtn) {
      const item = items.find((entry) => entry.id === zoomBtn.dataset.zoomPhoto);
      if (item && item.photo) {
        openPhotoZoom(item.photo, item.name);
      }
      return;
    }
    const actionBtn = e.target.closest("[data-open-action]");
    if (actionBtn) {
      openDetailModal(actionBtn.dataset.openAction, true);
      return;
    }
    const detailBtn = e.target.closest("[data-open-detail]");
    if (detailBtn) {
      openDetailModal(detailBtn.dataset.openDetail, false);
    }
  });

  detailPhotoBox.addEventListener("click", () => {
    const item = items.find((entry) => entry.id === activeDetailId);
    if (item && item.photo) {
      openPhotoZoom(item.photo, item.name);
    }
  });

  verifyOwnershipBtn.addEventListener("click", () => {
    const item = items.find((entry) => entry.id === activeDetailId);
    if (!item || !item.verifyQuestion) return;

    const guess = ownershipAnswerInput.value.trim().toLowerCase();
    const expected = String(item.verifyAnswer || "").trim().toLowerCase();

    if (!guess) {
      ownershipFeedback.textContent = "Please type an answer first.";
      ownershipFeedback.hidden = false;
      return;
    }

    const isMatch =
      !expected || guess === expected || guess.includes(expected) || expected.includes(guess);

    if (!isMatch) {
      ownershipFeedback.textContent = "That doesn't match the finder's secret detail. Try again or send a message below.";
      ownershipFeedback.hidden = false;
      return;
    }

    const pin = String(Math.floor(1000 + Math.random() * 9000));
    item.ownershipVerified = true;
    item.handoverPin = pin;
    saveItems(items);
    renderOwnershipChallenge(item);
    renderBoard();
    showToast(`Ownership verified! Handover PIN #${pin} unlocked.`);
  });

  ownershipAnswerInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      verifyOwnershipBtn.click();
    }
  });

  detailMatchList.addEventListener("click", (e) => {
    const matchBtn = e.target.closest("[data-jump-match]");
    if (matchBtn) {
      openDetailModal(matchBtn.dataset.jumpMatch, false);
    }
  });

  function syncVerifyFieldsVisibility() {
    const selected = postForm.querySelector('input[name="listingType"]:checked');
    const isFound = selected && selected.value === "found";
    verifyFieldsGroup.hidden = !isFound;
  }

  postForm.querySelectorAll('input[name="listingType"]').forEach((radio) => {
    radio.addEventListener("change", syncVerifyFieldsVisibility);
  });

  openPostBtn.addEventListener("click", () => {
    postForm.reset();
    syncVerifyFieldsVisibility();
    itemPrioritySelect.value = String(
      CATEGORY_DEFAULT_PRIORITY[itemCategorySelect.value] || 1
    );
    pendingPhotoDataUrl = "";
    photoPreviewWrap.hidden = true;
    openModal(postModalBackdrop);
  });

  openReturnedBtn.addEventListener("click", () => {
    renderReturnedModal();
    openModal(returnedModalBackdrop);
  });

  itemCategorySelect.addEventListener("change", () => {
    const recPriority = CATEGORY_DEFAULT_PRIORITY[itemCategorySelect.value] || 3;
    itemPrioritySelect.value = String(recPriority);
  });

  function bindPhotoUploader({
    input,
    dropzone,
    previewWrap,
    previewImg,
    fileNameEl,
    clearBtn,
    onUpdate
  }) {
    async function handleFile(file) {
      if (!file || !file.type.startsWith("image/")) {
        showToast("Please choose an image file (PNG, JPG, or WebP).");
        return;
      }
      try {
        const dataUrl = await compressImageFile(file);
        onUpdate(dataUrl);
        previewImg.src = dataUrl;
        if (fileNameEl) fileNameEl.textContent = file.name || "Photo ready";
        previewWrap.hidden = false;
      } catch (err) {
        showToast("Could not preview that image file.");
      }
    }

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        onUpdate("");
        previewWrap.hidden = true;
        return;
      }
      handleFile(file);
    });

    if (dropzone) {
      ["dragenter", "dragover"].forEach((evtName) => {
        dropzone.addEventListener(evtName, (e) => {
          e.preventDefault();
          dropzone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach((evtName) => {
        dropzone.addEventListener(evtName, (e) => {
          e.preventDefault();
          dropzone.classList.remove("is-dragover");
        });
      });
      dropzone.addEventListener("drop", (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleFile(file);
      });
    }

    clearBtn.addEventListener("click", () => {
      input.value = "";
      onUpdate("");
      previewWrap.hidden = true;
      previewImg.removeAttribute("src");
    });
  }

  bindPhotoUploader({
    input: itemPhotoInput,
    dropzone: photoDropzone,
    previewWrap: photoPreviewWrap,
    previewImg: photoPreviewImg,
    fileNameEl: photoFileName,
    clearBtn: clearPhotoBtn,
    onUpdate: (url) => {
      pendingPhotoDataUrl = url;
    }
  });

  bindPhotoUploader({
    input: connectPhotoInput,
    dropzone: connectPhotoDropzone,
    previewWrap: connectPhotoPreviewWrap,
    previewImg: connectPhotoPreviewImg,
    fileNameEl: connectPhotoFileName,
    clearBtn: clearConnectPhotoBtn,
    onUpdate: (url) => {
      pendingConnectPhotoDataUrl = url;
    }
  });

  postForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(postForm);
    const type = formData.get("listingType") === "found" ? "found" : "lost";

    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      name: document.getElementById("itemName").value.trim(),
      category: itemCategorySelect.value,
      priority: Number(itemPrioritySelect.value) || 3,
      where: document.getElementById("itemWhere").value.trim(),
      when: document.getElementById("itemWhen").value.trim(),
      shortDesc: document.getElementById("shortDesc").value.trim(),
      fullDesc: document.getElementById("fullDesc").value.trim(),
      ownerMessage: document.getElementById("ownerMessage").value.trim(),
      handover: document.getElementById("handoverPreference").value,
      verifyQuestion: type === "found" ? verifyQuestionInput.value.trim() : "",
      verifyAnswer: type === "found" ? verifyAnswerInput.value.trim() : "",
      handoverPin: "",
      ownershipVerified: false,
      photo: pendingPhotoDataUrl,
      status: "active",
      foundReported: false,
      messages: [],
      createdAt: Date.now()
    };

    items.unshift(newItem);
    saveItems(items);
    closeModal(postModalBackdrop);
    renderBoard();

    const possibleMatches = findMatchesForItem(newItem);
    if (possibleMatches.length > 0) {
      showToast(
        `Pinned "${newItem.name}"! We found ${possibleMatches.length} possible match on the board — opening details.`
      );
      openDetailModal(newItem.id, false);
    } else {
      showToast(`Pinned "${newItem.name}" anonymously to the board!`);
    }
  });

  connectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const item = items.find((entry) => entry.id === activeDetailId);
    if (!item) return;

    const text = connectMessageInput.value.trim();
    if (!text) return;

    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const sender = senderLabelInput.value.trim() || "Anonymous";
    const foundWhere = item.type === "lost" ? foundWhereInput.value.trim() : "";

    item.messages = item.messages || [];
    item.messages.push({
      sender,
      foundWhere,
      text,
      photo: pendingConnectPhotoDataUrl,
      timeLabel
    });

    if (item.type === "lost") {
      item.foundReported = true;
    }

    saveItems(items);
    connectForm.reset();
    pendingConnectPhotoDataUrl = "";
    connectPhotoPreviewWrap.hidden = true;
    connectPhotoPreviewImg.removeAttribute("src");
    renderMessageThread(item);
    renderBoard();

    showToast(
      item.type === "lost"
        ? "Found report & anonymous message sent!"
        : "Anonymous claim message sent!"
    );
  });

  markReturnedBtn.addEventListener("click", () => {
    const item = items.find((entry) => entry.id === activeDetailId);
    if (!item) return;

    item.status = "returned";
    item.returnedAt = Date.now();
    item.returnedTimeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    saveItems(items);
    closeModal(detailModalBackdrop);
    renderBoard();
    showToast(`"${item.name}" marked as Returned and moved out of the active board!`);
  });

  returnedList.addEventListener("click", (e) => {
    const restoreBtn = e.target.closest("[data-restore-item]");
    if (!restoreBtn) return;

    const item = items.find((entry) => entry.id === restoreBtn.dataset.restoreItem);
    if (!item) return;

    item.status = "active";
    saveItems(items);
    renderReturnedModal();
    renderBoard();
    showToast(`Restored "${item.name}" back to the active board.`);
  });

  // Modal closing handlers
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) closeModal(target);
    });
  });

  [postModalBackdrop, detailModalBackdrop, returnedModalBackdrop, zoomModalBackdrop].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        closeModal(backdrop);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      [zoomModalBackdrop, postModalBackdrop, detailModalBackdrop, returnedModalBackdrop].forEach((b) => {
        if (!b.hidden) closeModal(b);
      });
    }
  });

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
      themeToggleBtn.title = isDark ? "Dark mode on (switch to light)" : "Light mode on (switch to dark)";
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch (err) {
      // Ignore storage errors
    }
  }

  function loadSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark") return "dark";
    } catch (err) {
      // Ignore storage errors
    }
    return "light";
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentlyDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(currentlyDark ? "light" : "dark");
    });
  }

  // Initial render
  applyTheme(loadSavedTheme());
  renderBoard();
})();
