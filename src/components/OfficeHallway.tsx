import { useState } from "react";
import hallwayImage from "../assets/office-hallway.png";
import individualHallwayImage from "../assets/individual-hallway-example.png";

type OfficeHallwayProps = {
  mode: "standard" | "individual";
  onInteract: (placeId: string) => void;
  onBack: () => void;
};

type HallwayHotspot = {
  id: string;
  title: string;
  subtitle: string;
  left: string;
  top: string;
  ringLeft: string;
  ringTop: string;
};

const STANDARD_HOTSPOTS: HallwayHotspot[] = [
  {
    id: "hall",
    title: "Konflikt im Team",
    subtitle: "Zwei Kolleg*innen geraten aneinander",
    left: "21%",
    top: "18%",
    ringLeft: "21%",
    ringTop: "71%",
  },
  {
    id: "feedback",
    title: "Feedbackgespräch",
    subtitle: "Ein Gespräch steht an",
    left: "63%",
    top: "20%",
    ringLeft: "63%",
    ringTop: "48%",
  },
  {
    id: "workspace",
    title: "Überlastung",
    subtitle: "Ein Teammitglied braucht Unterstützung",
    left: "89%",
    top: "27%",
    ringLeft: "89%",
    ringTop: "60%",
  },
];

const INDIVIDUAL_HOTSPOTS: HallwayHotspot[] = [
  {
    id: "hall",
    title: "Kaffee-Ecke",
    subtitle: "Alex · Kollege an der Kaffeemaschine",
    left: "22.7%",
    top: "17.8%",
    ringLeft: "21%",
    ringTop: "73.5%",
  },
  {
    id: "meeting",
    title: "Meetingraum",
    subtitle: "Noa · Kollegin im Gespräch",
    left: "91%",
    top: "23%",
    ringLeft: "89%",
    ringTop: "57%",
  },
  {
    id: "workspace",
    title: "Büroflur",
    subtitle: "Sam · Kollege auf dem Weg zum Meeting",
    left: "58%",
    top: "23.5%",
    ringLeft: "59%",
    ringTop: "54%",
  },
];

export default function OfficeHallway({ mode, onInteract, onBack }: OfficeHallwayProps) {
  const hotspots = mode === "standard" ? STANDARD_HOTSPOTS : INDIVIDUAL_HOTSPOTS;
  const [selectedId, setSelectedId] = useState(hotspots[0].id);
  const selectedIndex = Math.max(0, hotspots.findIndex((spot) => spot.id === selectedId));
  const selected = hotspots[selectedIndex];

  function continueAlongHallway() {
    const next = hotspots[(selectedIndex + 1) % hotspots.length];
    setSelectedId(next.id);
  }

  return (
    <section
      className={`office-hallway office-hallway-${mode}`}
      aria-label={mode === "standard" ? "Büroflur mit Führungssituationen" : "Individueller Führungsfall im Büro"}
    >
      <img
        className="office-hallway-image"
        src={mode === "standard" ? hallwayImage : individualHallwayImage}
        alt=""
      />
      <button className={`hallway-back-button${mode === "individual" ? " hallway-back-individual" : ""}`} onClick={onBack}>
        <span aria-hidden="true">←</span> Zurück
      </button>

      {mode === "individual" && (
        <div
          className="individual-perspective-indicator"
          aria-label={`Perspektiven: ${selectedIndex + 1} von ${hotspots.length}`}
        >
          {hotspots.map((spot, index) => (
            <span
              className={`perspective-bubble${selectedIndex === index ? " perspective-active" : ""}`}
              key={`perspective-${spot.id}`}
              aria-hidden="true"
            >
              •••
            </span>
          ))}
          <span className="perspective-divider" />
          <span>Perspektiven: <b>{selectedIndex + 1} von {hotspots.length}</b></span>
        </div>
      )}

      <div className="hallway-hotspots" aria-label="Orte und Begegnungen">
        {hotspots.map((spot) => (
          <div className="hallway-hotspot-wrap" key={spot.id}>
            {selectedId === spot.id &&
              (mode === "standard" || spot.id !== "hall") && (
              <span
                className="hallway-selection-ring"
                style={{ left: spot.ringLeft, top: spot.ringTop }}
                aria-hidden="true"
              />
            )}
            <button
              className={`hallway-hotspot${selectedId === spot.id ? " hallway-hotspot-selected" : ""}`}
              style={{ left: spot.left, top: spot.top }}
              onClick={() => setSelectedId(spot.id)}
              aria-pressed={selectedId === spot.id}
              aria-label={
                mode === "standard"
                  ? `${spot.title}: ${spot.subtitle}`
                  : `Mit ${spot.title} sprechen. ${spot.subtitle}`
              }
            >
              {mode === "individual" && (
                <>
                  <span className="individual-chat-icon" aria-hidden="true">•••</span>
                  <span className="hallway-hotspot-copy">
                    <strong>{spot.title}</strong>
                  </span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="hallway-scene-caption" aria-live="polite">
        <span className="hallway-caption-icon" aria-hidden="true">
          {mode === "individual" ? "▱" : "⌖"}
        </span>
        <span>
          <strong>{mode === "individual" ? "Mein Führungsfall" : selected.title}</strong>
          <small>
            {mode === "individual"
              ? "Ein Teammitglied hält wiederholt vereinbarte Termine nicht ein."
              : selected.subtitle}
          </small>
        </span>
      </div>

      <div className="hallway-action-bar">
        <button className="hallway-primary-action" onClick={() => onInteract(selected.id)}>
          {mode === "standard" ? "Situation bearbeiten" : "Gespräch beginnen"}
          <span aria-hidden="true">→</span>
        </button>
        <button className="hallway-secondary-action" onClick={continueAlongHallway}>
          Weitergehen
          <span aria-hidden="true">→</span>
        </button>
        {mode === "individual" && (
          <button className="hallway-ai-action" disabled title="In einer späteren Version verfügbar">
            <span aria-hidden="true">▣</span> Mit KI reflektieren
          </button>
        )}
      </div>

      <div className="hallway-mobile-choices" aria-label="Begegnung auswählen">
        {hotspots.map((spot) => (
          <button
            className={selectedId === spot.id ? "mobile-choice-selected" : ""}
            key={`mobile-${spot.id}`}
            onClick={() => setSelectedId(spot.id)}
            aria-pressed={selectedId === spot.id}
          >
            <strong>{spot.title}</strong>
            <span>{spot.subtitle}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
