import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import OfficeHallway from "./components/OfficeHallway";
import { generateReflection } from "./webllmReflection";
import {
  getCredentials,
  rememberCredentials,
  registerParticipant,
  loadStudy,
  saveProgress,
  saveResult,
  loadResult,
  loadSummary,
  createSummary,
  listResults,
  type SavedResult,
  type Credentials
} from "./studyStorage";
import "./App.css";

type StatName = "trust" | "motivation" | "results" | "safety";
type Stats = Record<StatName, number>;

type DecisionOption = {
  label: string;
  impact: string;
  reflection: string;
  changes: Partial<Stats>;
};

type LeadershipCase = {
  id: string;
  title: string;
  location: string;
  situation: string;
  roles: string;
  challenge: string;
  options: DecisionOption[];
};

type Colleague = {
  id: string;
  name: string;
  role: string;
  placeId: string;
  placeName: string;
  initials: string;
  color: string;
};

type Screen =
  | "home"
  | "map"
  | "conversation"
  | "form"
  | "preview"
  | "scene";

type Mode = "standard" | "individual";

const INITIAL_STATS: Stats = {
  trust: 58,
  motivation: 61,
  results: 55,
  safety: 60,
};

const STANDARD_PLACE_NAMES: Record<string, string> = {
  entrance: "Eingang",
  hall: "Flur",
  meeting: "Meetingraum",
  workspace: "Teamfläche",
  project: "Projektbüro",
  office: "Büro",
};

