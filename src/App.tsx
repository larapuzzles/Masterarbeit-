import { useState, type FormEvent } from "react";
import "./App.css";

type Option = {
  label: string;
  outcome: string;
  reflection: string;
};

type Mission = {
  title: string;
  theme: string;
  situation: string;
  roles: string;
  challenge: string;
  options: Option[];
};

type Screen = "home" | "missions" | "individual-form" | "preview" | "mission";

const standardMissions: Mission[] = [
  {
    title: "Schwieriges Feedbackgespräch",
    theme: "Feedback",
    situation:
      "Ein erfahrenes Teammitglied kommt seit Wochen wiederholt zu spät und beteiligt sich kaum noch an Besprechungen. Andere im Team übernehmen zusätzliche Aufgaben. Die Ursache ist unklar.",
    roles: "Führungskraft, Teammitglied, Team",
    challenge: "Leistung ansprechen und zugleich die Perspektive des Teammitglieds verstehen.",
    options: [
      {
        label: "Beobachtungen und Auswirkungen klar ansprechen",
        outcome:
          "Du benennst konkrete Beispiele und ihre Auswirkungen auf das Team. Das schafft Orientierung; die direkte Ansprache kann zunächst unangenehm sein.",
        reflection: "Wie kannst du Klarheit schaffen und gleichzeitig Raum für die Sicht des Gegenübers lassen?",
      },
      {
        label: "Zuerst nach der Sicht des Teammitglieds fragen",
        outcome:
          "Du beginnst mit einer offenen Frage. Dadurch können bisher unbekannte Informationen sichtbar werden; Erwartungen und Auswirkungen müssen möglicherweise später ausdrücklich geklärt werden.",
        reflection: "Welche Informationen brauchst du, bevor ihr nächste Schritte vereinbart?",
      },
      {
        label: "Die Situation zunächst weiter beobachten",
        outcome:
          "Du vermeidest eine vorschnelle Einordnung. Gleichzeitig bleibt die Mehrbelastung im Team bestehen und Erwartungen bleiben vorerst unklar.",
        reflection: "Woran würdest du erkennen, dass weiteres Abwarten nicht mehr hilfreich ist?",
      },
    ],
  },
  {
    title: "Konflikt zwischen Teammitgliedern",
    theme: "Teamkonflikte",
    situation:
      "Zwei erfahrene Mitarbeitende widersprechen sich wiederholt in Besprechungen. Die Zusammenarbeit bei gemeinsamen Aufgaben stockt, und andere Teammitglieder halten sich zunehmend zurück.",
    roles: "Führungskraft, zwei Teammitglieder, übriges Team",
    challenge: "Den Konflikt klären, ohne vorschnell Partei zu ergreifen.",
    options: [
      {
        label: "Mit beiden Beteiligten ein strukturiertes Gespräch führen",
        outcome:
          "Beide Perspektiven erhalten Raum. Das braucht Zeit und gelingt nur, wenn konkrete Beobachtungen und gemeinsame Arbeitsziele im Mittelpunkt stehen.",
        reflection: "Wie würdest du sicherstellen, dass beide Beteiligten gehört werden?",
      },
      {
        label: "Zunächst getrennte Gespräche führen",
        outcome:
          "Einzelgespräche können Hintergründe sichtbar machen. Es besteht aber das Risiko, dass unterschiedliche Erwartungen an Vertraulichkeit entstehen.",
        reflection: "Welche Informationen würdest du anschließend transparent zusammenführen?",
      },
      {
        label: "Klare Regeln für die Zusammenarbeit vereinbaren",
        outcome:
          "Gemeinsame Regeln schaffen kurzfristig Orientierung. Die Ursachen des Konflikts können dabei zunächst ungelöst bleiben.",
        reflection: "Wie könntest du überprüfen, ob die Regeln die Zusammenarbeit tatsächlich verbessern?",
      },
    ],
  },
  {
    title: "Widerstand gegen eine Veränderung",
    theme: "Veränderung",
    situation:
      "Ein neues digitales Verfahren soll eingeführt werden. Mehrere erfahrene Mitarbeitende äußern Zweifel und nutzen weiterhin die bisherigen Abläufe.",
    roles: "Führungskraft, Mitarbeitende, Projektverantwortliche",
    challenge: "Bedenken ernst nehmen und zugleich die Umsetzung voranbringen.",
    options: [
      {
        label: "Bedenken sammeln und konkrete Hindernisse prüfen",
        outcome:
          "Du erhältst Hinweise auf praktische Hürden. Die Klärung kostet Zeit und sollte mit einem nächsten Umsetzungsschritt verbunden werden.",
        reflection: "Welche Bedenken sind Hinweise auf echte Risiken und welche auf fehlende Orientierung?",
      },
      {
        label: "Ein begrenztes Pilotprojekt vereinbaren",
        outcome:
          "Ein Pilot kann Erfahrungen liefern und Unsicherheit senken. Auswahl und Kriterien für den Versuch sollten nachvollziehbar sein.",
        reflection: "Woran würdet ihr gemeinsam erkennen, ob der Pilot hilfreich ist?",
      },
      {
        label: "Erwartungen und Zeitplan deutlich machen",
        outcome:
          "Das schafft Verbindlichkeit. Ohne Unterstützung oder Klärung von Hindernissen kann die Veränderung jedoch nur formal umgesetzt werden.",
        reflection: "Welche Unterstützung braucht das Team, damit aus der Erwartung praktikables Handeln wird?",
      },
    ],
  },
  {
    title: "Überlastung eines leistungsstarken Teammitglieds",
    theme: "Überlastung",
    situation:
      "Eine sehr leistungsstarke Person übernimmt regelmäßig zusätzliche Aufgaben und liefert weiterhin gute Ergebnisse. Sie wirkt zunehmend erschöpft, spricht Belastung aber nicht selbst an.",
    roles: "Führungskraft, Teammitglied, übriges Team",
    challenge: "Arbeitsfähigkeit erhalten und Aufgaben fair verteilen.",
    options: [
      {
        label: "Aufgaben und Prioritäten gemeinsam durchgehen",
        outcome:
          "Die Arbeitslast wird konkret sichtbar und Prioritäten können angepasst werden. Dafür braucht es möglicherweise schwierige Entscheidungen zu Umfang oder Terminen.",
        reflection: "Welche Aufgaben könnten entfallen, verschoben oder anders verteilt werden?",
      },
      {
        label: "Direkt Unterstützung im Team organisieren",
        outcome:
          "Die Entlastung kann schnell beginnen. Kläre mit der betroffenen Person, welche Unterstützung tatsächlich passt und wie die Verteilung nachvollziehbar bleibt.",
        reflection: "Wie kannst du Unterstützung anbieten, ohne der Person die Mitsprache zu nehmen?",
      },
      {
        label: "Ein vertrauliches Gespräch über die Arbeitssituation führen",
        outcome:
          "Ein geschütztes Gespräch kann Belastungen und Bedürfnisse sichtbar machen. Vereinbarte Veränderungen sollten anschließend konkret und überprüfbar sein.",
        reflection: "Wie würdest du aus dem Gespräch konkrete nächste Schritte ableiten?",
      },
    ],
  },
  {
    title: "Ethische Entscheidung unter wirtschaftlichem Druck",
    theme: "Ethische Entscheidungen",
    situation:
      "Ein wichtiger Auftrag ist gefährdet. Im Team wird vorgeschlagen, eine bekannte Einschränkung eines Produkts in der Kundenkommunikation nicht zu erwähnen.",
    roles: "Führungskraft, Team, Kunde, Geschäftsleitung",
    challenge: "Wirtschaftliche Folgen, Transparenz und Verantwortung gegeneinander abwägen.",
    options: [
      {
        label: "Sachverhalt und mögliche Folgen vor einer Zusage prüfen",
        outcome:
          "Du gewinnst eine belastbarere Grundlage für die Entscheidung. Der Auftrag kann dadurch verzögert werden.",
        reflection: "Welche Informationen und Zuständigkeiten müssen vor einer Entscheidung geklärt sein?",
      },
      {
        label: "Eine transparente Alternative für den Kunden ausarbeiten",
        outcome:
          "Eine offene Kommunikation kann Vertrauen schützen und eine tragfähige Lösung ermöglichen. Sie verlangt eine klare Abstimmung im Team.",
        reflection: "Wie lässt sich Transparenz mit einem konkreten Lösungsvorschlag verbinden?",
      },
      {
        label: "Die Entscheidung mit zuständigen Stellen abstimmen",
        outcome:
          "Du beziehst relevantes Fachwissen und Verantwortung ein. Achte darauf, dass die Abstimmung nicht dazu führt, dass die Entscheidung ohne klare Zuständigkeit bleibt.",
        reflection: "Wer muss beteiligt sein, und wer trägt am Ende die Entscheidung?",
      },
    ],
  },
  {
    title: "Delegation mit klarer Verantwortung",
    theme: "Delegation",
    situation:
      "Ein wichtiges Projekt beansprucht viel Zeit der Führungskraft. Ein erfahrenes Teammitglied könnte einen Teil übernehmen, hat aber noch wenig Erfahrung mit dieser Art von Verantwortung.",
    roles: "Führungskraft, Teammitglied, Projektteam",
    challenge: "Verantwortung übertragen und angemessene Unterstützung vereinbaren.",
    options: [
      {
        label: "Aufgabe, Entscheidungsspielraum und Check-ins vereinbaren",
        outcome:
          "Die Verantwortung ist klarer und Unterstützung planbar. Zu häufige Check-ins könnten den eigenen Entscheidungsspielraum wieder einengen.",
        reflection: "Welche Entscheidungen kann das Teammitglied selbst treffen?",
      },
      {
        label: "Mit einem begrenzten Teilauftrag beginnen",
        outcome:
          "Ein überschaubarer Einstieg ermöglicht gemeinsames Lernen. Die Aufgabe sollte einen sinnvollen Verantwortungsbereich enthalten.",
        reflection: "Wie könnte der Teilauftrag wachsen, wenn er gut läuft?",
      },
      {
        label: "Das gewünschte Ergebnis definieren und Spielraum lassen",
        outcome:
          "Das Teammitglied erhält Gestaltungsspielraum. Erfolgskriterien, Ressourcen und Eskalationswege sollten dennoch verständlich sein.",
        reflection: "Welche Leitplanken braucht es, ohne den Lösungsweg vorzugeben?",
      },
    ],
  },
];

