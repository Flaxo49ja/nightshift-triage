import {
  GAME_TECHNIQUES, LABELS, TICKET_ACTIONS, assessTicket, noteChecklist, percent, ticketOf,
  validateTicket,
} from "./scoring.js";
import { fillStory, storyClock, storyOutcome, utcClock, validateStory } from "./story.js";
import {
  TICKET_STATUS, evidenceTarget, initialStatuses, markForKey, nextIndex, statusAfterAction,
  statusFor, tabTarget,
} from "./ui-state.js";
import { RULES, applyNight, emptyProfile, rankFor, skillLevels } from "./rpg.js";
import { get as getProfile, set as setProfile } from "./profile-store.js";

const UI = {
  en: {
    appTitle: "nightshift triage",
    skip: "Skip to the exercise",
    loading: "Loading nights…",
    loadFailed: "This level could not be loaded.",
    errScenario: "The file is not a scenario object.",
    errEvents: "The scenario has no events array.",
    errTruth: "The scenario has no truth array.",
    errTeach: "The scenario has no teaching block.",
    errHints: "The teaching block has no hints array.",
    errTechniques: "The teaching block has no techniques array.",
    errLimits: "The scenario has no limits array.",
    errEvent: "An event is missing a text field.",
    errLabel: "An event has a label outside attack_evidence, side_effect and benign.",
    errDuplicate: "Two events share an id, so marks could not be kept apart.",
    errTruthRecord: "A truth record has no technique.",
    errJson: "The scenario file is not valid JSON.",
    errHttp: "The server did not return the scenario file.",
    errStory: "The story chapter is not a story object.",
    errStoryFields: "The story chapter is missing its company or characters.",
    errStoryLocale: "The story chapter is missing an English or Portuguese version.",
    errStoryBriefing: "A story briefing must have three or four lines.",
    errStoryOutcome: "The story chapter is missing an outcome line.",
    errStoryHttp: "The server did not return the story chapter.",
    errStoryJson: "The story chapter is not valid JSON.",
    errNights: "The nights file does not list any levels.",
    errNight: "A listed night does not match a scenario file.",
    errTicket: "The ticket is not a ticket object.",
    errTicketField: "The ticket is missing a field.",
    errTicketAction: "The ticket has an unknown expected action.",
    storySupervisor: "Night supervisor",
    storySysadmin: "Sysadmin",
    startEyebrow: "Night desk · practice range",
    consoleEyebrow: "Operations console",
    chooseNight: "Choose a night",
    startHelp: "Two handovers from the same cold-storage site. Read the log, mark what is hostile, and decide what happens to the ticket.",
    nightsHeading: "Nights",
    nightsCount: "{n} nights",
    startNight: "Start night",
    startKeys: "↑ ↓ choose · Enter start",
    howHeading: "How a night works",
    howOne: "Read the handover and ticket.",
    howTwo: "Mark each log line Attack or Normal.",
    howThree: "Name the technique and write a short note.",
    howFour: "Close, escalate, or ask for more data.",
    gradingHeading: "How it's graded",
    gradingLine: "Four parts: your evidence marks, the technique, the ticket decision, and the note checklist.",
    queueHeading: "Queue",
    allNights: "All nights",
    tabSummary: "Summary",
    tabEvidence: "Evidence",
    tabNote: "Note & decision",
    reviewEvidence: "Review evidence",
    logEyebrow: "Journal slice",
    eventsHeading: "Evidence log",
    logKeys: "j / k move · a / n mark",
    eventsHelp: "Mark each line Attack or Normal. A line left unmarked counts as missed if it was an attack.",
    statusTechnique: "Technique",
    statusNote: "Note",
    statusDecision: "Decision",
    markedOf: "of {total} marked",
    decisionEyebrow: "Analyst write-up",
    decisionHeading: "Note & decision",
    decisionGuideHeading: "Decision guide",
    guideClose: "Use only when the log explains the activity.",
    guideEscalate: "There is hostile evidence worth handing on.",
    guideNeed: "Something is unexplained and this log cannot clear it.",
    caseFileEyebrow: "Case file",
    caseNoteHeading: "Note checklist",
    nightLabel: "Night",
    level: "Night",
    queueStatusNew: "New",
    queueStatusClosed: "Closed as benign",
    queueStatusEscalated: "Escalated",
    queueStatusNeeds: "Needs more data",
    severityLabel: "Severity",
    reportedBy: "Reported by",
    customerStory: "Customer story",
    ticketPrompt: "Read the events and mark each Attack or Normal. Then name the technique you can defend, write a short note with a reason and a next step, and decide what happens to the ticket.",
    techniqueLabel: "Technique",
    chooseTechnique: "Choose a technique",
    nothingVisible: "Nothing visible",
    noteLabel: "Note (max 280 characters)",
    noteCount: "characters",
    noteHelp: "The checklist looks for evidence, a reason, and a next step. It does not judge the quality of the reasoning.",
    closeBenign: "Close as benign",
    escalate: "Escalate",
    needMore: "Need more data",
    verdictLabel: "Marks",
    techniqueResult: "Technique",
    escalationResult: "Decision",
    noteResult: "Note",
    verdictCorrect: "the marks match the evidence",
    verdictNoisy: "all attacks caught, but ordinary lines were marked",
    verdictMissed: "at least one attack was missed",
    verdictPartial: "some attacks were missed",
    verdictNothingVisible: "no attack is visible in the log",
    verdictFalseAlarm: "an attack was marked where there was none",
    correct: "correct",
    incorrect: "incorrect",
    notScored: "not chosen",
    expected: "expected",
    noteEvidence: "mentions a unit or time",
    noteReason: "gives a reason",
    noteNext: "names a next step",
    checkOn: "met",
    checkOff: "missing",
    hintsShow: "Show hints",
    hintsHide: "Hide hints",
    truthHeading: "Truth records",
    debriefHeading: "Debrief",
    limitsHeading: "What this scenario does not show",
    why: "Why it works",
    looksLike: "Looks like",
    falsePositives: "Known false positives",
    noneListed: "None listed",
    rule: "Rule",
    blindSpot: "Blind spot — no rule can see this",
    logNeedDefault: "You would need journald lines for systemd unit starts and timer runs, with the unit name and timestamp kept intact.",
    logNeedBlind: "You would need process-level telemetry that records the executable and its arguments; a unit-start line alone cannot show what wrote the drop-in.",
    logNeedT1543: "You cannot prove it from this log: it shows a description and a user-manager service start, not who wrote the unit. Watch ~/.config/systemd/user and keep unit start/stop lines with the unit name and timestamp, or enable auditd to record file writes and execve. Closing it as benign would be wrong because the service is unexplained, and this log cannot clear it.",
    recall: "Recall",
    precision: "Precision",
    noMarks: "no attack marks",
    noAttacks: "no attacks in level",
    attack: "Attack",
    normal: "Normal",
    markEvent: "Mark event",
    langLabel: "Mudar para português",
    footerPractice: "Practice only on nightshift: the scenario file contains the answer key.",
    rpgEyebrow: "Progress",
    rpgHeading: "Night record",
    rankLabel: "Rank",
    rankUp: "Rank up — {rank}",
    rankNext: "{xp} XP to {rank}",
    rankMax: "Highest rank",
    totalXp: "{xp} XP",
    xpTableCaption: "XP from this assessment",
    xpPart: "Part",
    xpPoints: "XP",
    overEscalation: "over-escalation",
    nightXpTotal: "Night total",
    nightXpGain: "Added to profile",
    noNewXp: "No new XP — this score did not beat your best.",
    skillLabel: "Skills",
    skillLevel: "Level {level}",
    skillNext: "{xp} XP to next level",
    skillMax: "Max level",
  },
  pt: {
    appTitle: "nightshift triage",
    skip: "Ir para o exercício",
    loading: "A carregar as noites…",
    loadFailed: "Não foi possível carregar este nível.",
    errScenario: "O ficheiro não é um objeto de cenário.",
    errEvents: "O cenário não tem um array de eventos.",
    errTruth: "O cenário não tem um array de verdade.",
    errTeach: "O cenário não tem um bloco de ensino.",
    errHints: "O bloco de ensino não tem um array de dicas.",
    errTechniques: "O bloco de ensino não tem um array de técnicas.",
    errLimits: "O cenário não tem um array de limites.",
    errEvent: "Um evento não tem um campo de texto.",
    errLabel: "Um evento tem um rótulo fora de attack_evidence, side_effect e benign.",
    errDuplicate: "Dois eventos partilham um id, pelo que as marcações não podem ser separadas.",
    errTruthRecord: "Um registo de verdade não tem técnica.",
    errJson: "O ficheiro do cenário não é JSON válido.",
    errHttp: "O servidor não devolveu o ficheiro do cenário.",
    errStory: "O capítulo da história não é um objeto de história.",
    errStoryFields: "O capítulo da história não tem empresa ou personagens.",
    errStoryLocale: "O capítulo da história não tem versão em inglês ou português.",
    errStoryBriefing: "Uma apresentação da história tem de ter três ou quatro linhas.",
    errStoryOutcome: "O capítulo da história não tem linha de desfecho.",
    errStoryHttp: "O servidor não devolveu o capítulo da história.",
    errStoryJson: "O capítulo da história não é JSON válido.",
    errNights: "O ficheiro de noites não lista nenhum nível.",
    errNight: "Uma noite listada não corresponde a um ficheiro de cenário.",
    errTicket: "O ticket não é um objeto de ticket.",
    errTicketField: "O ticket não tem um campo obrigatório.",
    errTicketAction: "O ticket tem uma ação esperada desconhecida.",
    storySupervisor: "Supervisora noturna",
    storySysadmin: "Administrador de sistemas",
    startEyebrow: "Mesa da noite · campo de prática",
    consoleEyebrow: "Consola de operações",
    chooseNight: "Escolha uma noite",
    startHelp: "Duas passagens de turno do mesmo armazém frigorífico. Leia o registo, marque o que é hostil e decida o destino do ticket.",
    nightsHeading: "Noites",
    nightsCount: "{n} noites",
    startNight: "Começar a noite",
    startKeys: "↑ ↓ escolher · Enter começar",
    howHeading: "Como funciona uma noite",
    howOne: "Leia a passagem de turno e o ticket.",
    howTwo: "Marque cada linha do registo como Ataque ou Normal.",
    howThree: "Indique a técnica e escreva uma nota curta.",
    howFour: "Feche, escale ou peça mais dados.",
    gradingHeading: "Como é avaliado",
    gradingLine: "Quatro partes: as marcações da evidência, a técnica, a decisão do ticket e a lista da nota.",
    queueHeading: "Fila",
    allNights: "Todas as noites",
    tabSummary: "Resumo",
    tabEvidence: "Evidência",
    tabNote: "Nota e decisão",
    reviewEvidence: "Rever evidência",
    logEyebrow: "Excerto do journal",
    eventsHeading: "Registo de evidência",
    logKeys: "j / k mover · a / n marcar",
    eventsHelp: "Marque cada linha como Ataque ou Normal. Uma linha por marcar conta como falhada se for um ataque.",
    statusTechnique: "Técnica",
    statusNote: "Nota",
    statusDecision: "Decisão",
    markedOf: "de {total} marcadas",
    decisionEyebrow: "Relatório do analista",
    decisionHeading: "Nota e decisão",
    decisionGuideHeading: "Guia de decisão",
    guideClose: "Use apenas quando o registo explica a atividade.",
    guideEscalate: "Há evidência hostil que deve ser entregue.",
    guideNeed: "Algo está inexplicado e este registo não o iliba.",
    caseFileEyebrow: "Processo",
    caseNoteHeading: "Lista da nota",
    nightLabel: "Noite",
    level: "Noite",
    queueStatusNew: "Novo",
    queueStatusClosed: "Fechado como benigno",
    queueStatusEscalated: "Escalado",
    queueStatusNeeds: "Precisa de mais dados",
    severityLabel: "Severidade",
    reportedBy: "Reportado por",
    customerStory: "Relato do cliente",
    ticketPrompt: "Leia os eventos e marque cada um como Ataque ou Normal. Depois indique a técnica que consegue defender, escreva uma nota curta com um motivo e um próximo passo, e decida o destino do ticket.",
    techniqueLabel: "Técnica",
    chooseTechnique: "Escolher uma técnica",
    nothingVisible: "Nada visível",
    noteLabel: "Nota (máximo 280 caracteres)",
    noteCount: "caracteres",
    noteHelp: "A lista procura evidência, um motivo e um próximo passo. Não avalia a qualidade do raciocínio.",
    closeBenign: "Fechar como benigno",
    escalate: "Escalar",
    needMore: "Precisa de mais dados",
    verdictLabel: "Marcações",
    techniqueResult: "Técnica",
    escalationResult: "Decisão",
    noteResult: "Nota",
    verdictCorrect: "as marcações correspondem à evidência",
    verdictNoisy: "todos os ataques apanhados, mas linhas normais foram marcadas",
    verdictMissed: "pelo menos um ataque passou",
    verdictPartial: "alguns ataques passaram",
    verdictNothingVisible: "não há ataque visível no registo",
    verdictFalseAlarm: "foi marcado um ataque onde não havia nenhum",
    correct: "correto",
    incorrect: "incorreto",
    notScored: "não escolhida",
    expected: "esperado",
    noteEvidence: "menciona uma unidade ou hora",
    noteReason: "apresenta um motivo",
    noteNext: "indica um próximo passo",
    checkOn: "cumprido",
    checkOff: "em falta",
    hintsShow: "Mostrar dicas",
    hintsHide: "Esconder dicas",
    truthHeading: "Registos de verdade",
    debriefHeading: "Análise",
    limitsHeading: "O que este cenário não mostra",
    why: "Porque funciona",
    looksLike: "Parece-se com",
    falsePositives: "Falsos positivos conhecidos",
    noneListed: "Nenhum listado",
    rule: "Regra",
    blindSpot: "Ponto cego — nenhuma regra consegue ver isto",
    logNeedDefault: "Precisaria de linhas do journald para inícios de unidades systemd e execuções de timers, com o nome da unidade e o timestamp intactos.",
    logNeedBlind: "Precisaria de telemetria ao nível do processo, que registe o executável e os argumentos; uma linha de início de unidade não mostra quem escreveu o drop-in.",
    logNeedT1543: "Não consegue provar isto a partir deste registo: ele mostra uma descrição e o arranque de um serviço do gestor de utilizador, não quem escreveu a unidade. Vigia ~/.config/systemd/user e guarda as linhas de início/paragem com o nome da unidade e o timestamp, ou ativa o auditd para registar escritas e execve. Fechar como benigno seria errado porque o serviço está inexplicado e este registo não o iliba.",
    recall: "Recall",
    precision: "Precision",
    noMarks: "sem marcações de ataque",
    noAttacks: "sem ataques no nível",
    attack: "Ataque",
    normal: "Normal",
    markEvent: "Marcar evento",
    langLabel: "Switch to English",
    footerPractice: "Apenas prática no nightshift: o ficheiro do cenário contém a chave de respostas.",
    rpgEyebrow: "Progresso",
    rpgHeading: "Registo da noite",
    rankLabel: "Posto",
    rankUp: "Subiste de posto — {rank}",
    rankNext: "{xp} XP para {rank}",
    rankMax: "Posto máximo",
    totalXp: "{xp} XP",
    xpTableCaption: "XP desta avaliação",
    xpPart: "Parte",
    xpPoints: "XP",
    overEscalation: "escalonamento excessivo",
    nightXpTotal: "Total da noite",
    nightXpGain: "Adicionado ao perfil",
    noNewXp: "Sem XP novo — esta pontuação não superou o teu melhor.",
    skillLabel: "Competências",
    skillLevel: "Nível {level}",
    skillNext: "{xp} XP para o nível seguinte",
    skillMax: "Nível máximo",
  },
};

