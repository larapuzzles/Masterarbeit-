import { useState } from "react";
import hallwayImage from "../assets/office-hallway.png";
import individualHallwayImage from "../assets/individual-office-hallway.svg";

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
    title: "Alex",
    subtitle: "Kollege · an der Kaffeemaschine",
    left: "25%",
    top: "22%",
    ringLeft: "31%",
    ringTop: "76%",
  },
  {
    id: "meeting",
    title: "Noa",
    subtitle: "Kollegin · im Meetingraum",
    left: "55%",
    top: "24%",
    ringLeft: "53%",
    ringTop: "54%",
  },
  {
    id: "office",
    title: "Sam",
    subtitle: "Kollege · im Flur",
    left: "84%",
    top: "30%",
    ringLeft: "83%",
    ringTop: "79%",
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
      aria-label={mode === "standard" ? "Büroflur mit Führungssituationen" : "Büroflur mit Kolleg*innen"}
    >
      <img
        className="office-hallway-image"
        src={mode === "standard" ? hallwayImage : individualHallwayImage}
        alt=""
      />
      <button className="hallway-back-button" onClick={onBack}>
        <span aria-hidden="true">←</span> Zurück
      </button>

      <div className="hallway-hotspots" aria-label="Orte und Begegnungen">
        {hotspots.map((spot) => (
          <div className="hallway-hotspot-wrap" key={spot.id}>
            {selectedId === spot.id && (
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
                  <span className="hallway-colleague-avatar" aria-hidden="true">
                    {spot.title.slice(0, 1)}
                  </span>
                  <span className="hallway-hotspot-copy">
                    <strong>{spot.title}</strong>
                    <small>{spot.subtitle}</small>
                  </span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="hallway-scene-caption" aria-live="polite">
        <span className="hallway-caption-icon" aria-hidden="true">⌖</span>
        <span>
          <strong>{selected.title}</strong>
          <small>{selected.subtitle}</small>
        </span>
      </div>

      <div className="hallway-action-bar">
        <button className="hallway-primary-action" onClick={() => onInteract(selected.id)}>
          {mode === "standard" ? "Situation bearbeiten" : `Mit ${selected.title} sprechen`}
          <span aria-hidden="true">→</span>
        </button>
        <button className="hallway-secondary-action" onClick={continueAlongHallway}>
          Weitergehen
          <span aria-hidden="true">→</span>
        </button>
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