const individualOptions: Option[] = [
  {
    label: "Beteiligte Perspektiven zuerst klären",
    outcome:
      "Du schaffst Raum, um unterschiedliche Sichtweisen und offene Fragen zu verstehen. Vereinbare anschließend einen konkreten nächsten Schritt.",
    reflection: "Wessen Perspektive könnte dir noch fehlen?",
  },
  {
    label: "Ein klares, begrenztes Vorgehen vereinbaren",
    outcome:
      "Ein konkreter Schritt schafft Orientierung. Prüfe, ob die Beteiligten die nötigen Informationen und Ressourcen dafür haben.",
    reflection: "Woran würdest du erkennen, dass das Vorgehen funktioniert?",
  },
  {
    label: "Optionen und Risiken gemeinsam abwägen",
    outcome:
      "Die Abwägung macht Annahmen sichtbar. Sie sollte mit einer Entscheidung oder einem Zeitpunkt für die Entscheidung enden.",
    reflection: "Welche Annahme beeinflusst deine Abwägung am stärksten?",
  },
];

const emptyForm = {
  roles: "",
  challenge: "",
  precedingEvents: "",
  decision: "",
  uncertainty: "",
  goal: "",
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [customMission, setCustomMission] = useState<Mission | null>(null);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);

  function openMission(mission: Mission) {
    setActiveMission(mission);
    setSelectedOption(null);
    setScreen("mission");
  }

  function createIndividualScenario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const value = (key: string) => String(formData.get(key) ?? "").trim();

    const scenario: Mission = {
      title: "Dein individueller Fall",
      theme: "Individuelle Situation",
      roles: value("roles"),
      challenge: value("challenge"),
      situation: [
        value("precedingEvents"),
        `Entscheidung: ${value("decision")}`,
        `Unsichere Informationen: ${value("uncertainty")}`,
        `Ziel: ${value("goal")}`,
      ].join("\n\n"),
      options: individualOptions,
    };

    setCustomMission(scenario);
    setScreen("preview");
  }

  function returnToHome() {
    setActiveMission(null);
    setSelectedOption(null);
    setScreen("home");
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <button className="brand" onClick={returnToHome} aria-label="Zur Startseite">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>Leadership Journey</span>
        </button>
        <span className="local-label">Lokaler Prototyp</span>
      </header>

      {screen === "home" && (
        <section className="hero">
          <p className="eyebrow">Führung entwickeln. Entscheidungen reflektieren.</p>
          <h1>Wie möchtest du starten?</h1>
          <p className="intro">
            Wähle einen vorbereiteten Führungsfall oder bringe eine eigene,
            anonymisierte Situation ein.
          </p>
          <div className="mode-grid">
            <button className="mode-card" onClick={() => setScreen("missions")}>
              <span className="mode-label">Modus A</span>
              <strong>Standard-Fälle</strong>
              <span>Bearbeite vorbereitete Führungssituationen aus sechs Themenfeldern.</span>
              <span className="mode-action">Missionen ansehen →</span>
            </button>
            <button className="mode-card" onClick={() => setScreen("individual-form")}>
              <span className="mode-label">Modus B</span>
              <strong>Individual-Fälle</strong>
              <span>Beschreibe eine eigene Situation und prüfe eine daraus erstellte Vorschau.</span>
              <span className="mode-action">Situation eingeben →</span>
            </button>
          </div>
        </section>
      )}

      {screen === "missions" && (
        <section className="content-section">
          <button className="back-button" onClick={returnToHome}>← Zurück zur Auswahl</button>
          <p className="eyebrow">Modus A · Vorgegebene Situationen</p>
          <h1>Missionslandschaft</h1>
          <p className="intro">Wähle eine Mission, um die Situation und Entscheidungen zu öffnen.</p>
          <div className="mission-grid">
            {standardMissions.map((mission, index) => (
              <article className="mission-card" key={mission.title}>
                <span className="mission-number">0{index + 1} · {mission.theme}</span>
                <h2>{mission.title}</h2>
                <p>{mission.challenge}</p>
                <button className="primary-button" onClick={() => openMission(mission)}>
                  Mission öffnen
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {screen === "individual-form" && (
        <section className="content-section narrow">
          <button className="back-button" onClick={returnToHome}>← Zurück zur Auswahl</button>
          <p className="eyebrow">Modus B · Individuelle Situation</p>
          <h1>Deinen Fall beschreiben</h1>
          <p className="privacy-warning">
            Bitte keine Namen, Unternehmensnamen, Gesundheitsdaten oder andere
            identifizierbare Informationen eingeben.
          </p>
          <form className="scenario-form" onSubmit={createIndividualScenario}>
            <label>
              Welche Rollen waren beteiligt?
              <input name="roles" required maxLength={160} placeholder="Zum Beispiel: Führungskraft, Teammitglied" />
            </label>
            <label>
              Was war die zentrale Herausforderung?
              <textarea name="challenge" required maxLength={500} rows={3} />
            </label>
            <label>
              Was geschah unmittelbar vor der Situation?
              <textarea name="precedingEvents" required maxLength={700} rows={3} />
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
            <button className="primary-button" type="submit">Vorschau erstellen</button>
          </form>
          <p className="privacy-note">
            Die Vorschau wird lokal im Arbeitsspeicher dieser Seite erzeugt. Es wird keine KI-API aufgerufen.
          </p>
        </section>
      )}

      {screen === "preview" && customMission && (
        <section className="content-section narrow">
          <button className="back-button" onClick={() => setScreen("individual-form")}>
            ← Eingabe bearbeiten
          </button>
          <p className="eyebrow">Vorschau · Bitte vor dem Start prüfen</p>
          <h1>{customMission.title}</h1>
          <div className="detail-panel">
            <h2>Beteiligte Rollen</h2>
            <p>{customMission.roles}</p>
            <h2>Herausforderung</h2>
            <p>{customMission.challenge}</p>
            <h2>Situationsbeschreibung</h2>
            <p className="preserve-lines">{customMission.situation}</p>
          </div>
          <button className="primary-button" onClick={() => openMission(customMission)}>
            Vorschau bestätigen und starten
          </button>
        </section>
      )}

      {screen === "mission" && activeMission && (
        <section className="content-section narrow">
          <button
            className="back-button"
            onClick={() => setScreen(customMission === activeMission ? "preview" : "missions")}
          >
            ← Zurück
          </button>
          <p className="eyebrow">{activeMission.theme}</p>
          <h1>{activeMission.title}</h1>
          <div className="detail-panel">
            <h2>Situation</h2>
            <p className="preserve-lines">{activeMission.situation}</p>
            <h2>Beteiligte Rollen</h2>
            <p>{activeMission.roles}</p>
            <h2>Führungsherausforderung</h2>
            <p>{activeMission.challenge}</p>
          </div>

          <h2 className="decision-heading">Wie möchtest du vorgehen?</h2>
          <div className="option-list">
            {activeMission.options.map((option) => (
              <button
                className={`option-card${selectedOption === option ? " selected" : ""}`}
                key={option.label}
                onClick={() => setSelectedOption(option)}
                aria-pressed={selectedOption === option}
              >
                <strong>{option.label}</strong>
                <span>Auswählen</span>
              </button>
            ))}
          </div>

          {selectedOption && (
            <div className="feedback-panel" aria-live="polite">
              <p className="eyebrow">Mögliche Auswirkung</p>
              <p>{selectedOption.outcome}</p>
              <h2>Zur Reflexion</h2>
              <p>{selectedOption.reflection}</p>
              <p className="disclaimer">
                Die dargestellten Folgen sind mögliche Verläufe, keine Bewertung deiner Führungskompetenz.
              </p>
            </div>
          )}
        </section>
      )}

      <footer>
        Punkte und Fortschritt dienen der Spielmechanik, nicht der Bewertung tatsächlicher Führungskompetenz.
      </footer>
    </main>
  );
}