const state = {
  lang: "en",
  level: null,
  scenario: null,
  story: null,
  ticket: null,
  statuses: {},
  nights: [],
  selectedNight: null,
  marks: {},
  technique: "",
  note: "",
  result: null,
  assessment: null,
  profile: null,
  lastAction: null,
  tab: "summary",
  view: "workspace",
  evidenceIndex: 0,
  hintsOpen: false,
};

const $ = (id) => document.getElementById(id);
const SVG_NS = "http://www.w3.org/2000/svg";

function t(key) {
  return UI[state.lang][key] ?? UI.en[key] ?? key;
}

function fail(code) {
  throw new Error(code);
}

function textNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgNode(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const paths = {
    frost: ["M12 2v20", "M4 6l16 12", "M20 6L4 18", "M8 4l4 3 4-3", "M8 20l4-3 4 3"],
    clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 7v5l3 2"],
    arrow: ["M5 12h14", "m13 6 6 6-6 6"],
    "arrow-left": ["M19 12H5", "m11 18-6-6 6-6"],
    moon: ["M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"],
    scale: ["M12 3v18", "M5 7h14", "M5 7 2.5 14h5L5 7Z", "M19 7l-2.5 7h5L19 7Z"],
    ticket: ["M4 5h16v5a3 3 0 0 0 0 6v3H4v-3a3 3 0 0 0 0-6V5Z", "M9 5v14"],
    file: ["M6 3h8l4 4v14H6V3Z", "M14 3v5h5", "M9 13h6", "M9 17h6"],
    list: ["M8 6h12", "M8 12h12", "M8 18h12", "M4 6h.01", "M4 12h.01", "M4 18h.01"],
    pen: ["m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z", "m13 8 3 3"],
    check: ["m4 12 5 5L20 6"],
    x: ["m6 6 12 12", "M18 6 6 18"],
    alert: ["M12 3 2.5 20h19L12 3Z", "M12 9v5", "M12 17h.01"],
  }[name] ?? [];
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

function iconSpan(name, className = "icon") {
  const span = textNode("span", className);
  span.setAttribute("aria-hidden", "true");
  span.append(svgNode(name));
  return span;
}

function paintIcons(root = document) {
  for (const holder of root.querySelectorAll("[data-icon]")) {
    if (holder.querySelector("svg")) continue;
    holder.append(svgNode(holder.dataset.icon));
  }
}

function severityIcon(severity) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 12 12");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const shape = document.createElementNS(SVG_NS, "path");
  const level = String(severity).toLowerCase();
  if (level === "high" || level === "critical") {
    shape.setAttribute("d", "M6 1.5 11 10.5H1L6 1.5Z");
  } else if (level === "low") {
    shape.setAttribute("d", "M2.5 2.5h7v7h-7z");
  } else {
    shape.setAttribute("d", "M6 1.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z");
  }
  svg.append(shape);
  return svg;
}

