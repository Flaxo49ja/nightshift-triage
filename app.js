import {
  GAME_TECHNIQUES, LABELS, TICKET_ACTIONS, assessTicket, percent, score, ticketOf,
  validateTicket,
} from "./scoring.js";
import { playResultEffects, refreshEffectText } from "./effects.js";
import { fillStory, storyClock, storyOutcome, utcClock, validateStory } from "./story.js";

const UI = {
  en: {
    appTitle: "nightshift triage",
    skip: "Skip to the exercise",
    loading: "Loading level…",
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
    errTicket: "The ticket is not a ticket object.",
    errTicketField: "The ticket is missing a field.",
    errTicketAction: "The ticket has an unknown expected action.",
    storySupervisor: "Night supervisor",
    storySysadmin: "Sysadmin",
    noticeHeading: "Practice, not a blind test",
    disclosure: "The answer key is inside the scenario file, so this is practice, not a blind test.",
    level: "Level",
    queueHeading: "Ticket queue",
    queueHelp: "One ticket from the night shift. Open it, work the evidence, and decide what happens next.",
    queueOpen: "Open ticket",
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
    noteHelp: "The note checklist looks for evidence, a reason and a next step. It does not judge the quality of the reasoning.",
    closeBenign: "Close as benign",
    escalate: "Escalate",
    needMore: "Need more data",
    backToQueue: "Back to queue",
    decisionHeading: "Ticket decision",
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
    notScored: "not scored",
    expected: "expected",
    noteEvidence: "mentions a unit or time",
    noteReason: "gives a reason",
    noteNext: "names a next step",
    checkOn: "met",
    checkOff: "missing",
    hintsShow: "Show hints",
    hintsHide: "Hide hints",
    eventsHeading: "Events",
    eventsHelp: "For each line choose Attack or Normal. A line you leave unmarked counts as missed if it was an attack.",
    markEvent: "Mark event",
    submit: "Submit",
    resultHeading: "Result",
    resultLabel: "Your result, as plain text",
    tableCaption: "Every event, your mark, and how it counted",
    colEvent: "Event",
    colMark: "You marked",
    colTruth: "Truth",
    colCounted: "Counted",
    attack: "Attack",
    normal: "Normal",
    unmarked: "Unmarked",
    countedBoth: "counted (recall and precision)",
    countedRecall: "counted (recall; missed)",
    countedPrecision: "counted (precision; false positive)",
    notCounted: "not counted",
    neutral: "neutral — the injector's own reload",
    debriefHeading: "Debrief",
    techniquesHeading: "Techniques",
    truthHeading: "Truth records",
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
    recall: "recall",
    precision: "precision",
    noMarks: "no attack marks",
    noAttacks: "no attacks in level",
    fxReduced: "Motion is reduced, so here is the feedback instead:",
    fxPerfect: "All correct — confetti.",
    fxHit: "hit flash",
    fxPoof: "poof",
    fxBreach: "breach",
    fxConfetti: "confetti",
    fxNone: "No scored rows to animate.",
    langLabel: "Mudar para português",
    footerPractice: "Practice range built on",
    footerSource: "No storage, no tracking, no network calls beyond the scenario and story files.",
  },
  pt: {
    appTitle: "nightshift triage",
    skip: "Ir para o exercício",
    loading: "A carregar o nível…",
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
    storySupervisor: "Supervisora noturna",
    storySysadmin: "Administrador de sistemas",
    errTicket: "O ticket não é um objeto de ticket.",
    errTicketField: "O ticket não tem um campo obrigatório.",
    errTicketAction: "O ticket tem uma ação esperada desconhecida.",
    noticeHeading: "Prática, não um teste cego",
    disclosure: "A chave de respostas está dentro do ficheiro do cenário, por isso isto é prática, não um teste cego.",
    level: "Nível",
    queueHeading: "Fila de tickets",
    queueHelp: "Um ticket do turno da noite. Abra-o, trabalhe a evidência e decida o que acontece a seguir.",
    queueOpen: "Abrir ticket",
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
    noteHelp: "A lista da nota procura evidência, um motivo e um próximo passo. Não avalia a qualidade do raciocínio.",
    closeBenign: "Fechar como benigno",
    escalate: "Escalar",
    needMore: "Precisa de mais dados",
    backToQueue: "Voltar à fila",
    decisionHeading: "Decisão do ticket",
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
    notScored: "não avaliado",
    expected: "esperado",
    noteEvidence: "menciona uma unidade ou hora",
    noteReason: "apresenta um motivo",
    noteNext: "indica um próximo passo",
    checkOn: "cumprido",
    checkOff: "em falta",
    hintsShow: "Mostrar dicas",
    hintsHide: "Esconder dicas",
    eventsHeading: "Eventos",
    eventsHelp: "Para cada linha escolha Ataque ou Normal. Uma linha por marcar conta como falhada se for um ataque.",
    markEvent: "Marcar evento",
    submit: "Submeter",
    resultHeading: "Resultado",
    resultLabel: "O seu resultado, em texto simples",
    tableCaption: "Todos os eventos, a sua marcação e como contaram",
    colEvent: "Evento",
    colMark: "Marcou",
    colTruth: "Verdade",
    colCounted: "Contou",
    attack: "Ataque",
    normal: "Normal",
    unmarked: "Por marcar",
    countedBoth: "contou (recall e precision)",
    countedRecall: "contou (recall; falhado)",
    countedPrecision: "contou (precision; falso positivo)",
    notCounted: "não contou",
    neutral: "neutro — recarregamento do próprio injetor",
    debriefHeading: "Análise",
    techniquesHeading: "Técnicas",
    truthHeading: "Registos de verdade",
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
    recall: "recall",
    precision: "precision",
    noMarks: "sem marcações de ataque",
    noAttacks: "sem ataques no nível",
    fxReduced: "O movimento está reduzido, por isso o feedback é este:",
    fxPerfect: "Tudo correto — confete.",
    fxHit: "clarão de acerto",
    fxPoof: "nuvem",
    fxBreach: "falha",
    fxConfetti: "confete",
    fxNone: "Nenhuma linha pontuada para animar.",
    langLabel: "Switch to English",
    footerPractice: "Campo de prática construído sobre",
    footerSource: "Sem armazenamento, sem rastreio, sem chamadas de rede além dos ficheiros do cenário e da história.",
  },
};