const STANDARD_CASES: LeadershipCase[] = [
  {
    id: "feedback-conversation",
    title: "Schwieriges Feedbackgespräch",
    location: "Büroflur",
    situation:
      "Ein langjähriges Teammitglied zeigt seit mehreren Wochen nachlassende Leistung, kommt wiederholt zu spät und beteiligt sich kaum noch an Teambesprechungen. Andere im Team übernehmen zusätzliche Aufgaben. Die Ursache ist unklar.",
    roles: "Führungskraft, erfahrenes Teammitglied, Team",
    challenge: "Konkrete Beobachtungen ansprechen und gleichzeitig die Perspektive des Teammitglieds verstehen.",
    options: [
      {
        label: "Versäumnisse direkt aufzählen und sofortige Verbesserung verlangen",
        impact:
          "Die Erwartungen werden sehr deutlich. Der direkte Einstieg kann Orientierung geben, zugleich aber dazu führen, dass sich das Teammitglied zunächst rechtfertigt.",
        reflection: "Wie kannst du Klarheit schaffen und trotzdem erfahren, was hinter der Veränderung steckt?",
        changes: { results: 2, trust: -1, safety: -1 },
      },
      {
        label: "Beobachtungen und Teamwirkung schildern und nach der Sicht fragen",
        impact:
          "Das Gespräch verbindet konkrete Erwartungen mit einer offenen Frage. So können Auswirkungen benannt werden, ohne die Ursache vorwegzunehmen.",
        reflection: "Welche Annahme über die Situation möchtest du im Gespräch überprüfen?",
        changes: { trust: 2, safety: 2, results: 1 },
      },
      {
        label: "Zunächst nach der persönlichen Situation fragen",
        impact:
          "Ein fürsorglicher Einstieg kann Vertrauen fördern. Achte darauf, anschließend auch Arbeitsanforderungen und Teamwirkung klar zu besprechen.",
        reflection: "Wie hältst du die Balance zwischen Verständnis und Verbindlichkeit?",
        changes: { trust: 2, safety: 1, results: -1 },
      },
    ],
  },
  {
    id: "hall-conflict",
    title: "Streit auf dem Flur",
    location: "Flur",
    situation:
      "Zwei Kolleg*innen geraten auf dem Flur in einen laut werdenden Streit. Andere Mitarbeitende bekommen die Auseinandersetzung mit. Beide erwarten, dass du sofort Stellung beziehst.",
    roles: "Führungskraft, zwei Teammitglieder, anwesende Kolleg*innen",
    challenge: "Die Situation beruhigen, ohne vorschnell Partei zu ergreifen.",
    options: [
      {
        label: "Das Gespräch kurz unterbrechen und einen ruhigen Ort vorschlagen",
        impact:
          "Die öffentliche Zuspitzung wird begrenzt. Die Beteiligten bekommen Raum, ihre Sicht anschließend geordnet darzustellen.",
        reflection: "Wie stellst du sicher, dass beide Beteiligten anschließend gehört werden?",
        changes: { trust: 3, safety: 2, results: -1 },
      },
      {
        label: "Beide bitten, ihre Sicht nacheinander kurz zu schildern",
        impact:
          "Die Beteiligten können erste Perspektiven einbringen. Im Flur besteht aber weiterhin das Risiko, dass sie sich vor Publikum verteidigen.",
        reflection: "Welche Rahmenbedingungen würden ein sachliches Gespräch erleichtern?",
        changes: { trust: 1, safety: 1, results: 1 },
      },
      {
        label: "Zunächst getrennt mit den Beteiligten sprechen",
        impact:
          "Einzelgespräche können Hintergründe sichtbar machen. Die unmittelbare Situation wird dadurch nicht unbedingt sofort geklärt.",
        reflection: "Wie führst du die Informationen anschließend fair zusammen?",
        changes: { trust: 1, safety: 2, results: -1 },
      },
    ],
  },
  {
    id: "late-arrival",
    title: "Später Arbeitsbeginn",
    location: "Eingang",
    situation:
      "Ein Kollege kommt wiederholt erst gegen 10 Uhr zur Arbeit. Im Team wird darüber gesprochen, weil die morgendliche Abstimmung dadurch schwieriger wird. Die Gründe kennst du noch nicht.",
    roles: "Führungskraft, Kollege, Team",
    challenge: "Erwartungen und Auswirkungen ansprechen, ohne die Ursache zu unterstellen.",
    options: [
      {
        label: "Konkrete Beobachtungen und die Teamwirkung ansprechen",
        impact:
          "Die Erwartung wird klar benannt. Eine offene Frage nach den Gründen verhindert, dass du vorschnell Schlüsse ziehst.",
        reflection: "Welche Arbeitsvereinbarung wäre für die Situation relevant?",
        changes: { trust: 2, results: 2, safety: 1 },
      },
      {
        label: "Zuerst ein vertrauliches Gespräch über die Situation anbieten",
        impact:
          "Das kann unbekannte Hintergründe sichtbar machen. Die Auswirkungen auf die Zusammenarbeit sollten ebenfalls konkret werden.",
        reflection: "Wie verbindest du Verständnis mit einer klaren Abstimmung für das Team?",
        changes: { trust: 2, safety: 2 },
      },
      {
        label: "Im Team zunächst verlässliche Übergaben vereinbaren",
        impact:
          "Das Team erhält kurzfristig mehr Orientierung. Die wiederholte Verspätung und die geltenden Erwartungen bleiben dabei noch offen.",
        reflection: "Wann und wie würdest du das Einzelgespräch nachholen?",
        changes: { motivation: 1, results: 2 },
      },
    ],
  },
  {
    id: "work-error",
    title: "Fehlerhafte Ausführung",
    location: "Meetingraum",
    situation:
      "Eine wichtige Aufgabe wurde fehlerhaft ausgeführt. Ein Termin ist gefährdet, und das Team diskutiert bereits, wer dafür verantwortlich ist. Es ist noch unklar, wie der Fehler entstanden ist.",
    roles: "Führungskraft, verantwortliche Person, Projektteam",
    challenge: "Folgen begrenzen und zugleich die Ursachen nachvollziehbar klären.",
    options: [
      {
        label: "Zuerst Auswirkungen begrenzen und die Fakten sichern",
        impact:
          "Der unmittelbare Schaden kann eingegrenzt werden. Die Ursachenanalyse folgt anschließend mit einer belastbareren Grundlage.",
        reflection: "Wie verhinderst du, dass die Ursachenklärung zur Schuldzuweisung wird?",
        changes: { results: 3, trust: 1, safety: 1 },
      },
      {
        label: "Die beteiligte Person nach ihrem Ablauf fragen",
        impact:
          "Der Arbeitsprozess wird sichtbar. Achte darauf, konkrete Unterstützung und notwendige Korrekturen nicht aufzuschieben.",
        reflection: "Welche Information brauchst du für den nächsten sinnvollen Schritt?",
        changes: { trust: 2, safety: 2 },
      },
      {
        label: "Im Team einen kurzen Lern- und Korrekturtermin ansetzen",
        impact:
          "Das Team kann gemeinsam aus dem Vorfall lernen. Akute Aufgaben und Zuständigkeiten müssen parallel klar bleiben.",
        reflection: "Welche Vereinbarung könnte ähnliche Fehler künftig früher sichtbar machen?",
        changes: { trust: 1, motivation: 1, safety: 2 },
      },
    ],
  },
  {
    id: "overload",
    title: "Hohe Belastung im Team",
    location: "Teamfläche",
    situation:
      "Ein leistungsstarkes Teammitglied übernimmt regelmäßig Zusatzaufgaben. Die Ergebnisse sind weiterhin gut, gleichzeitig fallen Erschöpfung und eine wachsende Aufgabenliste auf.",
    roles: "Führungskraft, Teammitglied, Team",
    challenge: "Arbeitslast, Prioritäten und Unterstützung gemeinsam klären.",
    options: [
      {
        label: "Aufgaben und Prioritäten gemeinsam durchgehen",
        impact:
          "Die Belastung wird konkret. Es kann nötig sein, Umfang, Reihenfolge oder Termine neu zu verhandeln.",
        reflection: "Welche Aufgabe kann verschoben, anders verteilt oder beendet werden?",
        changes: { motivation: 2, trust: 2, results: 1 },
      },
      {
        label: "Sofort eine Aufgabe im Team neu verteilen",
        impact:
          "Entlastung kann rasch beginnen. Kläre mit der betroffenen Person, welche Verteilung praktikabel ist.",
        reflection: "Wie hältst du die Neuverteilung für das Team transparent?",
        changes: { motivation: 2, safety: 1, results: 1 },
      },
      {
        label: "Ein vertrauliches Gespräch über die Arbeitssituation führen",
        impact:
          "Das Gespräch kann Bedürfnisse und Belastungsfaktoren sichtbar machen. Haltet anschließend konkrete nächste Schritte fest.",
        reflection: "Wie wird aus dem Gespräch eine überprüfbare Veränderung?",
        changes: { trust: 2, safety: 2 },
      },
    ],
  },
  {
    id: "change-resistance",
    title: "Skepsis im Projekt",
    location: "Projektbüro",
    situation:
      "Ein neues Verfahren soll eingeführt werden. Mehrere erfahrene Kolleg*innen zweifeln am Nutzen und arbeiten weiterhin mit den bisherigen Abläufen.",
    roles: "Führungskraft, Projektteam, Mitarbeitende",
    challenge: "Bedenken verstehen und zugleich einen umsetzbaren nächsten Schritt vereinbaren.",
    options: [
      {
        label: "Bedenken sammeln und konkrete Hindernisse prüfen",
        impact:
          "Praktische Hürden und offene Fragen werden sichtbar. Vereinbare anschließend, wie die Erkenntnisse in die Umsetzung einfließen.",
        reflection: "Welche Einwände weisen auf ein tatsächliches Umsetzungsrisiko hin?",
        changes: { safety: 2, trust: 2, results: -1 },
      },
      {
        label: "Einen begrenzten Pilotversuch mit klaren Kriterien starten",
        impact:
          "Ein Pilot kann Erfahrungen liefern und Unsicherheit senken. Erfolgskriterien sollten vorab gemeinsam geklärt werden.",
        reflection: "Woran würdet ihr erkennen, dass der Versuch hilfreich ist?",
        changes: { motivation: 1, results: 2, safety: 1 },
      },
      {
        label: "Erwartungen, Zeitplan und Unterstützung deutlich machen",
        impact: "Das schafft Verbindlichkeit. Ohne Klärung von Hindernissen kann die Veränderung jedoch nur formal umgesetzt werden.",
        reflection: "Welche Unterstützung braucht das Team für den ersten Umsetzungsschritt?",
        changes: { results: 2, motivation: -1 },
      },
    ],
  },
  {
    id: "ethics",
    title: "Entscheidung unter Druck",
    location: "Büro",
    situation: "Ein wichtiger Auftrag ist gefährdet. Im Team steht der Vorschlag im Raum, eine bekannte Einschränkung eines Produkts in der Kundenkommunikation nicht zu erwähnen.",
    roles: "Führungskraft, Team, Kund*in, Geschäftsleitung",
    challenge: "Wirtschaftliche Folgen, Transparenz und Verantwortung abwägen.",
    options: [
      { label: "Fakten und Zuständigkeiten vor einer Zusage prüfen", impact: "Die Entscheidung stützt sich auf eine belastbarere Grundlage. Das kann Zeit kosten und den Auftrag verzögern.", reflection: "Welche Information muss vor der Entscheidung unbedingt geklärt sein?", changes: { trust: 2, results: -1, safety: 1 } },
      { label: "Eine transparente Alternative für den Kunden ausarbeiten", impact: "Offene Kommunikation kann Vertrauen schützen und eine tragfähige Lösung ermöglichen. Die Abstimmung im Team wird wichtig.", reflection: "Wie verbindest du Transparenz mit einem konkreten Lösungsvorschlag?", changes: { trust: 3, safety: 1, results: 1 } },
      { label: "Die zuständigen Fachstellen und Entscheidenden einbeziehen", impact: "Relevantes Fachwissen kommt in die Abwägung. Halte zugleich fest, wer die abschließende Entscheidung verantwortet.", reflection: "Wer muss beteiligt sein und wer trägt die Entscheidung?", changes: { trust: 1, results: 1, safety: 1 } },
    ],
  },
];
const COLLEAGUES: Colleague[] = [
  {
    id: "sam",
    name: "Sam",
    role: "Projektleitung",
    placeId: "workspace",
    placeName: "Kantine",
    initials: "S",
    color: "teal",
  },
  {
    id: "alex",
    name: "Alex",
    role: "Teamkoordination",
    placeId: "hall",
    placeName: "Kaffeeküche",
    initials: "A",
    color: "gold",
  },
  {
    id: "noa",
    name: "Julia",
    role: "Fachexpertise",
    placeId: "meeting",
    placeName: "Meetingraum",
    initials: "N",
    color: "plum",
  },
];

const INDIVIDUAL_OPTIONS: DecisionOption[] = [
  {
    label: "Erst die unterschiedlichen Perspektiven klären",
    impact:
      "Du schaffst Raum, um Annahmen und offene Fragen zu verstehen. Vereinbare anschließend einen konkreten nächsten Schritt.",
    reflection: "Wessen Perspektive könnte dir noch fehlen?",
    changes: { trust: 2, safety: 2 },
  },
  {
    label: "Ein klares, begrenztes Vorgehen vereinbaren",
    impact:
      "Ein konkreter Schritt schafft Orientierung. Prüfe, ob die Beteiligten dafür die nötigen Informationen und Ressourcen haben.",
    reflection: "Woran würdest du erkennen, dass das Vorgehen funktioniert?",
    changes: { results: 2, motivation: 1 },
  },
  {
    label: "Optionen und Risiken gemeinsam abwägen",
    impact:
      "Die Abwägung macht Annahmen sichtbar. Sie sollte mit einer Entscheidung oder einem Zeitpunkt für die Entscheidung enden.",
    reflection: "Welche Annahme beeinflusst deine Abwägung am stärksten?",
    changes: { trust: 1, safety: 1, results: 1 },
  },
];