function severityChip(severity) {
  const chip = textNode("span", "severity-chip");
  chip.append(severityIcon(severity), document.createTextNode(String(severity)));
  return chip;
}

function statusClass(status) {
  return `status-text status-${status}`;
}

function statusLabel(status) {
  const key = {
    [TICKET_STATUS.new]: "queueStatusNew",
    [TICKET_STATUS.closed]: "queueStatusClosed",
    [TICKET_STATUS.escalated]: "queueStatusEscalated",
    [TICKET_STATUS.needs_data]: "queueStatusNeeds",
  }[status] ?? "queueStatusNew";
  return t(key);
}

function statusNode(status) {
  const node = textNode("span", statusClass(status));
  const dot = textNode("span", "status-dot");
  dot.setAttribute("aria-hidden", "true");
  node.append(dot, document.createTextNode(statusLabel(status)));
  return node;
}

function actionText(action) {
  if (action === "close_benign") return t("closeBenign");
  if (action === "escalate") return t("escalate");
  if (action === "need_more_data") return t("needMore");
  return t("notScored");
}

function techniqueName(code) {
  if (!code) return "—";
  if (code === "nothing") return t("nothingVisible");
  return GAME_TECHNIQUES.find((entry) => entry.technique === code)?.name ?? code;
}

function validate(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) fail("errScenario");
  if (!Array.isArray(data.events)) fail("errEvents");
  if (!Array.isArray(data.truth)) fail("errTruth");
  if (!data.teach || typeof data.teach !== "object") fail("errTeach");
  if (typeof data.teach.title !== "string" || typeof data.teach.prompt !== "string") fail("errTeach");
  if (!Array.isArray(data.teach.hints)) fail("errHints");
  if (!Array.isArray(data.teach.techniques)) fail("errTechniques");
  if (!Array.isArray(data.limits)) fail("errLimits");

  const ids = new Set();
  for (const event of data.events) {
    if (!event || typeof event !== "object") fail("errEvent");
    for (const key of ["id", "ts", "source", "message"]) {
      if (typeof event[key] !== "string") fail("errEvent");
    }
    if (!LABELS.includes(event.label)) fail("errLabel");
    if (ids.has(event.id)) fail("errDuplicate");
    ids.add(event.id);
  }
  for (const record of data.truth) {
    if (!record || typeof record !== "object" || typeof record.technique !== "string") {
      fail("errTruthRecord");
    }
  }
  if (data.ticket !== undefined) validateTicket(data.ticket);
  return data;
}

