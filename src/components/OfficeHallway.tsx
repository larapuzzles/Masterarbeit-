import { useState } from "react";
import hallwayImage from "../assets/office-hallway.png";

type OfficeHallwayProps = {
  mode: "standard" | "individual";
  onInteract: (placeId: string) => void;
};

type HallwayHotspot = {
  id: string;
  title: string;
  subtitle: string;
  left: string;
  top: string;
};

const STANDARD_HOTSPOTS: HallwayHotspot[] = [
  {
    id: "hall",
    title: "Konflikt im Team",
    subtitle: "Zwei Kolleg*innen geraten aneinander",
    left: "21%",
    top: "18%",
  },
  {
    id: "feedback",
    title: "Feedbackgespräch",
    subtitle: "Ein Gespräch steht an",
    left: "63%",
    top: "20%",
  },
  {
    id: "workspace",
    title: "Überlastung",
    subtitle: "Ein Teammitglied braucht Unterstützung",
    left: "89%",
    top: "27%",
  },
];

const INDIVIDUAL_HOTSPOTS: HallwayHotspot[] = [
  {
    id: "hall",
    title: "Alex",
    subtitle: "Teamkoordination · Kaffeeküche",
    left: "21%",
    top: "18%",
  },
  {
    id: "meeting",
    title: "Noa",
    subtitle: "Fachexpertise · Meetingraum",
    left: "63%",
    top: "20%",
  },
  {
    id: "office",
    title: "Sam",
    subtitle: "Projektleitung · Büro",
    left: "89%",
    top: "27%",
  },
];

export default function OfficeHallway({ mode, onInteract }: OfficeHallwayProps) {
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
      <img className="office-hallway-image" src={hallwayImage} alt="" />

      <div className="hallway-hotspots" aria-label="Orte und Begegnungen">
        {hotspots.map((spot) => (
          <button
            className={`hallway-hotspot${selectedId === spot.id ? " hallway-hotspot-selected" : ""}`}
            key={spot.id}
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
