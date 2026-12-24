import { useEffect, useState, type FormEvent } from "react";
import OfficeHallway from "./components/OfficeHallway";
import { GAME_CONFIG } from "./data/gameConfig";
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

type Screen = "home" | "map" | "conversation" | "form" | "preview" | "scene";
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
        impact:
          "Das schafft Verbindlichkeit. Ohne Klärung von Hindernissen kann die Veränderung jedoch nur formal umgesetzt werden.",
        reflection: "Welche Unterstützung braucht das Team für den ersten Umsetzungsschritt?",
        changes: { results: 2, motivation: -1 },
      },
    ],
  },
  {
    id: "ethics",
    title: "Entscheidung unter Druck",
    location: "Büro",
    situation:
      "Ein wichtiger Auftrag ist gefährdet. Im Team steht der Vorschlag im Raum, eine bekannte Einschränkung eines Produkts in der Kundenkommunikation nicht zu erwähnen.",
    roles: "Führungskraft, Team, Kund*in, Geschäftsleitung",
    challenge: "Wirtschaftliche Folgen, Transparenz und Verantwortung abwägen.",
    options: [
      {
        label: "Fakten und Zuständigkeiten vor einer Zusage prüfen",
        impact:
          "Die Entscheidung stützt sich auf eine belastbarere Grundlage. Das kann Zeit kosten und den Auftrag verzögern.",
        reflection: "Welche Information muss vor der Entscheidung unbedingt geklärt sein?",
        changes: { trust: 2, results: -1, safety: 1 },
      },
      {
        label: "Eine transparente Alternative für den Kunden ausarbeiten",
        impact:
          "Offene Kommunikation kann Vertrauen schützen und eine tragfähige Lösung ermöglichen. Die Abstimmung im Team wird wichtig.",
        reflection: "Wie verbindest du Transparenz mit einem konkreten Lösungsvorschlag?",
        changes: { trust: 3, safety: 1, results: 1 },
      },
      {
        label: "Die zuständigen Fachstellen und Entscheidenden einbeziehen",
        impact:
          "Relevantes Fachwissen kommt in die Abwägung. Halte zugleich fest, wer die abschließende Entscheidung verantwortet.",
        reflection: "Wer muss beteiligt sein und wer trägt die Entscheidung?",
        changes: { trust: 1, results: 1, safety: 1 },
      },
    ],
  },
];