function validateNights(data) {
  if (!data || !Array.isArray(data.nights) || !data.nights.length) fail("errNights");
  const levels = [];
  for (const level of data.nights) {
    if (!Number.isInteger(level) || level < 1 || levels.includes(level)) fail("errNights");
    levels.push(level);
  }
  return levels;
}

function applyStatic() {
  document.documentElement.lang = state.lang === "pt" ? "pt" : "en";
  const toggle = $("lang-toggle");
  toggle.textContent = state.lang === "en" ? "PT" : "EN";
  toggle.setAttribute("aria-label", t("langLabel"));
  toggle.setAttribute("lang", state.lang === "en" ? "pt" : "en");
  for (const node of document.querySelectorAll("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n);
  }
  $("load-note").textContent = t("loading");
  updateHintsButton();
}

function setCompany() {
  const company = state.story?.company ?? "Tallow Lane Cold Storage";
  $("company-name").textContent = company;
}

function showError(detail) {
  const box = $("error");
  box.replaceChildren();
  const title = textNode("p", "error-title", t("loadFailed"));
  const body = textNode("p", "", detail);
  box.append(title, body);
  box.hidden = false;
  $("load-note").hidden = true;
  $("start-view").hidden = true;
  $("console-view").hidden = true;
}

function renderNightList() {
  const list = $("night-list");
  list.replaceChildren();
  list.setAttribute("aria-label", t("nightsHeading"));
  for (const night of state.nights) {
    const item = document.createElement("li");
    const button = textNode("button", "night-card");
    button.type = "button";
    button.dataset.level = String(night.level);
    button.setAttribute("aria-pressed", String(state.selectedNight === night.level));
    button.append(
      textNode("span", "night-number", `${t("nightLabel")} ${night.level}`),
      textNode("span", "night-title", night.ticket.title),
    );
    const meta = textNode("span", "night-meta");
    meta.append(severityChip(night.ticket.severity),
                statusNode(statusFor(state.statuses, night.level)));
    button.append(meta);
    button.addEventListener("click", () => selectNight(night.level, false));
    item.append(button);
    list.append(item);
  }
  $("night-count").textContent = t("nightsCount").replace("{n}", String(state.nights.length));
}

function updateNightSelection(focus = false) {
  for (const button of $("night-list").querySelectorAll(".night-card")) {
    const selected = Number(button.dataset.level) === state.selectedNight;
    button.setAttribute("aria-pressed", String(selected));
    if (selected && focus) button.focus();
  }
}

function selectNight(level, focus = true) {
  if (!state.nights.some((night) => night.level === level)) return;
  state.selectedNight = level;
  updateNightSelection(focus);
}

function renderStart() {
  renderNightList();
  $("start-view").hidden = false;
  $("console-view").hidden = true;
  document.title = `${t("chooseNight")} — ${t("appTitle")}`;
}

function renderQueue() {
  const card = $("queue-card");
  card.replaceChildren();
  if (!state.ticket) return;
  const status = statusFor(state.statuses, state.level);
  card.append(textNode("p", "queue-title", state.ticket.title));
  const meta = textNode("div", "queue-meta");
  meta.append(severityChip(state.ticket.severity), statusNode(status));
  card.append(meta);
  if (state.ticket.reported_by) {
    card.append(textNode("p", "queue-reporter",
      `${t("reportedBy")} ${state.ticket.reported_by}`));
  }
}

function renderTicketSummary() {
  const box = $("ticket-summary");
  box.replaceChildren();
  if (!state.ticket) return;
  $("summary-severity").replaceChildren(severityChip(state.ticket.severity));
  const dl = document.createElement("dl");
  const add = (label, value) => {
    if (!value) return;
    dl.append(textNode("dt", "", label), textNode("dd", "", value));
  };
  add(t("reportedBy"), state.ticket.reported_by);
  add(t("customerStory"), state.ticket.customer_story);
  box.append(dl);
}

function renderSummary() {
  const { scenario } = state;
  $("level").textContent = `${t("nightLabel")} ${state.level}`;
  $("briefing-title").textContent = scenario.teach.title;
  $("prompt").textContent = t("ticketPrompt");
  renderTicketSummary();

  const hints = $("hints");
  hints.replaceChildren();
  for (const hint of scenario.teach.hints) {
    hints.append(textNode("li", "", typeof hint === "string" ? hint : String(hint)));
  }
  hints.hidden = !state.hintsOpen;
  updateHintsButton();
  renderStoryBriefing();
}

function storyLocale() {
  return state.story?.[state.lang] ?? state.story?.en ?? null;
}

function renderStoryBriefing() {
  const box = $("story-briefing");
  const locale = storyLocale();
  if (!state.story || !locale) {
    box.hidden = true;
    return;
  }
  const clock = storyClock(state.scenario);
  box.replaceChildren();
  box.append(textNode("h3", "story-title", fillStory(locale.title, clock)));

  const quote = document.createElement("blockquote");
  quote.className = "story-quote";
  const lines = document.createElement("div");
  for (const line of locale.briefing) {
    lines.append(textNode("p", "story-line", fillStory(line, clock)));
  }
  quote.append(lines, textNode("footer", "story-speaker",
    `${state.story.supervisor} · ${t("storySupervisor")}`));
  box.append(quote);
  box.append(textNode("p", "story-sysadmin",
    `${state.story.sysadmin} (${t("storySysadmin")}): ${locale.sysadmin}`));
  box.hidden = false;
}

function updateHintsButton() {
  const button = $("hints-toggle");
  if (!button) return;
  button.textContent = state.hintsOpen ? t("hintsHide") : t("hintsShow");
  button.setAttribute("aria-expanded", String(state.hintsOpen));
}

function markButton(event, index, value) {
  const button = textNode("button", "mark-btn", value === "attack" ? t("attack") : t("normal"));
  button.type = "button";
  button.dataset.mark = value;
  button.setAttribute("aria-pressed", String(state.marks[event.id] === (value === "attack")));
  button.setAttribute("aria-label",
    `${t("markEvent")} ${index + 1}: ${value === "attack" ? t("attack") : t("normal")}`);
  button.addEventListener("click", () => {
    setMark(index, value);
    selectEvidence(index, false);
  });
  return button;
}

function renderEvents() {
  const list = $("events");
  list.replaceChildren();
  list.setAttribute("aria-label", t("eventsHeading"));
  state.scenario.events.forEach((event, index) => {
    const item = document.createElement("li");
    item.className = "log-row";
    item.dataset.index = String(index);
    item.tabIndex = index === state.evidenceIndex ? 0 : -1;
    item.setAttribute("aria-current", String(index === state.evidenceIndex));
    item.addEventListener("click", () => selectEvidence(index, false));

    const line = textNode("span", "log-line", String(index + 1).padStart(2, "0"));
    const time = textNode("time", "log-time", utcClock(event.ts));
    time.dateTime = event.ts;
    const unit = event.unit || event.source;
    const mark = textNode("span", "log-mark");
    mark.append(markButton(event, index, "attack"), markButton(event, index, "normal"));

    item.append(line, time, textNode("span", "log-unit", unit),
                textNode("span", "log-message", event.message), mark);
    list.append(item);
  });
}

function selectEvidence(index, focus = true) {
  const total = state.scenario?.events.length ?? 0;
  if (!total) return;
  state.evidenceIndex = Math.max(0, Math.min(index, total - 1));
  for (const row of $("events").querySelectorAll(".log-row")) {
    const selected = Number(row.dataset.index) === state.evidenceIndex;
    row.setAttribute("aria-current", String(selected));
    row.tabIndex = selected ? 0 : -1;
    if (selected) {
      if (focus) {
        row.focus({ preventScroll: true });
        row.scrollIntoView({ block: "nearest" });
      }
    }
  }
}

function updateRowMark(index) {
  const event = state.scenario.events[index];
  const row = $("events").querySelector(`[data-index="${index}"]`);
  if (!event || !row) return;
  for (const button of row.querySelectorAll(".mark-btn")) {
    const value = button.dataset.mark;
    button.setAttribute("aria-pressed", String(state.marks[event.id] === (value === "attack")));
  }
}

function setMark(index, value) {
  const event = state.scenario?.events[index];
  if (!event) return;
  state.marks[event.id] = value === "attack";
  updateRowMark(index);
  updateStatusBar();
}

function renderControls() {
  const select = $("technique");
  select.replaceChildren();
  const placeholder = textNode("option", "", t("chooseTechnique"));
  placeholder.value = "";
  select.append(placeholder);
  for (const technique of GAME_TECHNIQUES) {
    const option = textNode("option", "", `${technique.name} (${technique.technique})`);
    option.value = technique.technique;
    select.append(option);
  }
  const nothing = textNode("option", "", t("nothingVisible"));
  nothing.value = "nothing";
  select.append(nothing);
  select.value = state.technique;

  $("note").value = state.note;
  $("note-count").textContent = `${state.note.length} / 280 ${t("noteCount")}`;
  renderNoteChecks();
}

function renderNoteChecks() {
  const checks = noteChecklist(state.note, state.scenario?.events ?? [], state.lang);
  const items = [
    [checks.mentionsEvidence, t("noteEvidence")],
    [checks.hasReason, t("noteReason")],
    [checks.hasNextStep, t("noteNext")],
  ];
  const list = $("note-checks");
  list.replaceChildren();
  for (const [met, label] of items) {
    const item = textNode("li", met ? "met" : "", label);
    item.prepend(iconSpan(met ? "check" : "x"));
    list.append(item);
  }
}

function updateStatusBar() {
  if (!state.scenario) return;
  const marked = Object.keys(state.marks).length;
  $("marked-count").textContent = String(marked);
  $("marked-label").textContent = t("markedOf").replace("{total}",
    String(state.scenario.events.length));
  $("status-technique").textContent = state.technique
    ? techniqueName(state.technique)
    : "—";
  $("status-note").textContent = String(state.note.length);
  $("status-decision").textContent = state.lastAction
    ? actionText(state.lastAction)
    : "—";
}

function setTab(tab, focus = false) {
  const tabs = ["summary", "evidence", "note"];
  if (!tabs.includes(tab)) tab = "summary";
  state.tab = tab;
  state.view = "workspace";
  $("casefile").hidden = true;
  document.querySelector(".tabbar").hidden = false;
  for (const button of document.querySelectorAll(".tab")) {
    const selected = button.dataset.tab === tab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected && focus) button.focus();
  }
  for (const panel of ["summary", "evidence", "note"]) {
    $(`panel-${panel}`).hidden = panel !== tab;
  }
  if (tab === "evidence") updateStatusBar();
}

