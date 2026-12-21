import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

type GameMode = "standard" | "individual";

type Place = {
  id: string;
  name: string;
  detail: string;
  x: number;
  y: number;
  colleague?: { name: string; initials: string };
};

type WalkingMapProps = {
  mode: GameMode;
  onInteract: (placeId: string) => void;
};

type Position = { x: number; y: number };
type Destination = Position & { placeId?: string };

const PLACES: Place[] = [
  { id: "entrance", name: "Eingang", detail: "Arbeitsbeginn", x: 17, y: 20 },
  {
    id: "hall",
    name: "Flur",
    detail: "Begegnungen im Alltag",
    x: 50,
    y: 20,
    colleague: { name: "Alex", initials: "A" },
  },
  {
    id: "meeting",
    name: "Meetingraum",
    detail: "Abstimmung und Zusammenarbeit",
    x: 83,
    y: 20,
    colleague: { name: "Noa", initials: "N" },
  },
  { id: "workspace", name: "Teamfläche", detail: "Aufgaben und Arbeitslast", x: 17, y: 77 },
  { id: "project", name: "Projektbüro", detail: "Veränderung und Vorhaben", x: 50, y: 77 },
  {
    id: "office",
    name: "Büro",
    detail: "Gespräch und Beratung",
    x: 83,
    y: 77,
    colleague: { name: "Sam", initials: "S" },
  },
];

const MOVEMENT_KEYS = new Set([
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "w",
  "a",
  "s",
  "d",
]);

function nearbyPlace(position: Position): Place | undefined {
  return PLACES.find((place) => {
    const distance = Math.hypot(place.x - position.x, place.y - position.y);
    return distance <= 9;
  });
}

