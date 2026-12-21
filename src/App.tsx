import { useState, type FormEvent } from "react";
import WalkingMap from "./components/WalkingMap";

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

const PLACES = [
  { id: "hall", name: "Flur", detail: "Begegnungen im Arbeitsalltag" },
  { id: "entrance", name: "Eingang", detail: "Ankommen und Arbeitsbeginn" },
  { id: "meeting", name: "Meetingraum", detail: "Abstimmung und Zusammenarbeit" },
  { id: "workspace", name: "Teamfläche", detail: "Aufgaben und Arbeitslast" },
  { id: "project", name: "Projektbüro", detail: "Veränderung und neue Vorhaben" },
  { id: "office", name: "Leitungsbüro", detail: "Verantwortung und Entscheidungen" },
];

const STANDARD_CASES: LeadershipCase[] = [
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
        changes: { trust: 2, safety: 2, results: 0 },
      },
      {
        label: "Im Team zunächst verlässliche Übergaben vereinbaren",
        impact:
          "Das Team erhält kurzfristig mehr Orientierung. Die wiederholte Verspätung und die geltenden Erwartungen bleiben dabei noch offen.",
        reflection: "Wann und wie würdest du das Einzelgespräch nachholen?",
        changes: { trust: 0, motivation: 1, results: 2 },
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
        changes: { trust: 2, safety: 2, results: 0 },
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
        changes: { trust: 2, safety: 2, results: 0 },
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
        changes: { results: 2, trust: 0, motivation: -1 },
      },
    ],
  },
  {
    id: "ethics",
    title: "Entscheidung unter Druck",
    location: "Leitungsbüro",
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
    placeId: "office",
    placeName: "Büro",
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

const MAP_POSITION: Record<string, { left: string; top: string }> = {
  hall: { left: "25%", top: "16.7%" },
  entrance: { left: "75%", top: "16.7%" },
  meeting: { left: "25%", top: "50%" },
  workspace: { left: "75%", top: "50%" },
  project: { left: "25%", top: "83.3%" },
  office: { left: "75%", top: "83.3%" },
};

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
  return (
    <span
      className={`avatar avatar-${color}${small ? " avatar-small" : ""}`}
      aria-label={label}
      title={label}
    >
      {initials}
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
  const [playerPlace, setPlayerPlace] = useState("entrance");
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [experience, setExperience] = useState(0);
  const [completedCases, setCompletedCases] = useState<string[]>([]);
  const [customCase, setCustomCase] = useState<LeadershipCase | null>(null);

  function startMode(nextMode: Mode) {
    setMode(nextMode);
    setPlayerPlace("entrance");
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
    setPlayerPlace(PLACES.find((place) => place.name === item.location)?.id ?? "entrance");
    setActiveCase(item);
    setSelectedOption(null);
    setScreen("scene");
  }

  function meetColleague(colleague: Colleague) {
    setPlayerPlace(colleague.placeId);
    setContact(colleague);
    setScreen("conversation");
  }

  function openCustomForm() {
    setScreen("form");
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
    setScreen("scene");
  }

  function chooseOption(option: DecisionOption) {
    if (!activeCase || selectedOption) return;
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

  const level = experience >= 250 ? 3 : experience >= 100 ? 2 : 1;
  const levelName = ["", "Neue Führungskraft", "Teamgestalter*in", "Bereichsarchitekt*in"][level];
  const growth = Math.min(100, experience % 100);
  const markerPosition = MAP_POSITION[playerPlace] ?? MAP_POSITION.entrance;
  const markerStyle = {
    left: markerPosition.left,
    top: markerPosition.top,
  } satisfies CSSProperties;

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label="Zur Startseite">
          <span className="brand-mark">L</span>
          <span>LEADERSHIP <b>JOURNEY</b></span>
        </button>
        <div className="topbar-right">
          <span className="mode-indicator">
            {mode === "standard" ? "UNTERNEHMENSWEG" : "KOLLEGIALE BERATUNG"}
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
                <span className="mode-index">01 / STANDARD</span>
                <strong>Vorgegebene Fälle</strong>
                <span>Erkunde das Unternehmen und entdecke Situationen aus dem Führungsalltag.</span>
                <span className="card-link">Unternehmen betreten <b>→</b></span>
              </button>
              <button className="mode-card individual-card" onClick={() => startMode("individual")}>
                <span className="mode-index">02 / INDIVIDUELL</span>
                <strong>Eigene Situation</strong>
                <span>Triff Kolleg*innen und bringe einen anonymisierten Fall ins Gespräch ein.</span>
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

      {screen === "map" && (
        <section className="game-layout">
          <div className="main-column">
            <div className="section-title">
              <div>
                <p className="eyebrow">{mode === "standard" ? "KAPITEL 01 · ALLTAG" : "KAPITEL 01 · BEGEGNUNGEN"}</p>
                <h1>{mode === "standard" ? "Unternehmenscampus" : "Kolleg*innen treffen"}</h1>
              </div>
              <button className="quiet-button" onClick={goHome}>Modus wechseln</button>
            </div>

            <div className="map-instructions">
              <span className="instruction-icon">↗</span>
              <div>
                <strong>{mode === "standard" ? "Wähle einen Ort auf dem Campus." : "Suche dir einen Gesprächsort aus."}</strong>
                <span>
                  {mode === "standard"
                    ? "Deine Figur bewegt sich zum Ort der Führungssituation."
                    : "Drei Kolleg*innen warten im Büro, an der Kaffeeküche und im Meetingraum."}
                </span>
              </div>
            </div>

            <div className="campus-map" aria-label="Interaktive Karte des Unternehmens">
              <div className="map-header">
                <span>HAUPTGEBÄUDE</span>
                <span>FÜHRUNGSCAMPUS / EBENE 02</span>
              </div>
              <div className="map-grid">
                {PLACES.map((place) => {
                  const standardCase = STANDARD_CASES.find((item) => item.location === place.name);
                  const colleague = COLLEAGUES.find((person) => person.placeId === place.id);
                  const current = playerPlace === place.id;

                  return (
                    <button
                      className={`room-card${current ? " room-current" : ""}`}
                      key={place.id}
                      onClick={() => {
                        if (mode === "standard" && standardCase) enterStandardCase(standardCase);
                        if (mode === "individual" && colleague) meetColleague(colleague);
                        if (mode === "individual" && !colleague) setPlayerPlace(place.id);
                      }}
                      aria-label={
                        mode === "standard"
                          ? `${place.name}: ${standardCase?.title ?? "Ort erkunden"}`
                          : `${place.name}${colleague ? `, Gespräch mit ${colleague.name}` : ""}`
                      }
                    >
                      <span className="room-topline">
                        <span className="room-code">{place.id.toUpperCase().slice(0, 3)}</span>
                        {standardCase && mode === "standard" && (
                          <span className={`event-dot${completedCases.includes(standardCase.id) ? " event-done" : ""}`}>
                            {completedCases.includes(standardCase.id) ? "✓" : "!"}
                          </span>
                        )}
                      </span>
                      <span className="room-name">{place.name}</span>
                      <span className="room-detail">
                        {mode === "standard" ? standardCase?.title ?? place.detail : colleague?.role ?? place.detail}
                      </span>
                      {colleague && mode === "individual" && (
                        <span className="colleague-chip">
                          <Avatar initials={colleague.initials} color={colleague.color} label={colleague.name} small />
                          <span>{colleague.name} · sprechen</span>
                        </span>
                      )}
                      {current && (
                        <span className="player-on-map">
                          <Avatar initials="DU" color="navy" label="Deine Spielfigur" small />
                          <span>Du bist hier</span>
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="player-token" style={markerStyle} aria-hidden="true">
                  <Avatar initials="DU" color="navy" label="Deine Spielfigur" />
                  <span>DU</span>
                </div>
              </div>
              <div className="map-footer">
                <span><i className="legend-dot legend-event" /> Situation verfügbar</span>
                <span><i className="legend-dot legend-you" /> Deine Position</span>
                <span>Tippen oder klicken zum Bewegen</span>
              </div>
            </div>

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
                <p>Beschreibe deinen Fall anonymisiert. Du kannst ihn vor dem Start noch prüfen.</p>
                <div className="conversation-actions">
                  <button className="primary-button" onClick={openCustomForm}>Situation einbringen</button>
                  <button className="quiet-button" onClick={() => setScreen("map")}>Später</button>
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
              <div className="xp-line"><span>Entwicklung</span><span>{experience} EP</span></div>
              <div className="stat-track xp-track"><span className="stat-fill" style={{ width: `${growth}%` }} /></div>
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
                  <span className="building-rank">St. {Math.min(5, 1 + Math.floor(experience / 75))}</span>
                </div>
                <div className="building-item">
                  <span className="building-icon">02</span>
                  <span><b>Ideenwerkstatt</b><small>Lernen & Veränderung</small></span>
                  <span className="building-rank">St. {Math.min(5, 1 + Math.floor(experience / 125))}</span>
                </div>
                <div className="building-item">
                  <span className="building-icon">03</span>
                  <span><b>Wirkungsbüro</b><small>Ziele & Verantwortung</small></span>
                  <span className="building-rank">St. {Math.min(5, 1 + Math.floor(experience / 175))}</span>
                </div>
              </div>
              <p className="mini-note">Missionen abschließen, um deinen Campus auszubauen.</p>
            </div>

            <div className="progress-card">
              <span className="progress-count">{completedCases.length}</span>
              <span><b>Situationen abgeschlossen</b><small>Dein persönlicher Weg</small></span>
            </div>
          </aside>
        </section>
      )}

      {screen === "form" && contact && (
        <section className="form-page">
          <button className="quiet-button back-link" onClick={() => setScreen("conversation")}>← Zurück zum Gespräch</button>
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
              <input name="roles" required maxLength={180} placeholder="Zum Beispiel: Führungskraft und zwei Teammitglieder" />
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
          <p className="local-note">Die Eingabe wird in dieser Version nur im Arbeitsspeicher der Seite verarbeitet. Es wird keine externe KI oder API verwendet.</p>
        </section>
      )}

      {screen === "preview" && customCase && (
        <section className="form-page">
          <button className="quiet-button back-link" onClick={() => setScreen("form")}>← Eingabe bearbeiten</button>
          <p className="eyebrow">DEIN FALL · VORSCHAU</p>
          <h1>Passt die Situation so?</h1>
          <div className="preview-card">
            <div className="preview-meta">
              <Avatar initials={contact?.initials ?? "K"} color={contact?.color ?? "teal"} label={contact?.name ?? "Kolleg*in"} />
              <span>Gespräch am Ort: {customCase.location}</span>
            </div>
            <h2>Beteiligte Rollen</h2><p>{customCase.roles}</p>
            <h2>Herausforderung</h2><p>{customCase.challenge}</p>
            <h2>Situationsbeschreibung</h2><p className="preserve-lines">{customCase.situation}</p>
          </div>
          <div className="conversation-actions">
            <button className="primary-button" onClick={confirmCustomCase}>Bestätigen und besprechen</button>
            <button className="quiet-button" onClick={() => setScreen("form")}>Noch korrigieren</button>
          </div>
        </section>
      )}

      {screen === "scene" && activeCase && (
        <section className="scene-page">
          <button className="quiet-button back-link" onClick={() => {
            setScreen("map");
            setActiveCase(null);
            setSelectedOption(null);
          }}>← Zurück zum Campus</button>
          <div className="scene-header">
            <div>
              <p className="eyebrow">SITUATION · {activeCase.location.toUpperCase()}</p>
              <h1>{activeCase.title}</h1>
            </div>
            <span className="scene-status">{selectedOption ? "Entscheidung reflektieren" : "Dein nächster Schritt"}</span>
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

              {selectedOption && (
                <div className="consequence-card" aria-live="polite">
                  <p className="eyebrow">MÖGLICHER VERLAUF</p>
                  <p>{selectedOption.impact}</p>
                  <div className="impact-list">
                    {Object.entries(selectedOption.changes).map(([key, value]) => {
                      const label: Record<string, string> = {
                        trust: "Vertrauen",
                        motivation: "Motivation",
                        results: "Zielerreichung",
                        safety: "Sicherheit",
                      };
                      return (
                        <span className={value >= 0 ? "impact-positive" : "impact-negative"} key={key}>
                          {label[key]} {value >= 0 ? "+" : ""}{value}
                        </span>
                      );
                    })}
                  </div>
                  <div className="reflection-box">
                    <b>Perspektivwechsel</b>
                    <span>{selectedOption.reflection}</span>
                  </div>
                  <div className="earned-points">✦ +25 Erfahrungspunkte</div>
                  <button className="primary-button return-button" onClick={() => {
                    setScreen("map");
                    setActiveCase(null);
                    setSelectedOption(null);
                  }}>Zurück ins Unternehmen</button>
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