function metric(label, value, detail) {
  const wrap = document.createElement("dl");
  wrap.className = "metric";
  wrap.append(textNode("dt", "", label));
  const dd = textNode("dd", "", value);
  if (detail) dd.append(textNode("small", "", detail));
  wrap.append(dd);
  return wrap;
}

function verdictBadge(label) {
  const key = {
    correct: "verdictCorrect",
    noisy: "verdictNoisy",
    missed: "verdictMissed",
    partial: "verdictPartial",
    nothing_visible: "verdictNothingVisible",
    false_alarm: "verdictFalseAlarm",
  }[label] ?? "verdictMissed";
  const badge = textNode("span", "verdict-badge");
  badge.append(iconSpan(label === "correct" ? "check" : "alert", "icon"), t(key));
  return badge;
}

function rpgLabel(record) {
  const lang = state.lang === "pt" ? "pt" : "en";
  return record?.[lang] ?? record?.en ?? "";
}

function renderRpg() {
  const profile = state.profile;
  const panel = $("rpg-panel");
  if (!profile?.lastNight) {
    panel.hidden = true;
    return;
  }

  const last = profile.lastNight;
  const rank = rankFor(profile.xp);
  panel.hidden = false;
  $("rank-name").textContent = rpgLabel(rank);
  $("rank-xp").textContent = t("totalXp").replace("{xp}", String(profile.xp));
  if (rank.nextXp === null) {
    $("rank-next").textContent = t("rankMax");
  } else {
    $("rank-next").textContent = t("rankNext")
      .replace("{xp}", String(rank.nextXp - profile.xp))
      .replace("{rank}", rpgLabel(rankFor(rank.nextXp)));
  }

  const banner = $("rank-banner");
  if (last.rankUp) {
    banner.textContent = t("rankUp").replace("{rank}", rpgLabel(last.rankAfter));
    banner.hidden = false;
  } else {
    banner.textContent = "";
    banner.hidden = true;
  }

  $("xp-caption").textContent = t("xpTableCaption");
  const breakdown = $("xp-breakdown");
  breakdown.replaceChildren();
  for (const entry of last.breakdown) {
    const row = document.createElement("tr");
    if (entry.penalty) row.className = "penalty";
    else if (entry.points === 0) row.className = "zero";
    const label = entry.penalty
      ? `${rpgLabel(entry)} · ${t("overEscalation")}`
      : rpgLabel(entry);
    const head = textNode("th", "", label);
    head.scope = "row";
    row.append(head, textNode("td", "", String(entry.points)));
    breakdown.append(row);
  }
  $("xp-night-total").textContent = String(last.total);
  $("xp-gain").textContent = last.gain > 0 ? `+${last.gain}` : "0";
  const replay = $("xp-replay");
  replay.hidden = last.gain > 0;
  replay.textContent = last.gain > 0 ? "" : t("noNewXp");

  const levels = skillLevels(profile);
  const bars = $("skill-bars");
  bars.replaceChildren();
  for (const skill of RULES.skills) {
    const info = levels[skill.id];
    const item = document.createElement("li");
    item.className = "skill-row";
    const head = document.createElement("div");
    head.className = "skill-head";
    const levelText = t("skillLevel").replace("{level}", String(info.level));
    const detail = info.nextXp === null
      ? t("skillMax")
      : t("skillNext").replace("{xp}", String(info.toNext));
    head.append(
      textNode("span", "skill-name", rpgLabel(skill)),
      textNode("span", "skill-level", `${levelText} · ${detail}`),
    );

    const meter = document.createElement("meter");
    meter.min = "0";
    meter.max = String(info.progressMax);
    meter.value = String(info.progress);
    const meterLabel = `${rpgLabel(skill)}: ${levelText}, ${detail}`;
    meter.setAttribute("aria-label", meterLabel);
    item.append(head, meter);
    bars.append(item);
  }
}