const COLLEAGUES: Colleague[] = [
  {
    id: "sam",
    name: "Sam",
    role: "Projektleitung",
    placeId: "workspace",
    placeName: "Büroflur",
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
    name: "Noa",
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
  const [selectedOption, setSelectedOption] = useState<DecisionOption | null>(null);
  const [contact, setContact] = useState<Colleague | null>(null);
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [experience, setExperience] = useState(0);
  const [completedCases, setCompletedCases] = useState<string[]>([]);
  const [customCase, setCustomCase] = useState<LeadershipCase | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(GAME_CONFIG.timer.durationSeconds);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (screen !== "scene" || selectedOption || timedOut || !GAME_CONFIG.timer.enabled) {
      return;
    }

    const timerId = window.setInterval(() => {
      setTimeLeft((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(timerId);
          setTimedOut(true);
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [screen, selectedOption, timedOut]);

  function startMode(nextMode: Mode) {
    setMode(nextMode);
    setActiveCase(null);
    setSelectedOption(null);
    setContact(null);
    setCustomCase(null);
    setScreen("map");
  }

  function goHome() {
    setScreen("home");
    setActiveCase(null);
    setSelectedOption(null);
    setContact(null);
  }

  function enterStandardCase(item: LeadershipCase) {
    setActiveCase(item);
    setSelectedOption(null);
    setTimeLeft(GAME_CONFIG.timer.durationSeconds);
    setTimedOut(false);
    setScreen("scene");
  }

  function meetColleague(colleague: Colleague) {
    setContact(colleague);
    setScreen("conversation");
  }

  function interactWithPlace(placeId: string) {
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
    const get = (key: string) => String(data.get(key) ?? "").trim();

    const roles = get("roles");
    const challenge = get("challenge");
    const context = get("context");
    const decision = get("decision");
    const uncertainty = get("uncertainty");
    const goal = get("goal");

    if (![roles, challenge, context, decision, uncertainty, goal].every(Boolean)) {
      return;
    }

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
    if (!customCase) return;
    setActiveCase(customCase);
    setSelectedOption(null);
    setTimeLeft(GAME_CONFIG.timer.durationSeconds);
    setTimedOut(false);
    setScreen("scene");
  }

  function chooseOption(option: DecisionOption) {
    if (!activeCase || selectedOption || timedOut) return;

    setSelectedOption(option);

    setStats((previous) => {
      const updated = { ...previous };

      for (const [key, change] of Object.entries(option.changes)) {
        const statKey = key as StatName;
        updated[statKey] = Math.max(0, Math.min(100, updated[statKey] + (change ?? 0)));
      }

      return updated;
    });

    setExperience((previous) => previous + 25);
    setCompletedCases((previous) =>
      previous.includes(activeCase.id) ? previous : [...previous, activeCase.id],
    );
  }

  function returnToMap() {
    setScreen("map");
    setActiveCase(null);
    setSelectedOption(null);
    setTimedOut(false);
  }

  const level = experience >= 250 ? 3 : experience >= 100 ? 2 : 1;
  const levelName = ["", "Neue Führungskraft", "Teamgestalter*in", "Bereichsarchitekt*in"][level];
  const growth = Math.min(100, experience % 100);
  const timerPercent = (timeLeft / GAME_CONFIG.timer.durationSeconds) * 100;
  const timerText = `${Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0")}:${(timeLeft % 60).toString().padStart(2, "0")}`;

  return (
    <main
      {/* Smartphone-Hinweis im Hochformat */}

<div
  className="mobile-landscape-notice"
  role="status"
>
  <div className="mobile-landscape-content">

    <span
      className="mobile-landscape-icon"
      aria-hidden="true"
    >
      📱
    </span>

    <h2>Bitte drehe dein Smartphone</h2>

    <p>
      Für eine optimale Darstellung des Serious Games
      verwende dein Smartphone bitte im Querformat.
    </p>

    <p>
      Sobald du dein Smartphone drehst,
      kannst du das Spiel fortsetzen.
    </p>

  </div>
</div>
  className={`app-shell app-screen-${screen}${
    screen === "map" || screen === "conversation"
      ? " app-shell-hallway"
      : ""
  }`}
>
      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label="Zur Startseite">
          <span className="brand-mark">L</span>
          <span>LEADERSHIP <b>JOURNEY</b></span>
        </button>
        <div className="topbar-right">
          <span className="mode-indicator">
            {mode === "standard" ? "UNTERNEHMENSCAMPUS" : "KOLLEGIALE BERATUNG"}
          </span>
          <span className="experience-pill">✦ {experience} EP</span>
        </div>
      </header>

      {screen === "home" && (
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
                <span className="mode-description">Erkunde den Unternehmenscampus und meistere sechs vorbereitete Führungssituationen.</span>
                <span className="mode-feature">6 Missionen · klare Lernziele</span>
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

      {(screen === "map" || screen === "conversation") && (
        <section className="game-layout hallway-layout">
          <div className="main-column">
            <OfficeHallway mode={mode} onInteract={interactWithPlace} onBack={goHome} customCaseSummary={customCase?.challenge} customCasePlaceId={contact?.placeId} />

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
                  „Gut, dass du da bist. Welche Führungssituation möchtest du heute mit mir besprechen?“
                </blockquote>
                <p>
                  Beschreibe deinen Fall anonymisiert. Du kannst ihn vor dem Start noch prüfen.
                </p>

                <div className="conversation-actions">
                  <button className="primary-button" onClick={() => setScreen("form")}>
                    Situation einbringen
                  </button>
                  <button className="quiet-button" onClick={() => setScreen("map")}>
                    Später
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="strategy-panel">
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

      {screen === "form" && contact && (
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

          <form className="case-form" onSubmit={makeCustomPreview}>
            <label>
              Welche Rollen waren beteiligt?
              <input
                name="roles"
                required
                maxLength={180}
                placeholder="Zum Beispiel: Führungskraft und zwei Teammitglieder"
              />
            </label>
            <label>
              Was war die zentrale Herausforderung?
              <textarea name="challenge" required maxLength={500} rows={3} />
            </label>
            <label>
              Was geschah unmittelbar vor der Situation?
              <textarea name="context" required maxLength={700} rows={3} />
            </label>
            <label>
              Welche Entscheidung musste getroffen werden?
              <textarea name="decision" required maxLength={500} rows={3} />
            </label>
            <label>
              Welche Informationen waren unsicher?
              <textarea name="uncertainty" required maxLength={500} rows={3} />
            </label>
            <label>
              Welches Ziel verfolgte die Führungskraft?
              <textarea name="goal" required maxLength={500} rows={3} />
            </label>
            <button className="primary-button" type="submit">Fallvorschau erstellen</button>
          </form>

          <p className="local-note">
            Die Eingabe wird in dieser Version nur im Arbeitsspeicher der Seite verarbeitet.
            Es wird keine externe KI oder API verwendet.
          </p>
        </section>
      )}

      {screen === "preview" && customCase && (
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

      {screen === "scene" && activeCase && (
        <section className="scene-page">
          <button className="quiet-button back-link" onClick={returnToMap}>
            ← Zurück zum Campus
          </button>

          <div className="scene-header">
            <div>
              <p className="eyebrow">SITUATION · {activeCase.location.toUpperCase()}</p>
              <h1>{activeCase.title}</h1>
            </div>
            <span className="scene-status">
              {timedOut
                ? "Zeit abgelaufen"
                : selectedOption
                  ? "Entscheidung reflektieren"
                  : "Dein nächster Schritt"}
            </span>
          </div>

          <div className={`decision-timer${timeLeft <= GAME_CONFIG.timer.warningAtSeconds ? " timer-warning" : ""}`}>
            <div className="timer-copy">
              <span className="timer-clock" aria-hidden="true">◷</span>
              <div>
                <strong>{timedOut ? "Keine rechtzeitige Entscheidung" : `Noch ${timerText}`}</strong>
                <span>
                  {timedOut
                    ? "Das Zögern kann die Situation beeinflussen."
                    : timeLeft <= GAME_CONFIG.timer.warningAtSeconds
                      ? "Noch 30 Sekunden – wähle in deinem Tempo."
                      : "Nimm dir einen Moment für deine Entscheidung."}
                </span>
              </div>
            </div>
            <div className="timer-track" role="progressbar" aria-label="Verbleibende Entscheidungszeit" aria-valuenow={timeLeft} aria-valuemin={0} aria-valuemax={GAME_CONFIG.timer.durationSeconds}>
              <span style={{ width: `${timerPercent}%` }} />
            </div>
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
              <div className="role-avatars">
                <Avatar initials="DU" color="navy" label="Du" />
                <Avatar initials="T" color="teal" label="Teammitglied" />
                <Avatar initials="T" color="gold" label="Team" />
              </div>
            </article>

            <div className="decision-column">
              <div className="decision-heading">
                <span className="step-number">01</span>
                <div>
                  <p className="eyebrow">ENTSCHEIDUNG</p>
                  <h2>Wie möchtest du vorgehen?</h2>
                </div>
              </div>

              <div className="decision-list">
                {activeCase.options.map((option, index) => (
                  <button
                    className={`decision-option${selectedOption === option ? " option-selected" : ""}`}
                    key={option.label}
                    onClick={() => chooseOption(option)}
                    disabled={selectedOption !== null}
                    aria-pressed={selectedOption === option}
                  >
                    <span className="option-index">0{index + 1}</span>
                    <span className="option-text">{option.label}</span>
                    <span className="option-arrow">{selectedOption === option ? "✓" : "→"}</span>
                  </button>
                ))}
              </div>

              {timedOut && (
                <div className="consequence-card timeout-card" aria-live="polite">
                  <p className="eyebrow">ZEITABLAUF · MÖGLICHE FOLGE</p>
                  <p>
                    Während keine Entscheidung getroffen wird, können sich Erwartungen
                    verfestigen oder andere Beteiligte selbst handeln. Das ist keine
                    Bewertung – es ist ein möglicher Verlauf dieser Situation.
                  </p>
                  <div className="reflection-box">
                    <b>Kurze Reflexion</b>
                    <span>Was hat dich in diesem Moment zögern lassen?</span>
                  </div>
                  <button className="primary-button return-button" onClick={returnToMap}>
                    Zurück ins Unternehmen
                  </button>
                </div>
              )}

              {selectedOption && (
                <div className="consequence-card" aria-live="polite">
                  <p className="eyebrow">MÖGLICHER VERLAUF</p>
                  <p>{selectedOption.impact}</p>

                  <div className="impact-list">
                    {(Object.entries(selectedOption.changes) as [StatName, number][]).map(
                      ([key, value]) => {
                        const labels: Record<StatName, string> = {
                          trust: "Vertrauen",
                          motivation: "Motivation",
                          results: "Zielerreichung",
                          safety: "Sicherheit",
                        };

                        return (
                          <span
                            className={value >= 0 ? "impact-positive" : "impact-negative"}
                            key={key}
                          >
                            {labels[key]} {value >= 0 ? "+" : ""}{value}
                          </span>
                        );
                      },
                    )}
                  </div>

                  <div className="reflection-box">
                    <b>Perspektivwechsel</b>
                    <span>{selectedOption.reflection}</span>
                  </div>

                  <div className="earned-points">✦ +25 Erfahrungspunkte</div>
                  <button className="primary-button return-button" onClick={returnToMap}>
                    Zurück ins Unternehmen
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="assessment-note">
            Gezeigte Folgen sind mögliche Verläufe zur Reflexion – keine objektive Bewertung deiner Führungskompetenz.
          </p>
        </section>
      )}

      <footer className="site-footer">
        <span>LEADERSHIP JOURNEY</span>
        <span>Ein persönlicher Entwicklungsweg ohne Rangliste oder Vergleich.</span>
      </footer>
    </main>
  );
}