const state = {
  lang: "en",
  level: 1,
  scenario: null,
  story: null,
  ticket: null,
  ticketStatus: "new",
  marks: {},
  technique: "",
  note: "",
  result: null,
  assessment: null,
  hintsOpen: false,
};

const $ = (id) => document.getElementById(id);

function t(key) {
  return UI[state.lang][key] ?? UI.en[key] ?? key;
}

function fail(code) {
  throw new Error(code);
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

function applyStatic() {
  state.lang = state.lang === "pt" ? "pt" : "en";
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

function showError(message, detail) {
  const box = $("error");
  box.replaceChildren();
  const title = document.createElement("p");
  title.className = "error-title";
  title.textContent = t("loadFailed");
  const body = document.createElement("p");
  body.textContent = detail;
  box.append(title, body);
  box.hidden = false;
  $("load-note").hidden = true;
  $("queue").hidden = true;
  $("ticket-view").hidden = true;
  $("briefing").hidden = true;
  $("events-section").hidden = true;
}

function shortTime(ts) {
  return ts.length >= 19 ? ts.slice(11, 19) : ts;
}

function textNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderBriefing() {
  const { scenario } = state;
  $("level").textContent = `${t("level")} ${state.level}`;
  $("briefing-title").textContent = scenario.teach.title;
  $("prompt").textContent = t("ticketPrompt");

  const hints = $("hints");
  hints.replaceChildren();
  for (const hint of scenario.teach.hints) {
    hints.append(textNode("li", "", typeof hint === "string" ? hint : String(hint)));
  }
  hints.hidden = !state.hintsOpen;
  updateHintsButton();
  $("briefing").hidden = false;
}

function statusText() {
  return t({
    new: "queueStatusNew",
    closed: "queueStatusClosed",
    escalated: "queueStatusEscalated",
    needs_data: "queueStatusNeeds",
  }[state.ticketStatus] ?? "queueStatusNew");
}

function renderQueue() {
  const list = $("queue-list");
  list.replaceChildren();
  if (!state.ticket) return;
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "queue-ticket";
  button.append(textNode("span", "queue-ticket-title", state.ticket.title));
  const meta = textNode("span", "queue-ticket-meta",
    `${t("severityLabel")} ${state.ticket.severity} · ${statusText()}`);
  button.append(meta);
  if (state.ticket.reported_by) {
    button.append(textNode("span", "queue-ticket-reporter",
      `${t("reportedBy")} ${state.ticket.reported_by}`));
  }
  button.addEventListener("click", openTicket);
  item.append(button);
  list.append(item);
}

function renderTicketSummary() {
  const box = $("ticket-summary");
  box.replaceChildren();
  if (!state.ticket) return;
  const dl = document.createElement("dl");
  const add = (label, value) => {
    if (!value) return;
    dl.append(textNode("dt", "", label), textNode("dd", "", value));
  };
  add(t("severityLabel"), state.ticket.severity);
  add(t("reportedBy"), state.ticket.reported_by);
  add(t("customerStory"), state.ticket.customer_story);
  box.append(dl);
}

function actionText(action) {
  if (action === "close_benign") return t("closeBenign");
  if (action === "escalate") return t("escalate");
  if (action === "need_more_data") return t("needMore");
  return t("notScored");
}

function renderTicketControls() {
  const select = $("technique");
  select.replaceChildren();
  const placeholder = textNode("option", "", t("chooseTechnique"));
  placeholder.value = "";
  select.append(placeholder);
  for (const technique of GAME_TECHNIQUES) {
    const option = textNode("option", "",
      `${technique.name} (${technique.technique})`);
    option.value = technique.technique;
    select.append(option);
  }
  const nothing = textNode("option", "", t("nothingVisible"));
  nothing.value = "nothing";
  select.append(nothing);
  select.value = state.technique;

  const note = $("note");
  note.value = state.note;
  $("note-count").textContent = `${state.note.length} / 280 ${t("noteCount")}`;
}

function renderAssessment() {
  const box = $("ticket-assessment");
  box.replaceChildren();
  if (!state.assessment) {
    box.hidden = true;
    return;
  }
  const { verdict, technique, escalation, note } = state.assessment;
  const verdictKey = {
    correct: "verdictCorrect",
    noisy: "verdictNoisy",
    missed: "verdictMissed",
    partial: "verdictPartial",
    nothing_visible: "verdictNothingVisible",
    false_alarm: "verdictFalseAlarm",
  }[verdict.label] ?? "verdictMissed";
  box.append(textNode("h3", "", t("decisionHeading")));
  const list = document.createElement("ul");
  list.append(textNode("li", "",
    `${t("verdictLabel")}: ${t(verdictKey)}`));

  const expectedTechnique = technique.expected === "nothing"
    ? t("nothingVisible") : technique.expected;
  list.append(textNode("li", "",
    `${t("techniqueResult")}: ${t(technique.correct ? "correct" : "incorrect")} — ` +
    `${t("expected")} ${expectedTechnique}`));

  const decision = escalation.correct === null
    ? t("notScored")
    : t(escalation.correct ? "correct" : "incorrect");
  const expectedAction = escalation.expected === null
    ? "" : ` — ${t("expected")} ${actionText(escalation.expected)}`;
  list.append(textNode("li", "", `${t("escalationResult")}: ${decision}${expectedAction}`));

  const checks = [
    [note.mentionsEvidence, t("noteEvidence")],
    [note.hasReason, t("noteReason")],
    [note.hasNextStep, t("noteNext")],
  ];
  const noteItem = textNode("li", "");
  noteItem.append(document.createTextNode(`${t("noteResult")}: `),
    ...checks.map(([ok, label]) =>
      textNode("span", ok ? "check-on" : "check-off",
        `${ok ? "✓" : "✗"} ${label} (${t(ok ? "checkOn" : "checkOff")}) `)));
  list.append(noteItem);
  box.append(list);
  box.hidden = false;
}

function openTicket() {
  $("queue").hidden = true;
  $("ticket-view").hidden = false;
  renderTicketControls();
  if (state.result) {
    renderResult();
    renderAssessment();
    renderDebrief();
    renderStoryOutcome();
  }
  document.title = `${state.ticket.title} — ${t("appTitle")}`;
  $("briefing").scrollIntoView({ block: "start" });
}

function showQueue() {
  $("ticket-view").hidden = true;
  $("queue").hidden = false;
  renderQueue();
  document.title = `${t("queueHeading")} — ${t("appTitle")}`;
}

function storyLocale() {
  return state.story[state.lang] ?? state.story.en;
}

function renderStoryBriefing() {
  const box = $("story-briefing");
  if (!state.story) {
    box.hidden = true;
    return;
  }
  const locale = storyLocale();
  box.replaceChildren();
  box.append(textNode("h3", "story-title", fillStory(locale.title, storyClock(state.scenario))));

  const clock = storyClock(state.scenario);
  const quote = document.createElement("blockquote");
  quote.className = "story-quote";
  const lines = document.createElement("div");
  for (const line of locale.briefing) {
    lines.append(textNode("p", "story-line", fillStory(line, clock)));
  }
  quote.append(lines, textNode("footer", "story-speaker",
                `${state.story.supervisor} · ${t("storySupervisor")}`));
  box.append(quote);

  const sysadmin = textNode("p", "story-sysadmin");
  sysadmin.append(textNode("strong", "", `${state.story.sysadmin} (${t("storySysadmin")}): `),
                  document.createTextNode(locale.sysadmin));
  box.append(sysadmin);
  box.hidden = false;
}

function renderStoryOutcome() {
  const line = $("story-outcome");
  if (!state.story || !state.result) {
    line.textContent = "";
    line.hidden = true;
    return;
  }
  const locale = storyLocale();
  const action = state.ticket?.expected_action ?? null;
  line.textContent = `${state.story.supervisor}: ${locale.outcomes[storyOutcome(state.result, action)]}`;
  line.hidden = false;
}

function updateHintsButton() {
  const button = $("hints-toggle");
  if (!button) return;
  button.textContent = state.hintsOpen ? t("hintsHide") : t("hintsShow");
  button.setAttribute("aria-expanded", String(state.hintsOpen));
}

function markInput(event, value, labelText) {
  const label = document.createElement("label");
  label.className = "mark-choice";
  const input = document.createElement("input");
  input.type = "radio";
  input.name = `mark-${event.id}`;
  input.value = value;
  input.checked = state.marks[event.id] === (value === "attack");
  input.addEventListener("change", () => {
    state.marks[event.id] = value === "attack";
  });
  label.append(input, document.createTextNode(` ${labelText}`));
  return label;
}

function renderEvents() {
  const list = $("events");
  list.replaceChildren();
  state.scenario.events.forEach((event, index) => {
    const item = document.createElement("li");
    item.className = "event";

    const meta = textNode("p", "event-meta");
    const time = textNode("time", "event-time", utcClock(event.ts));
    time.dateTime = event.ts;
    meta.append(time, document.createTextNode(` · ${event.source}`));
    if (event.unit) meta.append(document.createTextNode(` · ${event.unit}`));

    const message = textNode("p", "event-message", event.message);

    const fieldset = document.createElement("fieldset");
    fieldset.className = "marks";
    const legend = textNode("legend", "sr-only", `${t("markEvent")} ${index + 1}`);
    fieldset.append(legend, markInput(event, "attack", t("attack")),
                    markInput(event, "normal", t("normal")));

    item.append(meta, message, fieldset);
    list.append(item);
  });
  $("events-section").hidden = false;
}

function countedText(row) {
  if (row.truth === "side_effect") return t("neutral");
  if (row.countsToward.length === 2) return t("countedBoth");
  if (row.countsToward.includes("recall")) return t("countedRecall");
  if (row.countsToward.includes("precision")) return t("countedPrecision");
  return t("notCounted");
}

function resultText() {
  const result = state.result;
  const recall = percent(result.recall) ?? t("noAttacks");
  const precision = percent(result.precision) ?? t("noMarks");
  return `${t("level")} ${state.level}: ${t("recall")} ${recall}, ${t("precision")} ${precision}`;
}

function renderResult() {
  $("result-text").value = resultText();

  const head = $("table-head");
  head.replaceChildren();
  const headRow = document.createElement("tr");
  for (const key of ["colEvent", "colMark", "colTruth", "colCounted"]) {
    headRow.append(textNode("th", "", t(key)));
  }
  head.append(headRow);

  const body = $("table-body");
  body.replaceChildren();
  state.scenario.events.forEach((event, index) => {
    const row = state.result.rows[index];
    const tr = document.createElement("tr");
    const eventCell = textNode("td", "cell-event");
    eventCell.append(textNode("span", "cell-time", utcClock(event.ts)),
                     document.createTextNode(" "),
                     textNode("span", "", event.message));
    tr.append(eventCell, textNode("td", "", t(row.marked)),
              textNode("td", "", row.truth), textNode("td", "", countedText(row)));
    body.append(tr);
  });
  $("result").hidden = false;
}

function linkListItem(parts) {
  const item = document.createElement("li");
  parts.forEach((part, index) => {
    if (index) item.append(document.createTextNode(" · "));
    item.append(document.createTextNode(part));
  });
  return item;
}

function techniqueCard(technique) {
  const card = document.createElement("article");
  card.className = "card";

  const heading = textNode("h4", "", technique.name ?? technique.technique);
  const tag = textNode("span", "tag", technique.technique);
  heading.append(document.createTextNode(" "), tag);
  card.append(heading);

  const why = textNode("p");
  why.append(textNode("strong", "", `${t("why")}: `), document.createTextNode(technique.why ?? ""));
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
    rule.append(textNode("strong", "", `${t("rule")}: `), document.createTextNode(technique.rule_id));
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

function renderDebrief() {
  const { scenario } = state;
  const techniques = $("techniques");
  techniques.replaceChildren();
  for (const technique of scenario.teach.techniques) {
    techniques.append(techniqueCard(technique));
  }

  const truth = $("truth");
  truth.replaceChildren();
  for (const record of scenario.truth) {
    const parts = [record.technique];
    if (record.variant) parts.push(record.variant);
    truth.append(linkListItem(parts));
  }

  const limits = $("limits");
  limits.replaceChildren();
  for (const limit of scenario.limits) {
    limits.append(textNode("li", "", typeof limit === "string" ? limit : String(limit)));
  }
  $("debrief").hidden = false;
}

function decide(action) {
  if (!state.scenario || !TICKET_ACTIONS.includes(action)) return;
  state.technique = $("technique").value;
  state.note = $("note").value.slice(0, 280);
  state.assessment = assessTicket(state.scenario, state.marks, state.technique,
                                  state.note, action);
  state.result = state.assessment.result;
  state.ticketStatus = action === "close_benign" ? "closed"
    : action === "escalate" ? "escalated" : "needs_data";
  renderQueue();
  renderResult();
  renderAssessment();
  renderDebrief();
  renderStoryOutcome();
  playResultEffects(state.result, t);
  const heading = $("result-title");
  heading.setAttribute("tabindex", "-1");
  heading.focus();
}

async function load() {
  applyStatic();
  const params = new URLSearchParams(window.location.search);
  const requested = Number(params.get("level"));
  if (Number.isInteger(requested) && requested > 0) state.level = requested;

  try {
    let response;
    try {
      response = await fetch(`scenarios/level-${state.level}.json`);
    } catch (error) {
      showError(error, t("errHttp"));
      return;
    }
    if (!response.ok) {
      showError(null, `${t("errHttp")} (${response.status})`);
      return;
    }
    let data;
    try {
      data = await response.json();
    } catch (error) {
      showError(error, t("errJson"));
      return;
    }
    state.scenario = validate(data);

    let storyResponse;
    try {
      storyResponse = await fetch("story/chapter-1.json");
    } catch (error) {
      showError(error, t("errStoryHttp"));
      return;
    }
    if (!storyResponse.ok) {
      showError(null, `${t("errStoryHttp")} (${storyResponse.status})`);
      return;
    }
    let storyData;
    try {
      storyData = await storyResponse.json();
    } catch (error) {
      showError(error, t("errStoryJson"));
      return;
    }
    try {
      state.story = validateStory(storyData);
    } catch (error) {
      showError(error, t(error.message));
      return;
    }

    state.lang = state.scenario.lang === "pt" ? "pt" : "en";
    state.ticket = ticketOf(state.scenario);
    applyStatic();
    $("load-note").hidden = true;
    $("error").hidden = true;
    document.title = `${t("queueHeading")} — ${t("appTitle")}`;
    renderBriefing();
    renderTicketSummary();
    renderStoryBriefing();
    renderEvents();
    renderTicketControls();
    $("queue").hidden = false;
    renderQueue();
    $("ticket-view").hidden = true;
    $("result").hidden = true;
    $("debrief").hidden = true;
  } catch (error) {
    showError(error, t(error && error.message in UI[state.lang] ? error.message : "errScenario"));
  }
}

$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "pt" : "en";
  applyStatic();
  if (!state.scenario) return;
  document.title = $("queue").hidden
    ? `${state.ticket.title} — ${t("appTitle")}`
    : `${t("queueHeading")} — ${t("appTitle")}`;
  renderBriefing();
  renderTicketSummary();
  renderStoryBriefing();
  renderEvents();
  renderTicketControls();
  renderQueue();
  if (state.result) {
    renderResult();
    renderAssessment();
    renderDebrief();
    renderStoryOutcome();
    refreshEffectText(state.result, t);
  }
});

$("hints-toggle").addEventListener("click", () => {
  state.hintsOpen = !state.hintsOpen;
  $("hints").hidden = !state.hintsOpen;
  updateHintsButton();
});

for (const button of document.querySelectorAll("[data-action]")) {
  button.addEventListener("click", () => decide(button.dataset.action));
}

$("technique").addEventListener("change", () => {
  state.technique = $("technique").value;
});

$("note").addEventListener("input", () => {
  state.note = $("note").value.slice(0, 280);
  $("note-count").textContent = `${state.note.length} / 280 ${t("noteCount")}`;
});

$("queue-back").addEventListener("click", showQueue);

load();