function renderCasefile() {
  if (!state.assessment) return;
  const a = state.assessment;
  const ticket = state.ticket;
  $("casefile-title").textContent = ticket.title;
  $("casefile-verdict").replaceChildren(verdictBadge(a.verdict.label));

  const expectedTechnique = a.technique.expected === "nothing"
    ? t("nothingVisible") : a.technique.expected;
  const selectedTechnique = state.technique ? techniqueName(state.technique) : t("notScored");
  const expectedAction = a.escalation.expected ? actionText(a.escalation.expected) : "—";
  const decisionCheck = a.escalation.correct === null
    ? t("notScored")
    : t(a.escalation.correct ? "correct" : "incorrect");
  const recall = percent(a.result.recall) ?? t("noAttacks");
  const precision = percent(a.result.precision) ?? t("noMarks");

  $("casefile-metrics").replaceChildren(
    metric(t("verdictLabel"), t({
      correct: "verdictCorrect",
      noisy: "verdictNoisy",
      missed: "verdictMissed",
      partial: "verdictPartial",
      nothing_visible: "verdictNothingVisible",
      false_alarm: "verdictFalseAlarm",
    }[a.verdict.label] ?? "verdictMissed")),
    metric(t("techniqueResult"), selectedTechnique,
      `${t(a.technique.correct ? "correct" : "incorrect")} · ${t("expected")} ${expectedTechnique}`),
    metric(t("escalationResult"), actionText(state.lastAction),
      `${decisionCheck} · ${t("expected")} ${expectedAction}`),
    metric(t("recall"), recall),
    metric(t("precision"), precision),
  );
  renderRpg();

  const noteList = $("casefile-note");
  noteList.replaceChildren();
  for (const [met, label] of [
    [a.note.mentionsEvidence, t("noteEvidence")],
    [a.note.hasReason, t("noteReason")],
    [a.note.hasNextStep, t("noteNext")],
  ]) {
    const item = textNode("li", met ? "met" : "", label);
    item.prepend(iconSpan(met ? "check" : "x"));
    noteList.append(item);
  }

  const truth = $("truth");
  truth.replaceChildren();
  for (const record of state.scenario.truth) {
    const parts = [record.technique];
    if (record.variant) parts.push(record.variant);
    truth.append(textNode("li", "", parts.join(" · ")));
  }

  const limits = $("limits");
  limits.replaceChildren();
  for (const limit of state.scenario.limits) {
    limits.append(textNode("li", "", typeof limit === "string" ? limit : String(limit)));
  }

  const outcome = $("story-outcome");
  const locale = storyLocale();
  if (locale) {
    outcome.textContent = `${state.story.supervisor}: ${locale.outcomes[
      storyOutcome(state.result, ticket.expected_action ?? null)]}`;
    outcome.hidden = false;
  } else {
    outcome.hidden = true;
  }

  renderTechniques();
  $("casefile").hidden = false;
  document.querySelector(".tabbar").hidden = true;
  for (const panel of ["summary", "evidence", "note"]) $(`panel-${panel}`).hidden = true;
  state.view = "casefile";
  document.title = `${t("caseFileEyebrow")} — ${ticket.title}`;
}

