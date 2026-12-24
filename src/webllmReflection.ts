import { CreateMLCEngine, prebuiltAppConfig } from "@mlc-ai/web-llm";

// Eine Modellinstanz pro Browser-Sitzung; kein erneutes Laden bei jedem Fall.
let enginePromise: ReturnType<typeof CreateMLCEngine> | null = null;
const MODEL_ID = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

function getEngine(onProgress: (text: string) => void) {
  if (!enginePromise) {
    const record = prebuiltAppConfig.model_list.find((entry) => entry.model_id === MODEL_ID);
    if (!record) throw new Error(`Modell ${MODEL_ID} ist in WebLLM nicht verfügbar.`);
    // Verhindert versehentliches HTTP in der konfigurierten Startadresse.
    // HTTPS-Weiterleitungen des Hosters können wir im Browser nicht erzwingen.
    const model = new URL(record.model);
    model.protocol = "https:";
    const modelLib = new URL(record.model_lib);
    modelLib.protocol = "https:";
    const appConfig = {
      ...prebuiltAppConfig,
      model_list: [{ ...record, model: model.toString(), model_lib: modelLib.toString() }],
    };
    enginePromise = CreateMLCEngine(MODEL_ID, {
      appConfig,
      initProgressCallback: (progress) => onProgress(progress.text),
    }).catch((error: unknown) => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

export async function generateReflection(
  item: { title: string; situation: string; roles: string; challenge: string },
  solution: string,
  onProgress: (text: string) => void,
): Promise<string> {
  if (!("gpu" in navigator)) throw new Error("WebGPU wird nicht unterstützt.");
  const engine = await getEngine(onProgress);
  const reply = await engine.chat.completions.create({
    messages: [
      { role: "system", content: "Du begleitest Führungskräfte beim Nachdenken über ihr Vorgehen. Antworte auf Deutsch, ohne die Person zu bewerten. Verfasse einmalig vier kurze Abschnitte mit den Überschriften Einordnung, Perspektivwechsel, Mögliche Konsequenzen, Weitere Handlungsmöglichkeiten. Beziehe dich konkret auf die Lösung, unterscheide Annahmen von Fakten, formuliere keine Rückfrage und führe keinen Dialog." },
      { role: "user", content: `Fall: ${item.title}\nSituation: ${item.situation}\nRollen: ${item.roles}\nHerausforderung: ${item.challenge}\nMein Vorgehen: ${solution}` },
    ],
    temperature: 0.4,
    max_tokens: 650,
  });
  const text = reply.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Die KI hat keine Antwort erzeugt.");
  return text;
}
