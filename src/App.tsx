import { useState } from "react";

const themes = [
  { title: "Feedback", detail: "Anspruchsvolle Gespräche konstruktiv führen", status: "Bereit" },
  { title: "Teamkonflikte", detail: "Spannungen ansprechen und Zusammenarbeit klären", status: "Gesperrt" },
  { title: "Delegation", detail: "Verantwortung wirksam übertragen", status: "Gesperrt" },
  { title: "Veränderung", detail: "Widerstand verstehen und Veränderung begleiten", status: "Gesperrt" },
  { title: "Überlastung", detail: "Leistung und Belastbarkeit ausbalancieren", status: "Gesperrt" },
  { title: "Ethische Entscheidungen", detail: "Unter Druck verantwortungsvoll abwägen", status: "Gesperrt" },
];

export default function App() {
  const [started, setStarted] = useState(false);

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Leadership Journey Startseite">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>Leadership Journey</span>
        </a>
        <span className="local-label">Lokaler Prototyp</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Führung entwickeln. Entscheidungen reflektieren.</p>
        <h1 id="page-title">Gestalte deinen Führungsweg.</h1>
        <p className="intro">
          Bearbeite realitätsnahe Führungssituationen, beobachte mögliche Auswirkungen
          und reflektiere deine Entscheidungen – in deinem eigenen Tempo.
        </p>
        <button className="primary-button" onClick={() => setStarted(true)}>
          {started ? "Missionen ansehen" : "Einzelspieler-Modus starten"}
        </button>
        {started && (
          <p className="notice" role="status">
            Wähle eine freigeschaltete Mission. Dein Fortschritt wird in diesem Prototyp
            noch nicht gespeichert.
          </p>
        )}
      </section>

      <section className="mission-section" aria-labelledby="missions-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Dein Entwicklungsweg</p>
            <h2 id="missions-title">Missionslandschaft</h2>
          </div>
          <span className="progress-label">0 von 6 abgeschlossen</span>
        </div>

        <div className="mission-grid">
          {themes.map((theme, index) => {
            const available = index === 0;
            return (
              <article className={`mission-card${available ? " available" : ""}`} key={theme.title}>
                <div className="card-topline">
                  <span className="mission-number">0{index + 1}</span>
                  <span className={`mission-status${available ? " ready" : ""}`}>
                    {theme.status}
                  </span>
                </div>
                <h3>{theme.title}</h3>
                <p>{theme.detail}</p>
                <button
                  className="text-button"
                  disabled={!available}
                  onClick={() => setStarted(true)}
                  aria-label={`${theme.title} ${available ? "öffnen" : "ist gesperrt"}`}
                >
                  {available ? "Mission öffnen →" : "Noch nicht freigeschaltet"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <footer>
        Punkte und Fortschritt dienen ausschließlich der Spielmechanik. Sie sind keine
        Bewertung tatsächlicher Führungskompetenz.
      </footer>
    </main>
  );
}