function techniqueCard(technique) {
  const card = document.createElement("article");
  card.className = "card";

  const heading = textNode("h4", "", technique.name ?? technique.technique);
  heading.append(document.createTextNode(" "), textNode("span", "tag", technique.technique));
  card.append(heading);

  const why = textNode("p");
  why.append(textNode("strong", "", `${t("why")}: `),
             document.createTextNode(technique.why ?? ""));
  card.append(why);

  card.append(textNode("h5", "", t("looksLike")));
  const looks = document.createElement("ul");
  for (const line of technique.looks_like ?? []) looks.append(textNode("li", "", line));
  card.append(looks);

  card.append(textNode("h5", "", t("falsePositives")));
  const falsePositives = technique.false_positives ?? [];
  if (falsePositives.length) {
    const list = document.createElement("ul");
    for (const line of falsePositives) list.append(textNode("li", "", line));
    card.append(list);
  } else {
    card.append(textNode("p", "", t("noneListed")));
  }

  const rule = textNode("p", "rule-line");
  if (technique.rule_id) {
    rule.append(textNode("strong", "", `${t("rule")}: `),
               document.createTextNode(technique.rule_id));
  } else {
    rule.textContent = t("blindSpot");
  }
  card.append(rule);

  const need = technique.technique === "T1543.002"
    ? t("logNeedT1543")
    : `${t("logNeedDefault")} ${technique.blind_spot ? t("logNeedBlind") : ""}`.trim();
  card.append(textNode("p", "log-need", need));
  return card;
}

function renderTechniques() {
  const box = $("techniques");
  box.replaceChildren();
  for (const technique of state.scenario.teach.techniques) {
    box.append(techniqueCard(technique));
  }
}

function renderConsole() {
  const night = state.nights.find((entry) => entry.level === state.level);
  if (!night) return;
  state.scenario = night.scenario;
  state.ticket = night.ticket;
  setCompany();
  $("console-title").textContent = state.ticket.title;
  $("console-night").textContent = `${t("nightLabel")} ${state.level}`;
  $("start-view").hidden = true;
  $("console-view").hidden = false;
  renderQueue();
  renderSummary();
  renderEvents();
  renderControls();
  updateStatusBar();
  setTab(state.tab, false);
  document.title = `${state.ticket.title} — ${t("appTitle")}`;
}

