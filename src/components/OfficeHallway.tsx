import { useState } from "react";
import hallwayImage from "../assets/office-hallway.png";
import individualHallwayImage from "../assets/individual-hallway-example.png";

type OfficeHallwayProps = {
  mode: "standard" | "individual";
  onInteract: (placeId: string) => void;
  onBack: () => void;
  customCaseSummary?: string;
  customCasePlaceId?: string;
  completedCases?: string[];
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
    title: "Kantine",
    subtitle: "Sam · Kollege auf dem Weg zum Meeting",
    left: "58%",
    top: "23.5%",
    ringLeft: "59%",
    ringTop: "54%",
  },
];

const CASE_IDS: Record<string, string> = {
  hall: "hall-conflict",
  feedback: "feedback-conversation",
  workspace: "overload",
};

export default function OfficeHallway({
  mode,
  onInteract,
  onBack,
  customCaseSummary,
  customCasePlaceId,
  completedCases = [],
}: OfficeHallwayProps) {
  const hotspots =
    mode === "standard" ? STANDARD_HOTSPOTS : INDIVIDUAL_HOTSPOTS;

  const isDone = (spotId: string) =>
    mode === "standard" &&
    completedCases.includes(CASE_IDS[spotId]);

  const [selectedId, setSelectedId] = useState(hotspots[0].id);

  const selectedIndex = Math.max(
    0,
    hotspots.findIndex((spot) => spot.id === selectedId)
  );

  const selected = hotspots[selectedIndex];

  const showCustomCase =
    mode === "individual" &&
    Boolean(customCaseSummary) &&
    customCasePlaceId === selected.id;

  function continueAlongHallway() {
    const next = hotspots[(selectedIndex + 1) % hotspots.length];
    setSelectedId(next.id);
  }

  function selectSpot(spotId: string) {
    setSelectedId(spotId);

    if (isDone(spotId)) {
      onInteract(spotId);
    }
  }

  function handlePrimaryAction() {
    // Vorübergehender Klicktest
    alert("Button funktioniert: " + selected.id);

    onInteract(selected.id);
  }

  return (
    <section
      className={`office-hallway office-hallway-${mode}`}
      aria-label={
        mode === "standard"
          ? "Büroflur mit Führungssituationen"
          : "Individueller Führungsfall im Büro"
      }
    >
      <img
        className="office-hallway-image"
        src={
          mode === "standard"
            ? hallwayImage
            : individualHallwayImage
        }
        alt=""
      />

      <button
        type="button"
        className="hallway-back-button"
        onClick={onBack}
      >
        <span aria-hidden="true">←</span>
        Zurück
      </button>

      {/* Fortschrittsanzeige */}
      <div
        className="individual-perspective-indicator"
        aria-label={`${
          mode === "standard" ? "Fälle" : "Perspektiven"
        }: ${selectedIndex + 1} von ${hotspots.length}`}
      >
        {hotspots.map((spot, index) => (
          <button
            type="button"
            key={`perspective-${spot.id}`}
            className={`perspective-bubble${
              selectedIndex === index
                ? " perspective-active"
                : ""
            }`}
            aria-label={
              isDone(spot.id)
                ? `${spot.title}: Ergebnis ansehen`
                : `${spot.title} auswählen`
            }
            aria-pressed={selectedIndex === index}
            title={
              isDone(spot.id)
                ? "Ergebnis ansehen"
                : spot.title
            }
            onClick={() => selectSpot(spot.id)}
            style={{
              cursor: "pointer",
              padding: 0,
              appearance: "none",
              ...(isDone(spot.id)
                ? {
                    backgroundColor: "#167b45",
                    borderColor: "#59e29a",
                    color: "#fff",
                    fontWeight: 800,
                  }
                : {}),
            }}
          >
            {isDone(spot.id) ? "✓" : "•••"}
          </button>
        ))}

        <span className="perspective-divider" />

        <span>
          {mode === "standard" ? "Fälle" : "Perspektiven"}:{" "}
          <b>
            {selectedIndex + 1} von {hotspots.length}
          </b>
        </span>
      </div>

      {/* Führungssituationen */}
      <div
        className="hallway-hotspots"
        aria-label="Orte und Begegnungen"
      >
        {hotspots.map((spot) => (
          <div
            className="hallway-hotspot-wrap"
            key={spot.id}
          >
            <button
              type="button"
              className={`hallway-hotspot${
                selectedId === spot.id
                  ? " hallway-hotspot-selected"
                  : ""
              }`}
              style={{
                left: spot.left,
                top: spot.top,
              }}
              onClick={() => selectSpot(spot.id)}
              aria-pressed={selectedId === spot.id}
              aria-label={
                mode === "standard"
                  ? `${spot.title}: ${
                      isDone(spot.id)
                        ? "Ergebnis ansehen"
                        : spot.subtitle
                    }`
                  : `Mit ${spot.title} sprechen. ${spot.subtitle}`
              }
            >
              <span
                className={
                  mode === "standard"
                    ? "standard-location-icon"
                    : "individual-chat-icon"
                }
                aria-hidden="true"
              >
                {mode === "standard" ? "⌖" : "•••"}
              </span>

              <span className="hallway-hotspot-copy">
                <strong>{spot.title}</strong>
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Beschreibung der ausgewählten Situation */}
      {(mode === "standard" || showCustomCase) && (
        <div
          className="hallway-scene-caption"
          aria-live="polite"
        >
          <span
            className="hallway-caption-icon"
            aria-hidden="true"
          >
            {mode === "individual" ? "▱" : "⌖"}
          </span>

          <span>
            <strong>
              {mode === "individual"
                ? "Mein Führungsfall"
                : selected.title}
            </strong>

            <small>
              {mode === "individual"
                ? customCaseSummary
                : selected.subtitle}
            </small>
          </span>
        </div>
      )}

      {/* Untere Navigation */}
      <div className="hallway-action-bar">
        <button
          type="button"
          className="hallway-primary-action"
          onClick={handlePrimaryAction}
        >
          {mode === "standard"
            ? isDone(selected.id)
              ? "Ergebnis ansehen"
              : "Situation bearbeiten"
            : "Gespräch beginnen"}

          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          className="hallway-secondary-action"
          onClick={continueAlongHallway}
        >
          Weitergehen
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Navigation auf Smartphones */}
      <div
        className="hallway-mobile-choices"
        aria-label="Begegnung auswählen"
      >
        {hotspots.map((spot) => (
          <button
            type="button"
            key={`mobile-${spot.id}`}
            className={
              selectedId === spot.id
                ? "mobile-choice-selected"
                : ""
            }
            onClick={() => selectSpot(spot.id)}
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