export default function WalkingMap({ mode, onInteract }: WalkingMapProps) {
  const [position, setPosition] = useState<Position>({ x: 17, y: 20 });
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  const positionRef = useRef(position);
  const keysRef = useRef(new Set<string>());
  const destinationRef = useRef<Destination | null>(null);
  const nearbyRef = useRef<string | null>(null);

  useEffect(() => {
    let frameId = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      const elapsed = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const keys = keysRef.current;
      let dx = 0;
      let dy = 0;

      if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
      if (keys.has("arrowright") || keys.has("d")) dx += 1;
      if (keys.has("arrowup") || keys.has("w")) dy -= 1;
      if (keys.has("arrowdown") || keys.has("s")) dy += 1;

      const current = positionRef.current;
      let next = current;
      let walking = false;

      if (dx !== 0 || dy !== 0) {
        const length = Math.hypot(dx, dy);
        const speed = 25 * elapsed;
        next = {
          x: Math.max(5, Math.min(95, current.x + (dx / length) * speed)),
          y: Math.max(8, Math.min(92, current.y + (dy / length) * speed)),
        };
        destinationRef.current = null;
        walking = true;
      } else if (destinationRef.current) {
        const destination = destinationRef.current;
        const vx = destination.x - current.x;
        const vy = destination.y - current.y;
        const distance = Math.hypot(vx, vy);
        const step = 25 * elapsed;

        if (distance <= step || distance < 0.4) {
          next = { x: destination.x, y: destination.y };
          destinationRef.current = null;
          const reachedId = destination.placeId ?? nearbyPlace(next)?.id ?? null;
          nearbyRef.current = reachedId;
          setNearbyId(reachedId);
        } else {
          next = {
            x: current.x + (vx / distance) * step,
            y: current.y + (vy / distance) * step,
          };
          walking = true;
        }
      }

      if (next !== current) {
        positionRef.current = next;
        setPosition(next);

        if (walking) {
          const closePlace = nearbyPlace(next)?.id ?? null;
          if (nearbyRef.current !== closePlace) {
            nearbyRef.current = closePlace;
            setNearbyId(closePlace);
          }
        }
      }

      setIsMoving((previous) => (previous === walking ? previous : walking));
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  function moveTo(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(8, Math.min(92, ((event.clientY - bounds.top) / bounds.height) * 100));

    destinationRef.current = { x, y };
    nearbyRef.current = null;
    setNearbyId(null);
    event.currentTarget.focus();
  }

  function walkToPlace(place: Place) {
    destinationRef.current = { x: place.x, y: place.y, placeId: place.id };
    nearbyRef.current = null;
    setNearbyId(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key.toLowerCase();

    if (MOVEMENT_KEYS.has(key)) {
      event.preventDefault();
      keysRef.current.add(key);
    } else if (event.key === "Enter" && nearbyId) {
      onInteract(nearbyId);
    }
  }

  function handleKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    keysRef.current.delete(event.key.toLowerCase());
  }

  function holdDirection(event: PointerEvent<HTMLButtonElement>, direction: string) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    keysRef.current.add(direction);
  }

  function releaseDirection(direction: string) {
    keysRef.current.delete(direction);
  }

  const nearby = PLACES.find((place) => place.id === nearbyId);

  return (
    <section className="walking-map-section" aria-label="Unternehmenskarte">
      <div className="walking-map-instructions">
        Bewege dich mit <b>WASD</b> oder den <b>Pfeiltasten</b>. Auf Touchscreens nutze das
        Steuerkreuz. Du kannst auch ein freies Feld oder einen Raum anklicken.
      </div>

      <div
        className="walking-map"
        tabIndex={0}
        role="application"
        aria-label="Begehbare Unternehmenskarte. Mit WASD oder Pfeiltasten bewegen."
        onClick={moveTo}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => keysRef.current.clear()}
      >
        <div className="map-building-label">HAUPTGEBÄUDE · EBENE 02</div>
        <div className="map-corridor map-corridor-horizontal" />
        <div className="map-corridor map-corridor-vertical" />

        {PLACES.map((place) => (
          <button
            key={place.id}
            className={`walking-room${nearbyId === place.id ? " walking-room-nearby" : ""}`}
            style={{ left: `${place.x}%`, top: `${place.y}%` }}
            onClick={(event) => {
              event.stopPropagation();
              walkToPlace(place);
            }}
            aria-label={`Zu ${place.name} gehen`}
          >
            <span className="walking-room-code">{place.id.slice(0, 3).toUpperCase()}</span>
            <strong>{mode === "individual" && place.id === "hall" ? "Kaffeeküche" : place.name}</strong>
            <span className="walking-room-detail">
              {mode === "individual" && place.colleague
                ? `${place.colleague.name} · ${place.detail}`
                : place.detail}
            </span>
          </button>
        ))}

          {PLACES.filter((place) => mode === "individual" && place.colleague).map((place) => (
          <div
            className={`walking-colleague walking-colleague-${place.colleague?.initials.toLowerCase()}`}
            key={`colleague-${place.id}`}
            style={{ left: `${place.x}%`, top: `${place.y}%` }}
            aria-label={`${place.colleague?.name} wartet hier`}
          >
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d="M5 68c1-17 11-25 27-25s26 8 27 25" className="portrait-clothes" />
              <path d="M27 39h10v12H27z" className="portrait-neck" />
              <ellipse cx="20" cy="31" rx="4" ry="6" className="portrait-skin" />
              <ellipse cx="44" cy="31" rx="4" ry="6" className="portrait-skin" />
              <ellipse cx="32" cy="29" rx="14" ry="18" className="portrait-skin" />
              <path
                d={
                  place.colleague?.initials === "A"
                    ? "M13 29c-2-14 7-23 21-23s23 10 21 24l-5-4-2 17-6-8H24l-8 8-1-17z"
                    : place.colleague?.initials === "N"
                      ? "M15 30c0-14 7-22 19-22s19 8 19 22l-3 23-8-7H26l-8 7z"
                      : "M16 28c0-12 8-20 18-20 12 0 19 9 18 21l-5-7c-8 3-17 3-26 0l-5 6z"
                }
                className="portrait-hair"
              />
              <path d="M25 29h3M36 29h3" className="portrait-eyes" />
              <path d="M32 30l-2 6 3 1" className="portrait-nose" />
              <path d="M28 39q4 3 8 0" className="portrait-mouth" />
              <path d="M23 47l9 8 9-8" className="portrait-collar" />
            </svg>
          </div>
        ))}
               <div
          className={`walking-player${isMoving ? " walking-player-moving" : ""}`}
          style={{ left: `${position.x}%`, top: `${position.y}%` }}
          aria-label="Deine Spielfigur"
        >
          <span className="player-head" />
          <span className="player-body" />
          <span className="player-legs" />
          <span className="player-name">DU</span>
        </div>

        <div className="map-position-label" aria-live="polite">
          {nearby ? `In der Nähe: ${nearby.name}` : "Unterwegs"}
        </div>
      </div>

      <div className="walking-controls">
        <div className="direction-pad" aria-label="Bewegungssteuerung">
          <button
            aria-label="Nach oben bewegen"
            onPointerDown={(event) => holdDirection(event, "arrowup")}
            onPointerUp={() => releaseDirection("arrowup")}
            onPointerCancel={() => releaseDirection("arrowup")}
            onLostPointerCapture={() => releaseDirection("arrowup")}
          >↑</button>
          <button
            aria-label="Nach links bewegen"
            onPointerDown={(event) => holdDirection(event, "arrowleft")}
            onPointerUp={() => releaseDirection("arrowleft")}
            onPointerCancel={() => releaseDirection("arrowleft")}
            onLostPointerCapture={() => releaseDirection("arrowleft")}
          >←</button>
          <button
            aria-label="Nach unten bewegen"
            onPointerDown={(event) => holdDirection(event, "arrowdown")}
            onPointerUp={() => releaseDirection("arrowdown")}
            onPointerCancel={() => releaseDirection("arrowdown")}
            onLostPointerCapture={() => releaseDirection("arrowdown")}
          >↓</button>
          <button
            aria-label="Nach rechts bewegen"
            onPointerDown={(event) => holdDirection(event, "arrowright")}
            onPointerUp={() => releaseDirection("arrowright")}
            onPointerCancel={() => releaseDirection("arrowright")}
            onLostPointerCapture={() => releaseDirection("arrowright")}
          >→</button>
        </div>

        {nearby && (
          <button className="walking-interact" onClick={() => onInteract(nearby.id)}>
            {mode === "individual" && nearby.colleague
              ? `Mit ${nearby.colleague.name} sprechen`
              : "Situation ansehen"}
          </button>
        )}
      </div>
    </section>
  );
}