function startNight(level, tab = "summary") {
  const night = state.nights.find((entry) => entry.level === level);
  if (!night) return;
  state.level = level;
  state.selectedNight = level;
  state.scenario = night.scenario;
  state.ticket = night.ticket;
  state.statuses[String(level)] = TICKET_STATUS.new;
  state.marks = {};
  state.technique = "";
  state.note = "";
  state.result = null;
  state.assessment = null;
  state.lastAction = null;
  state.tab = ["summary", "evidence", "note"].includes(tab) ? tab : "summary";
  state.view = "workspace";
  state.evidenceIndex = 0;
  state.hintsOpen = false;
  renderConsole();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function showStart() {
  state.view = "workspace";
  state.tab = "summary";
  renderStart();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function decide(action) {
  if (!state.scenario || !TICKET_ACTIONS.includes(action)) return;
  state.technique = $("technique").value;
  state.note = $("note").value.slice(0, 280);
  state.lastAction = action;
  state.assessment = assessTicket(state.scenario, state.marks, state.technique,
                                  state.note, action);
  state.result = state.assessment.result;
  state.profile = applyNight(state.profile ?? emptyProfile(), state.level, state.assessment);
  setProfile(state.profile);
  state.statuses[String(state.level)] = statusAfterAction(action);
  renderQueue();
  updateStatusBar();
  renderCasefile();
  $("casefile-title").setAttribute("tabindex", "-1");
  $("casefile-title").focus();
}

async function fetchJson(url, httpCode, jsonCode) {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(httpCode);
  }
  if (!response.ok) throw new Error(httpCode);
  try {
    return await response.json();
  } catch (error) {
    throw new Error(jsonCode);
  }
}

async function boot() {
  applyStatic();
  paintIcons();
  state.profile = getProfile() ?? emptyProfile();
  setProfile(state.profile);
  try {
    const story = validateStory(await fetchJson("story/chapter-1.json",
      "errStoryHttp", "errStoryJson"));
    state.story = story;
    setCompany();

    const levels = validateNights(await fetchJson("scenarios/nights.json",
      "errHttp", "errJson"));
    const nights = await Promise.all(levels.map(async (level) => {
      const scenario = validate(await fetchJson(`scenarios/level-${level}.json`,
        "errHttp", "errJson"));
      const ticket = ticketOf(scenario);
      return { level, scenario, ticket };
    }));
    if (nights.length !== levels.length) fail("errNight");

    state.nights = nights;
    state.statuses = initialStatuses(levels);
    state.selectedNight = levels[0];
    $("load-note").hidden = true;
    $("error").hidden = true;
    renderStart();

    const params = new URLSearchParams(window.location.search);
    const requested = Number(params.get("level"));
    if (Number.isInteger(requested) && levels.includes(requested)) {
      startNight(requested, params.get("tab") ?? "summary");
    }
  } catch (error) {
    const code = error?.message;
    showError(UI[state.lang][code] ? t(code) : String(code ?? t("loadFailed")));
  }
}

$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "pt" : "en";
  applyStatic();
  setCompany();
  if (!$("start-view").hidden) renderStart();
  if (!$("console-view").hidden) {
    renderQueue();
    renderSummary();
    renderEvents();
    renderControls();
    updateStatusBar();
    if (state.view === "casefile" && state.assessment) {
      renderCasefile();
    } else {
      setTab(state.tab, false);
    }
  }
});

$("start-button").addEventListener("click", () => {
  if (state.selectedNight !== null) startNight(state.selectedNight);
});

$("hints-toggle").addEventListener("click", () => {
  state.hintsOpen = !state.hintsOpen;
  $("hints").hidden = !state.hintsOpen;
  updateHintsButton();
});

$("jump-evidence").addEventListener("click", () => setTab("evidence", true));
$("review-evidence").addEventListener("click", () => setTab("evidence", true));
$("back-to-nights").addEventListener("click", showStart);
$("new-night").addEventListener("click", showStart);

$("technique").addEventListener("change", () => {
  state.technique = $("technique").value;
  updateStatusBar();
});

$("note").addEventListener("input", () => {
  state.note = $("note").value.slice(0, 280);
  $("note-count").textContent = `${state.note.length} / 280 ${t("noteCount")}`;
  renderNoteChecks();
  updateStatusBar();
});

for (const button of document.querySelectorAll("[data-action]")) {
  button.addEventListener("click", () => decide(button.dataset.action));
}

for (const button of document.querySelectorAll(".tab")) {
  button.addEventListener("click", () => setTab(button.dataset.tab, false));
  button.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll(".tab")];
    const index = tabs.indexOf(button);
    const next = tabTarget(index, event.key, tabs.length);
    setTab(tabs[next].dataset.tab, true);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  const isField = target instanceof Element
    && target.closest("input, textarea, select, [contenteditable='true']");

  if (!$("start-view").hidden) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (isField) return;
      event.preventDefault();
      const index = state.nights.findIndex((night) => night.level === state.selectedNight);
      const next = nextIndex(index < 0 ? 0 : index, event.key, state.nights.length);
      selectNight(state.nights[next].level, true);
      return;
    }
    if (event.key === "Enter" && target instanceof Element
        && target.closest(".night-card")) {
      event.preventDefault();
      startNight(state.selectedNight);
      return;
    }
    if (event.key === "Enter" && target === document.body) {
      event.preventDefault();
      startNight(state.selectedNight);
    }
    return;
  }

  if ($("console-view").hidden) return;

  if (event.key === "Escape") {
    event.preventDefault();
    showStart();
    return;
  }

  if (state.view !== "workspace" || state.tab !== "evidence" || isField) return;
  if (event.key === "j" || event.key === "k" || event.key === "ArrowDown"
      || event.key === "ArrowUp" || event.key === "Home" || event.key === "End") {
    event.preventDefault();
    selectEvidence(evidenceTarget(state.evidenceIndex, event.key,
      state.scenario.events.length));
    return;
  }
  const mark = markForKey(event.key);
  if (mark) {
    event.preventDefault();
    setMark(state.evidenceIndex, mark);
  }
});

boot();