function Avatar({
  initials,
  color,
  label,
  small = false,
}: {
  initials: string;
  color: string;
  label: string;
  small?: boolean;
}) {
  const hairPaths: Record<string, string> = {
    teal: "M16 28c0-12 8-20 18-20 12 0 19 9 18 21l-5-7c-8 3-17 3-26 0l-5 6z",
    gold: "M13 29c-2-14 7-23 21-23s23 10 21 24l-5-4-2 17-6-8H24l-6 8-1-18z",
    plum: "M15 30c0-14 7-22 19-22s19 8 19 22l-3 23-8-7H26l-8 7z",
    navy: "M16 28c0-13 7-21 18-21 12 0 19 8 18 22l-5-6c-8 3-18 3-26 0z",
  };

  const hair = hairPaths[color] ?? hairPaths.navy;

  return (
    <span className={`avatar${small ? " avatar-small" : ""}`}>
      <svg
        className={`portrait portrait-${color}`}
        viewBox="0 0 64 64"
        role="img"
        aria-label={label}
      >
        <defs>
          <clipPath id={`portrait-clip-${color}-${initials}`}>
            <circle cx="32" cy="32" r="31" />
          </clipPath>
        </defs>
        <g clipPath={`url(#portrait-clip-${color}-${initials})`}>
          <rect width="64" height="64" className="portrait-background" />
          <path d="M5 68c1-17 11-25 27-25s26 8 27 25" className="portrait-clothes" />
          <path d="M27 39h10v12H27z" className="portrait-neck" />
          <ellipse cx="20" cy="31" rx="4" ry="6" className="portrait-skin" />
          <ellipse cx="44" cy="31" rx="4" ry="6" className="portrait-skin" />
          <ellipse cx="32" cy="29" rx="14" ry="18" className="portrait-skin" />
          <path d={hair} className="portrait-hair" />
          <path d="M25 29h3M36 29h3" className="portrait-eyes" />
          <path d="M32 30l-2 6 3 1" className="portrait-nose" />
          <path d="M28 39q4 3 8 0" className="portrait-mouth" />
          <path d="M23 47l9 8 9-8" className="portrait-collar" />
        </g>
      </svg>
    </span>
  );
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-row">
      <div className="stat-label">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div
        className="stat-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span className="stat-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("standard");
  const [activeCase, setActiveCase] = useState<LeadershipCase | null>(null);
  const [contact, setContact] = useState<Colleague | null>(null);
  const [stats] = useState<Stats>(INITIAL_STATS);
  const [experience, setExperience] = useState(0);
  const [completedCases, setCompletedCases] = useState<string[]>([]);
  const [customCase, setCustomCase] = useState<LeadershipCase | null>(null);
  const [draftSolution, setDraftSolution] = useState("");
  const [submittedSolution, setSubmittedSolution] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [savedMessage, setSavedMessage] = useState("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [individualSolution, setIndividualSolution] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiReflection, setAiReflection] = useState<string | null>(null);

  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [studyReady, setStudyReady] = useState(false);
  const [studyError, setStudyError] = useState("");
  const [savingRating, setSavingRating] = useState(false);
  const [readOnlyResult, setReadOnlyResult] = useState<SavedResult | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [resultLoading, setResultLoading] = useState(false);
  const [individualResults, setIndividualResults] = useState<SavedResult[]>([]);
  const [restoreId, setRestoreId] = useState("");
  const [restoreToken, setRestoreToken] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTab, setMenuTab] = useState<"progress" | "ratings" | "reflections" | "summary" | "access">("progress");
  const [allResults, setAllResults] = useState<SavedResult[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);    // Dynamische sichtbare Flaeche: Chrome-Adressleiste und Bildschirmtastatur.
    useEffect(() => {
      const root = document.documentElement;
      const viewport = window.visualViewport;
      let frame = 0;

      const updateViewport = () => {
        cancelAnimationFrame(frame);

        frame = requestAnimationFrame(() => {
          const visibleHeight = viewport?.height ?? window.innerHeight;
          const visibleWidth = viewport?.width ?? window.innerWidth;

          root.style.setProperty(
            "--lj-visible-height",
            `${visibleHeight}px`
          );

          root.style.setProperty(
            "--lj-visible-width",
            `${visibleWidth}px`
          );

          root.style.setProperty(
            "--lj-viewport-offset",
            `${viewport?.offsetTop ?? 0}px`
          );
        });
      };

      updateViewport();

      viewport?.addEventListener("resize", updateViewport);
      viewport?.addEventListener("scroll", updateViewport);
      window.addEventListener("resize", updateViewport);
      window.addEventListener("orientationchange", updateViewport);

      return () => {
        cancelAnimationFrame(frame);

        viewport?.removeEventListener("resize", updateViewport);
        viewport?.removeEventListener("scroll", updateViewport);
        window.removeEventListener("resize", updateViewport);
        window.removeEventListener("orientationchange", updateViewport);

        root.style.removeProperty("--lj-visible-height");
        root.style.removeProperty("--lj-visible-width");
        root.style.removeProperty("--lj-viewport-offset");
      };
    }, []);

    useEffect(() => {
      if (screen !== "form" && screen !== "scene") return;

      let timer: ReturnType<typeof setTimeout> | undefined;

      const onFocus = (event: FocusEvent) => {
        const target = event.target;

        if (
          !(
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement
          )
        ) {
          return;
        }

        timer = setTimeout(
          () =>
            target.scrollIntoView({
              block: "center",
              behavior: "smooth",
            }),
          300
        );
      };

      document.addEventListener("focusin", onFocus);

      return () => {
        document.removeEventListener("focusin", onFocus);

        if (timer) {
          clearTimeout(timer);
        }
      };
    }, [screen]);

  // Cloud: Teilnehmer registrieren oder Spielstand laden.
  // Freitext bleibt nur auf demselben Gerät.

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        const creds =
          getCredentials() ?? (await registerParticipant());

        const result = await loadStudy(creds);

        if (cancelled) return;
        const progress = result.progress;
        let local: Record<string, any> = {};
        try { local = JSON.parse(localStorage.getItem("leadership-journey-session-v1") || "{}"); } catch { /* leer */ }
        const sameParticipant = local.participantId === creds.participantId;
        const nextMode: Mode = progress?.mode === "individual" ? "individual" : "standard";
        let completed: unknown = [];
        try { completed = progress ? JSON.parse(progress.completed_cases_json || "[]") : []; } catch { completed = []; }
        const completedList = Array.isArray(completed) ? completed : [];
        setCredentials(creds);
        setMode(nextMode);
        setCompletedCases(completedList);
        setExperience(completedList.length * 25);
        if (sameParticipant) {
          const savedContact = COLLEAGUES.find(c => c.id === local.contactId) ?? null;
          const savedCustom = local.customCase as LeadershipCase | undefined;
          const savedCase = STANDARD_CASES.find(c => c.id === local.activeCaseId) ?? (savedCustom?.id === local.activeCaseId ? savedCustom : null);
          setContact(savedContact);
          setCustomCase(savedCustom ?? null);
          setFormValues(local.formValues ?? {});
          setIndividualSolution(local.individualSolution ?? "");
          setDraftSolution(local.draftSolution ?? "");
          setSubmittedSolution(local.submittedSolution ?? null);
          setAiReflection(local.aiReflection ?? null);
          setRatings(local.ratings ?? {});
          setActiveCase(savedCase ?? null);
          const requested = local.screen as Screen;
          setScreen(requested === "scene" && !savedCase ? "map" : requested === "preview" && !savedCustom ? "form" : requested === "form" && !savedContact ? "map" : requested === "conversation" && !savedContact ? "map" : ["home", "map", "conversation", "form", "preview", "scene"].includes(requested) ? requested : "home");
        } else {
          const remoteCase = STANDARD_CASES.find(c => c.id === progress?.active_case_id) ?? null;
          setActiveCase(remoteCase);
          setScreen(progress?.screen === "home" ? "home" : progress?.screen === "scene" && remoteCase ? "scene" : "map");
        }
        try {
          const savedSummary = await loadSummary(creds);
          const all = await listResults(creds);
          if (!cancelled) { setSummary(savedSummary.summary); setIndividualResults(all.filter(r => r.mode === "individual")); setAllResults(all); }
        } catch { /* Ergebnisse können später geladen werden */ }
        setStudyReady(true);
      } catch (error) {
        if (!cancelled) setStudyError(error instanceof Error ? error.message : "Cloud-Verbindung fehlgeschlagen.");
      }
    }
    void initialize();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!studyReady || !credentials) return;
    try {
      localStorage.setItem("leadership-journey-session-v1", JSON.stringify({
        participantId: credentials.participantId, screen, mode,
        activeCaseId: activeCase?.id ?? null, contactId: contact?.id ?? null,
        customCase, formValues, individualSolution, draftSolution,
        submittedSolution, aiReflection, ratings,
      }));
    } catch { /* Browser kann lokalen Speicher blockieren */ }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void saveProgress(credentials, { mode, screen, activeCaseId: activeCase?.id ?? null, completedCases })
        .catch(() => setStudyError("Spielstand konnte nicht in der Cloud gespeichert werden."));
    }, 700);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [studyReady, credentials, screen, mode, activeCase, contact, customCase, formValues, individualSolution, draftSolution, submittedSolution, aiReflection, ratings, completedCases]);

  async function openPlayerMenu(tab: typeof menuTab = "progress") {
    setMenuTab(tab);
    setMenuOpen(true);
    setShowRecoveryCode(false);
    if (!credentials) return;
    setMenuLoading(true);
    try {
      const [results, saved] = await Promise.all([listResults(credentials), loadSummary(credentials)]);
      setAllResults(results);
      setIndividualResults(results.filter(r => r.mode === "individual"));
      setSummary(saved.summary);
    } catch (error) {
      setStudyError(error instanceof Error ? error.message : "Ergebnisse konnten nicht geladen werden.");
    } finally { setMenuLoading(false); }
  }
  const standardCaseIds = ["feedback-conversation", "hall-conflict", "overload"];
  const standardProgress = standardCaseIds.filter(id => completedCases.includes(id)).length;
  const individualProgress = completedCases.filter(id => id.startsWith("individual-")).length;
  function openSavedFromMenu(result: SavedResult) {
    setMenuOpen(false);
    setReadOnlyResult(result);
    setActiveCase({ id: result.caseId, title: result.title, location: result.mode === "individual" ? "Eigener Fall" : STANDARD_CASES.find(c => c.id === result.caseId)?.location ?? "Campus", situation: result.situation, roles: result.roles, challenge: result.challenge, options: [] });
    setMode(result.mode);
    setScreen("scene");
  }
  async function restoreParticipant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStudyError("");
    const next = { participantId: restoreId.trim(), token: restoreToken.trim() };
    try {
      await loadStudy(next);
      rememberCredentials(next);
      localStorage.removeItem("leadership-journey-session-v1");
      window.location.reload();
    } catch (error) { setStudyError(error instanceof Error ? error.message : "Wiederherstellung fehlgeschlagen."); }
  }

  const reflectionItems = [
    "Die Rückmeldung hat mich dazu angeregt, meine ursprüngliche Entscheidung zu hinterfragen.",
    "Durch die Rückmeldung habe ich neue Perspektiven auf die Situation gewonnen.",
    "Die Rückmeldung hat mir geholfen, mögliche Konsequenzen meines Handelns besser zu verstehen.",
    "Durch die Rückmeldung habe ich neue Handlungsmöglichkeiten erkannt.",
    "Die Rückmeldung war für meine persönliche Führungspraxis hilfreich.",
  ];

  function resetReflection() {
    setDraftSolution("");
    setSubmittedSolution(null);
    setAiReflection(null);
    setAiError("");
    setRatings({});
    setSavedMessage("");
  }

  async function reflectSolution(item: LeadershipCase, solution: string) {
    setAiLoading(true);
    setAiError("");
    setAiProgress("KI-Reflexion wird erstellt ...");
    setAiReflection(null);
    try {
      const result = await generateReflection(item, solution, setAiProgress);
      setAiReflection(result);
      setSubmittedSolution(solution);
      setRatings({});
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "KI-Reflexion fehlgeschlagen.");
    } finally {
      setAiLoading(false);
      setAiProgress("");
    }
  }

  function submitSolution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draftSolution.trim();
    if (value.length < 20 || !activeCase || aiLoading) return;
    void reflectSolution(activeCase, value);
  }

  async function openCompletedCase(item: LeadershipCase, selectedMode: Mode) {
    if (!credentials) return;
    setResultLoading(true);
    setStudyError("");
    try {
      const result = await loadResult(credentials, selectedMode, item.id);
      if (!result) { setStudyError("Für diesen bereits abgeschlossenen Fall liegt noch keine gespeicherte KI-Reflexion vor. Frühere Abschlüsse können nicht nachträglich rekonstruiert werden."); return; }
      setReadOnlyResult(result);
      setActiveCase({ ...item, title: result.title, situation: result.situation, roles: result.roles, challenge: result.challenge });
      setScreen("scene");
    } catch (error) { setStudyError(error instanceof Error ? error.message : "Ergebnis konnte nicht geladen werden."); }
    finally { setResultLoading(false); }
  }

  async function showSummary() {
    if (!credentials || summaryLoading) return;
    setSummaryLoading(true); setStudyError("");
    try {
      const s = await loadSummary(credentials);
      if (s.summary) setSummary(s.summary);
      else {
        const created = await createSummary(credentials);
        setSummary(created.summary);
      }
    } catch (error) { setStudyError(error instanceof Error ? error.message : "Abschlussreflexion konnte nicht erstellt werden."); }
    finally { setSummaryLoading(false); }
  }

  async function finishReflection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeCase || !credentials || savingRating || reflectionItems.some((_, index) => !ratings[index])) return;
    setSavingRating(true);
    setSavedMessage("Bewertung wird sicher gespeichert ...");
    try {
        if (!submittedSolution || !aiReflection) throw new Error("Die KI-Reflexion ist noch nicht vollständig.");
        const submittedMode: Mode = activeCase.id.startsWith("individual-") ? "individual" : "standard";
        await saveResult(credentials, {
          mode: submittedMode, caseId: activeCase.id, title: activeCase.title,
          situation: activeCase.situation, roles: activeCase.roles, challenge: activeCase.challenge,
          solution: submittedSolution, reflection: aiReflection,
          ratings: reflectionItems.map((_, index) => ratings[index]),
        });
      const updated = completedCases.includes(activeCase.id) ? completedCases : [...completedCases, activeCase.id];
      await saveProgress(credentials, { mode: submittedMode, screen: "map", activeCaseId: null, completedCases: updated });
      setCompletedCases(updated);
      if (submittedMode === "individual") { const newResult: SavedResult = {mode: submittedMode,caseId:activeCase.id,title:activeCase.title,situation:activeCase.situation,roles:activeCase.roles,challenge:activeCase.challenge,solution:submittedSolution!,reflection:aiReflection!,ratings:reflectionItems.map((_,index)=>ratings[index])}; setIndividualResults(prev => [...prev.filter(r => r.caseId !== newResult.caseId), newResult]); setAllResults(prev => [...prev.filter(r => !(r.mode === newResult.mode && r.caseId === newResult.caseId)), newResult]); }
      setExperience(updated.length * 25);
      setScreen("map");
      setActiveCase(null);
      resetReflection();
    } catch (error) {
      setSavedMessage(error instanceof Error ? error.message : "Speichern fehlgeschlagen. Bitte erneut versuchen.");
    } finally { setSavingRating(false); }
  }

  function startMode(nextMode: Mode) {
    setMode(nextMode);
    setActiveCase(null);
    resetReflection();
    setContact(null);
    setCustomCase(null);
    setFormValues({});
    setIndividualSolution("");
    setScreen("map");
  }

  function goHome() {
    setScreen("home");
    setActiveCase(null);
    resetReflection();
    setContact(null);
  }

  function enterStandardCase(item: LeadershipCase) {
    if (completedCases.includes(item.id)) { void openCompletedCase(item, "standard"); return; }
    setReadOnlyResult(null);
    setActiveCase(item);
    resetReflection();
    setScreen("scene");
  }

  function meetColleague(colleague: Colleague) {
    setContact(colleague);
    setScreen("conversation");
  }  function interactWithPlace(placeId: string) {
    if (mode === "standard") {
      if (placeId === "feedback") {
        const feedbackCase = STANDARD_CASES.find((item) => item.id === "feedback-conversation");
        if (feedbackCase) enterStandardCase(feedbackCase);
        return;
      }

      const location = STANDARD_PLACE_NAMES[placeId];
      const scenario = STANDARD_CASES.find((item) => item.location === location);

      if (scenario) {
        enterStandardCase(scenario);
      }
      return;
    }

    const colleague = COLLEAGUES.find((person) => person.placeId === placeId);
    if (colleague) {
      meetColleague(colleague);
    }
  }

  function makeCustomPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    setFormValues(Object.fromEntries(data.entries()) as Record<string, string>);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    const roles = get("roles");
    const challenge = get("challenge");
    const context = get("context");
    const decision = get("decision");
    const uncertainty = get("uncertainty");
    const goal = get("goal");
    const actualSolution = get("actualSolution");

    const fields = ["roles", "challenge", "context", "decision", "uncertainty", "goal", "actualSolution"];
    const errors: Record<string, string> = {};
    for (const key of fields) {
      const count = get(key).length;
      if (count < 20) errors[key] = `Bitte noch ${20 - count} Zeichen ergänzen (mindestens 20 Zeichen).`;
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setIndividualSolution(actualSolution);
    setCustomCase({
      id: `individual-${Date.now()}`,
      title: "Deine Führungssituation",
      location: contact?.placeName ?? "Gespräch",
      roles,
      challenge,
      situation: [
        context,
        `Entscheidung: ${decision}`,
        `Unsichere Informationen: ${uncertainty}`,
        `Ziel: ${goal}`,
      ].join("\n\n"),
      options: INDIVIDUAL_OPTIONS,
    });
    setScreen("preview");
  }

  function confirmCustomCase() {
    if (!customCase || individualSolution.trim().length < 20) return;
    setReadOnlyResult(null);
    setActiveCase(customCase);
    resetReflection();
    setScreen("scene");
    void reflectSolution(customCase, individualSolution.trim());
  }

  function returnToMap() {
    setScreen("map");
    setActiveCase(null);
    setReadOnlyResult(null);
    resetReflection();
  }

  const level = experience >= 250 ? 3 : experience >= 100 ? 2 : 1;
  const levelName = ["", "Neue Führungskraft", "Teamgestalter*in", "Bereichsarchitekt*in"][level];
  const growth = Math.min(100, experience % 100);
  const individualDialogues: Record<string, { text: string; button: string }> = {
    alex: {
      text: "Gut, dass du da bist! Im Team entstehen manchmal Spannungen, die die Zusammenarbeit erschweren. Hast du als Führungskraft schon einmal einen Konflikt innerhalb deines Teams erlebt? Lass uns gemeinsam darauf schauen, wie du damit umgegangen bist.",
      button: "Teamkonflikt einbringen",
    },
    sam: {
      text: "Hallo! In Projekten treffen unterschiedliche Interessen, Erwartungen und Prioritäten aufeinander. Hast du als Führungskraft schon einmal einen Konflikt innerhalb eines Projekts erlebt? Mich interessiert, wie du mit dieser Situation umgegangen bist.",
      button: "Projektkonflikt einbringen",
    },
    noa: {
      text: "Schön, dass du da bist! Manchmal gibt es unterschiedliche fachliche Einschätzungen darüber, welcher Weg der richtige ist. Hast du als Führungskraft schon einmal einen solchen Konflikt erlebt? Lass uns gemeinsam betrachten, wie du damit umgegangen bist.",
      button: "Fachlichen Konflikt einbringen",
    },
  };
  return (
    <>
      <header className="lj-fixed-topbar">
        <button className="brand" onClick={goHome} aria-label="Zur Startseite">
          <span className="brand-mark">L</span>
          <span>LEADERSHIP <b>JOURNEY</b></span>
        </button>
        {studyReady && credentials && (
          <button type="button" className="lj-menu-trigger" onClick={() => void openPlayerMenu()} aria-haspopup="dialog" aria-expanded={menuOpen}>
            ☰ Mein Spielstand
          </button>
        )}
      </header>
      <main
      className={`app-shell lj-scroll-region app-screen-${screen}${
        screen === "map" || screen === "conversation"
          ? " app-shell-hallway"
          : ""
      }`}
    >
      {/* Smartphone-Hinweis im Hochformat */}
      <div className="mobile-landscape-notice" role="status">
        <div className="mobile-landscape-content">
          <span className="mobile-landscape-icon" aria-hidden="true">📱</span>
          <h2>Bitte drehe dein Smartphone</h2>
          <p>Für eine optimale Darstellung des Serious Games verwende dein Smartphone bitte im Querformat.</p>
          <p>Sobald du dein Smartphone drehst, kannst du das Spiel fortsetzen.</p>        </div>
      </div>

      {!studyReady && (
        <section className="form-page" role="status">
          <h2>Spielstand wird geladen ...</h2>
          {studyError && <p role="alert">{studyError} Bitte prüfe die Cloudflare-Verbindung und lade die Seite neu.</p>}
        </section>
      )}
      {studyReady && credentials && createPortal(
        <>
          {menuOpen && (
            <div className="lj-menu-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setMenuOpen(false); }}>
              <section className="lj-menu-dialog" role="dialog" aria-modal="true" aria-label="Mein Spielstand">
                <div className="lj-menu-heading"><h2>Mein Spielstand</h2><button type="button" className="quiet-button" onClick={() => setMenuOpen(false)}>Schließen ✕</button></div>
                <nav className="lj-menu-tabs" aria-label="Spielstandbereiche">
                  {([
                    ["progress", "📊 Fortschritt"], ["ratings", "⭐ Bewertungen"],
                    ["reflections", "💬 Reflexionen"], ["summary", "📝 Abschlussreflexion"],
                    ["access", "🔐 Zugangsdaten"]
                  ] as const).map(([tab, label]) => <button key={tab} type="button" className={menuTab === tab ? "lj-tab-active" : ""} onClick={() => { setMenuTab(tab); setShowRecoveryCode(false); }}>{label}</button>)}
                </nav>
                <div className="lj-menu-content">
                  {menuLoading && <p role="status">Gespeicherte Ergebnisse werden geladen ...</p>}
                  {studyError && <p role="alert">{studyError}</p>}
                  {menuTab === "progress" && <>
                    <h3>Dein Fortschritt</h3>
                    <p><strong>Aktueller Spielmodus:</strong> {mode === "standard" ? "Standardmodus" : "Kollegiale Beratung"}</p>
                    <p><strong>Standardmodus:</strong> {standardProgress} von 3 Situationen abgeschlossen</p>
                    <p><strong>Individualmodus:</strong> {individualProgress} Situation(en) abgeschlossen</p>
                    <p><strong>Entwicklungspunkte:</strong> {experience} EP. Die Punkte zeigen nur Spielfortschritt, keine Führungskompetenz.</p>
                    <h3>Standardfälle</h3>
                    <ul>{STANDARD_CASES.filter(c => standardCaseIds.includes(c.id)).map(c => <li key={c.id}>{completedCases.includes(c.id) ? "✓" : "○"} {c.title}</li>)}</ul>
                    <h3>Individuelle Fälle</h3>
                    {allResults.filter(r => r.mode === "individual").length ? <ul>{allResults.filter(r => r.mode === "individual").map(r => <li key={r.caseId}>{r.title} ({r.completedAt ?? "abgeschlossen"})</li>)}</ul> : <p>Noch kein Individualfall gespeichert.</p>}
                  </>}
                  {menuTab === "ratings" && <>
                    <h3>Meine Bewertungen</h3>
                    {allResults.length === 0 && <p>Noch keine gespeicherten Bewertungen vorhanden.</p>}
                    {(["standard", "individual"] as const).map(m => <div key={m}><h4>{m === "standard" ? "Standardmodus" : "Individualmodus"}</h4>{allResults.filter(r => r.mode === m).length === 0 ? <p>Keine abgeschlossenen Bewertungen.</p> : allResults.filter(r => r.mode === m).map(r => <article className="lj-result" key={r.caseId}><strong>{r.title}</strong><ol>{r.ratings.map((v, i) => <li key={i}>{reflectionItems[i]}: {v} von 5</li>)}</ol></article>)}</div>)}
                  </>}
                  {menuTab === "reflections" && <>
                    <h3>Meine Reflexionen</h3>
                    {allResults.length === 0 && <p>Noch keine gespeicherten Reflexionen vorhanden.</p>}
                    {(["standard", "individual"] as const).map(m => <div key={m}><h4>{m === "standard" ? "Standardmodus" : "Individualmodus"}</h4>{allResults.filter(r => r.mode === m).length === 0 ? <p>Keine gespeicherten Fälle.</p> : allResults.filter(r => r.mode === m).map(r => <button type="button" className="lj-result-button" key={r.caseId} onClick={() => openSavedFromMenu(r)}>{r.title} · Antwort und KI-Reflexion ansehen →</button>)}</div>)}
                  </>}
                  {menuTab === "summary" && <>
                    <h3>Meine Abschlussreflexion</h3>
                    <p className="mini-note">Aktuell wird eine gemeinsame Abschlussreflexion pro Probanden-ID gespeichert. Eine getrennte Erstellung nach Modus erfordert eine Erweiterung der Datenbank und des Workers.</p>
                    <button type="button" className="primary-button" disabled={summaryLoading} onClick={() => void showSummary()}>{summaryLoading ? "Wird erstellt ..." : summary ? "Abschlussreflexion laden" : "Abschlussreflexion erstellen"}</button>
                    {summary && <p className="preserve-lines lj-result">{summary}</p>}
                  </>}
                  {menuTab === "access" && <>
                    <h3>Zugangsdaten</h3>
                    <p>Dein Spielstand wird automatisch gespeichert. Wer deine ID und deinen Wiederherstellungscode kennt, kann deinen Spielstand öffnen.</p>
                    <details><summary>Probanden-ID anzeigen</summary><p className="lj-break">{credentials.participantId}</p></details>
                    <button type="button" className="quiet-button" onClick={() => setShowRecoveryCode(v => !v)}>{showRecoveryCode ? "Wiederherstellungscode verbergen" : "Wiederherstellungscode anzeigen"}</button>
                    {showRecoveryCode && <p className="lj-break"><code>{credentials.token}</code></p>}
                    <details><summary>Spielstand von anderem Gerät wiederherstellen</summary><form onSubmit={restoreParticipant} className="lj-restore-form"><label>Probanden-ID<input required value={restoreId} onChange={e => setRestoreId(e.target.value)} /></label><label>Wiederherstellungscode<input required type="password" value={restoreToken} onChange={e => setRestoreToken(e.target.value)} /></label><button type="submit" className="primary-button">Spielstand laden</button></form></details>
                  </>}
                </div>
              </section>
            </div>
          )}
        </>,
        document.body
      )}
      {studyReady && screen === "home" && (
        <section className="welcome-screen">
          <div className="welcome-copy">
            <p className="eyebrow">Dein Unternehmen. Deine Entscheidungen.</p>
            <h1>Führung zeigt sich<br />im Alltag.</h1>
            <p className="welcome-intro">
              Bewege dich durch dein Unternehmen, triff auf konkrete Situationen
              und erlebe, wie unterschiedliche Entscheidungen die Zusammenarbeit
              beeinflussen können.
            </p>

            <div className="mode-choices">
              <button className="mode-card standard-card" onClick={() => startMode("standard")}>
                <span className="mode-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <path d="M5 38 22 9l8 13 5-8 9 24H5Z" />
                    <path d="m14 38 10-17 10 17" />
                    <circle cx="35" cy="13" r="3" />
                  </svg>
                </span>
                <span className="mode-index">01 / STANDARD</span>
                <strong>Vorgegebene Fälle</strong>
                <span className="mode-description">Erkunde den Unternehmenscampus und meistere drei vorbereitete Führungssituationen.</span>
                <span className="mode-feature">3 Missionen · klare Lernziele</span>
                <span className="card-link">Missionskarte öffnen <b>→</b></span>
              </button>

              <button className="mode-card individual-card" onClick={() => startMode("individual")}>
                <span className="mode-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <circle cx="17" cy="16" r="7" />
                    <circle cx="33" cy="18" r="6" />
                    <path d="M4 39c0-9 5-14 13-14s13 5 13 14M26 29c7-4 17 1 18 10" />
                    <path d="M15 16h.1m4 0h.1m12 2h.1m4 0h.1" />
                  </svg>
                </span>
                <span className="mode-index">02 / INDIVIDUELL</span>
                <strong>Kollegiale Beratung</strong>
                <span className="mode-description">Sprich mit Kolleg*innen an der Kaffeemaschine, im Meetingraum oder auf dem Flur.</span>
                <span className="mode-feature">Eigener Fall · vertrauliche Reflexion</span>
                <span className="card-link">Kolleg*innen treffen <b>→</b></span>
              </button>
            </div>

            <p className="privacy-footnote">
              Punkte und Unternehmensausbau sind Spielfortschritt – keine Bewertung realer Führungskompetenz.
            </p>
          </div>

          <div className="welcome-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-building art-building-back">
              <i /><i /><i /><i /><i /><i />
            </div>
            <div className="art-building art-building-front">
              <i /><i /><i /><i /><i /><i /><i /><i />
            </div>
            <div className="art-person"><span /><b /><i /></div>
            <div className="art-caption">CAMPUS · 01</div>
          </div>
        </section>
      )}

      {studyReady && (screen === "map" || screen === "conversation") && (
        <section className="game-layout hallway-layout">
          <div className="main-column">
            <OfficeHallway mode={mode} onInteract={interactWithPlace} onBack={goHome} customCaseSummary={customCase?.challenge} customCasePlaceId={contact?.placeId} completedCases={completedCases} />

            {screen === "conversation" && contact && (
              <div className="conversation-panel" role="dialog" aria-labelledby="conversation-title">
                <div className="conversation-person">
                  <Avatar initials={contact.initials} color={contact.color} label={contact.name} />
                  <div>
                    <p className="eyebrow">{contact.placeName} · {contact.role}</p>
                    <h2 id="conversation-title">Gespräch mit {contact.name}</h2>
                  </div>
                </div>

                <blockquote>
                  „{individualDialogues[contact.id]?.text ?? "Welche Führungssituation möchtest du besprechen?"}“
                </blockquote>
                <p>
                  Beschreibe deinen Fall anonymisiert. Du kannst ihn vor dem Start noch prüfen.
                </p>

                <div className="conversation-actions">
                  <button className="primary-button" onClick={() => setScreen("form")}>
                    {individualDialogues[contact.id]?.button ?? "Situation einbringen"}
                  </button>
                  <button className="quiet-button" onClick={() => setScreen("map")}>
                    Später
                  </button>
                </div>
              </div>
            )}
          </div>          <aside className="strategy-panel">
            <div className="player-card">
              <div className="player-heading">
                <Avatar initials="DU" color="navy" label="Deine Spielfigur" />
                <div>
                  <span className="eyebrow">DEIN PROFIL</span>
                  <strong>Campus-Leitung</strong>
                  <span>Stufe {level} · {levelName}</span>
                </div>
              </div>
              <div className="xp-line">
                <span>Entwicklung</span>
                <span>{experience} EP</span>
              </div>
              <div className="stat-track xp-track">
                <span className="stat-fill" style={{ width: `${growth}%` }} />
              </div>
              <p className="mini-note">EP sind Spielfortschritt, keine Kompetenzmessung.</p>
            </div>

            <div className="strategy-card">
              <p className="eyebrow">UNTERNEHMENSKLIMA</p>
              <StatBar label="Vertrauen" value={stats.trust} />
              <StatBar label="Motivation" value={stats.motivation} />
              <StatBar label="Zielerreichung" value={stats.results} />
              <StatBar label="Sicherheit im Team" value={stats.safety} />
            </div>

            <div className="empire-card">
              <div className="empire-heading">
                <div>
                  <p className="eyebrow">DEIN AUFBAU</p>
                  <h2>Unternehmen entwickeln</h2>
                </div>
                <span className="empire-level">LVL {level}</span>
              </div>

              <div className="building-list">
                <div className="building-item">
                  <span className="building-icon">01</span>
                  <span><b>Teamzentrum</b><small>Vertrauen & Zusammenarbeit</small></span>
                  <span className="building-rank">
                    St. {Math.min(5, 1 + Math.floor(experience / 75))}
                  </span>
                </div>
                <div className="building-item">
                  <span className="building-icon">02</span>
                  <span><b>Ideenwerkstatt</b><small>Lernen & Veränderung</small></span>
                  <span className="building-rank">
                    St. {Math.min(5, 1 + Math.floor(experience / 125))}
                  </span>
                </div>
                <div className="building-item">
                  <span className="building-icon">03</span>
                  <span><b>Wirkungsbüro</b><small>Ziele & Verantwortung</small></span>
                  <span className="building-rank">
                    St. {Math.min(5, 1 + Math.floor(experience / 175))}
                  </span>
                </div>
              </div>
              <p className="mini-note">Missionen abschließen, um deinen Campus auszubauen.</p>
            </div>

              {mode === "individual" && individualResults.length > 0 && (
                <div className="strategy-card"><h2>Abgeschlossene eigene Fälle</h2>
                  {individualResults.map(r => <button key={r.caseId} className="quiet-button" onClick={() => void openCompletedCase({id:r.caseId,title:r.title,location:"Eigener Fall",situation:r.situation,roles:r.roles,challenge:r.challenge,options:[]}, "individual")}>Eigene Situation vom {r.completedAt || "gespeicherten Termin"} ansehen</button>)}
                </div>
              )}
              <div className="progress-card">
              <span className="progress-count">{completedCases.length}</span>
              <span>
                <b>Situationen abgeschlossen</b>
                <small>Dein persönlicher Weg</small>
              </span>
            </div>
          </aside>
        </section>
      )}

      {studyReady && screen === "form" && contact && (
        <section className="form-page">
          <button className="quiet-button back-link" onClick={() => setScreen("conversation")}>
            ← Zurück zum Gespräch
          </button>

          <div className="form-intro">
            <Avatar initials={contact.initials} color={contact.color} label={contact.name} />
            <div>
              <p className="eyebrow">{contact.name} · {contact.placeName}</p>
              <h1>Welche Situation möchtest du besprechen?</h1>
              <p>{contact.name} hört zu. Beschreibe den Fall ohne identifizierende Angaben.</p>
            </div>
          </div>

          <p className="privacy-warning">
            Bitte keine Namen, Unternehmensnamen, Gesundheitsdaten oder andere identifizierbare Informationen eingeben.
          </p>

          <form className="case-form" noValidate onSubmit={makeCustomPreview}
            onChange={(event) => {
              const target = event.target;
              if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
                setFormValues((previous) => ({ ...previous, [target.name]: target.value }));
                setFieldErrors((previous) => {
                if (!previous[target.name]) return previous;
                const next = { ...previous };
                delete next[target.name];
                return next;
              });
              }
            }}>
            <label>
              Welche Rollen waren beteiligt?
              <input
                name="roles"
                defaultValue={formValues.roles ?? ""}
                required
                maxLength={180}
                placeholder="Zum Beispiel: Führungskraft und zwei Teammitglieder"
              />
              {fieldErrors.roles && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.roles}</small>}
            </label>
            <label>
              Was war die zentrale Herausforderung?
              <textarea name="challenge" defaultValue={formValues.challenge ?? ""} required maxLength={500} rows={3} />
              {fieldErrors.challenge && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.challenge}</small>}
            </label>
            <label>
              Was geschah unmittelbar vor der Situation?
              <textarea name="context" defaultValue={formValues.context ?? ""} required maxLength={700} rows={3} />
              {fieldErrors.context && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.context}</small>}
            </label>
            <label>
              Welche Entscheidung musste getroffen werden?
              <textarea name="decision" defaultValue={formValues.decision ?? ""} required maxLength={500} rows={3} />
              {fieldErrors.decision && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.decision}</small>}
            </label>
            <label>
              Welche Informationen waren unsicher?
              <textarea name="uncertainty" defaultValue={formValues.uncertainty ?? ""} required maxLength={500} rows={3} />
              {fieldErrors.uncertainty && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.uncertainty}</small>}
            </label>
            <label>
              Welches Ziel verfolgte die Führungskraft?              <textarea name="goal" defaultValue={formValues.goal ?? ""} required maxLength={500} rows={3} />
              {fieldErrors.goal && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.goal}</small>}
            </label>
            <label>
              Wie hast du als Führungskraft die Situation tatsächlich gelöst?
              <textarea name="actualSolution" defaultValue={formValues.actualSolution ?? ""} required maxLength={1200} rows={5} placeholder="Beschreibe dein tatsächliches Vorgehen und deine Entscheidungen." />
              {fieldErrors.actualSolution && <small role="alert" style={{ color: "#a32b22", display: "block", marginTop: 6 }}>{fieldErrors.actualSolution}</small>}
            </label>
            <button className="primary-button" type="submit">Fallvorschau erstellen</button>
          </form>

          <p className="local-note">
            Bitte gib nur anonymisierte Angaben ein. Für die KI-Reflexion werden deine Eingaben an den Gemini-Dienst übermittelt.
          </p>
        </section>
      )}

      {studyReady && screen === "preview" && customCase && (
        <section className="form-page">
          <button className="quiet-button back-link" onClick={() => setScreen("form")}>
            ← Eingabe bearbeiten
          </button>
          <p className="eyebrow">DEIN FALL · VORSCHAU</p>
          <h1>Passt die Situation so?</h1>

          <div className="preview-card">
            <div className="preview-meta">
              <Avatar
                initials={contact?.initials ?? "K"}
                color={contact?.color ?? "teal"}
                label={contact?.name ?? "Kolleg*in"}
              />
              <span>Gespräch am Ort: {customCase.location}</span>
            </div>
            <h2>Beteiligte Rollen</h2>
            <p>{customCase.roles}</p>
            <h2>Herausforderung</h2>
            <p>{customCase.challenge}</p>
            <h2>Situationsbeschreibung</h2>
            <p className="preserve-lines">{customCase.situation}</p>
            <h2>Dein tatsächliches Vorgehen</h2>
            <p className="preserve-lines">{individualSolution}</p>
          </div>

          <div className="conversation-actions">
            <button className="primary-button" onClick={confirmCustomCase}>
              Bestätigen und besprechen
            </button>
            <button className="quiet-button" onClick={() => setScreen("form")}>
              Noch korrigieren
            </button>
          </div>
        </section>
      )}

      {resultLoading && <p role="status">Gespeichertes Ergebnis wird geladen ...</p>}
      {studyReady && screen === "scene" && activeCase && (
        <section className="scene-page">
          <button className="quiet-button back-link" onClick={returnToMap}>
            ← Zurück zum Campus
          </button>
          <div className="scene-header">
            <div>
              <p className="eyebrow">SITUATION · {activeCase.location.toUpperCase()}</p>
              <h1>{activeCase.title}</h1>
            </div>
            <span className="scene-status">{submittedSolution ? "Reflexion & Bewertung" : "Dein Vorgehen"}</span>
          </div>
          <div className="scene-grid">
            <article className="situation-card">
              <p className="eyebrow">WAS PASSIERT?</p>
              <p className="scene-copy preserve-lines">{activeCase.situation}</p>
              <div className="scene-divider" />
              <h2>Beteiligte Rollen</h2>
              <p>{activeCase.roles}</p>
              <h2>Führungsherausforderung</h2>
              <p>{activeCase.challenge}</p>
            </article>
            <div className="decision-column">
              {readOnlyResult ? (
                <div className="reflection-card">
                  <p className="eyebrow">ABGESCHLOSSEN · GESPEICHERT</p>
                  <h2>Deine ursprüngliche Antwort</h2>
                  <p className="preserve-lines">{readOnlyResult.solution}</p>
                  <h2>Deine KI-Reflexion</h2>
                  <p className="preserve-lines">{readOnlyResult.reflection}</p>
                  <h2>Deine fünf Bewertungen</h2>
                  <ol>{readOnlyResult.ratings.map((value, i) => <li key={i}>{reflectionItems[i]}: {value} von 5</li>)}</ol>
                  <button className="primary-button" onClick={returnToMap}>Zurück zur Übersicht</button>
                </div>
              ) : aiLoading ? (
                <div className="reflection-card" role="status">
                  <h2>KI-Reflexion wird erstellt ...</h2><p>{aiProgress}</p>
                </div>
              ) : aiError ? (
                <div className="reflection-card" role="alert">
                  <h2>Die Reflexion konnte nicht erstellt werden</h2><p>{aiError}</p>
                  {mode === "individual" && (
                    <button className="quiet-button" onClick={() => { setScreen("form"); setAiError(""); }}>
                      Angaben ergänzen oder korrigieren
                    </button>
                  )}
                  <button className="primary-button" onClick={() => activeCase && void reflectSolution(activeCase, mode === "individual" ? individualSolution : draftSolution)}>
                    Erneut versuchen
                  </button>
                </div>
              ) : !submittedSolution ? (
                <form className="reflection-card" onSubmit={submitSolution}>
                  <p className="eyebrow">DEINE ENTSCHEIDUNG</p>
                  <h2>Wie würdest du in dieser Situation als Führungskraft vorgehen?</h2>
                  <label htmlFor="free-solution">Beschreibe dein Vorgehen in eigenen Worten.</label>
                  <textarea id="free-solution" rows={8} maxLength={2500} minLength={20}
                    required value={draftSolution} onChange={(event) => setDraftSolution(event.target.value)}
                    placeholder="Ich würde zunächst ..." />
                  <p className="mini-note">Mindestens 20 Zeichen. Bitte keine identifizierenden Angaben eingeben.</p>
                  <button type="submit" className="primary-button" disabled={draftSolution.trim().length < 20 || aiLoading}>
                    Meine Entscheidung reflektieren
                  </button>
                </form>
              ) : (
                <>
                  <div className="reflection-card" aria-live="polite">
                    <p className="eyebrow">KI-REFLEXION · GEMINI</p>
                    <h2>Reflexion deiner Entscheidung</h2>
                    <h3>Dein Vorgehen</h3><p className="preserve-lines">{submittedSolution}</p>
                    <h3>KI-Rückmeldung</h3><p className="preserve-lines">{aiReflection}</p>
                  </div>
                  <form className="reflection-card survey-card" onSubmit={finishReflection}>
                    <p className="eyebrow">DEINE REFLEXIONSERFAHRUNG</p>
                    <h2>Wie hilfreich war die Rückmeldung?</h2>
                    <p>Bitte bewerte jede Aussage von 1 (trifft überhaupt nicht zu) bis 5 (trifft vollständig zu).</p>
                    {reflectionItems.map((item, index) => (
                      <fieldset key={item} className="survey-item">
                        <legend>{index + 1}. {item}</legend>
                        <div className="survey-scale">
                          {[1, 2, 3, 4, 5].map((value) => (
                            <label key={value}>
                              <input type="radio" name={`reflection-${index}`} value={value}
                                checked={ratings[index] === value} required
                                onChange={() => setRatings((previous) => ({ ...previous, [index]: value }))} />
                              <span>{value}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ))}
                    <p className="mini-note">Vorläufige, nicht validierte Demo-Items. Die fünf Bewertungen sowie eigene Antworten und KI-Reflexionen werden pseudonymisiert in Cloudflare D1 gespeichert.</p>
                    <button type="submit" className="primary-button" disabled={savingRating || reflectionItems.some((_, index) => !ratings[index])}>
                      Bewertung speichern und Situation abschließen
                    </button>
                    {savedMessage && <p role="status">{savedMessage}</p>}
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <span>LEADERSHIP JOURNEY</span>
        <span>Ein persönlicher Entwicklungsweg ohne Rangliste oder Vergleich.</span>
      </footer>
      </main>
    </>
  );
}
