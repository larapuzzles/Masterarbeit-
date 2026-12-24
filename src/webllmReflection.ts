import {
  CreateMLCEngine,
  prebuiltAppConfig
} from "@mlc-ai/web-llm";

/*
  Leadership Journey
  WebLLM-Demo

  Modellvariante:
  Llama 3.2 1B q4f32

  Verarbeitung:
  Lokal im Browser
*/

const MODEL_ID =
  "Llama-3.2-1B-Instruct-q4f32_1-MLC";

let enginePromise:
  ReturnType<typeof CreateMLCEngine> | null = null;

function getEngine(
  onProgress: (text: string) => void
) {
  if (!enginePromise) {

    const record =
      prebuiltAppConfig.model_list.find(
        (entry) => entry.model_id === MODEL_ID
      );

    if (!record) {
      throw new Error(
        `Das Modell ${MODEL_ID} ist nicht verfügbar.`
      );
    }

    const model = new URL(record.model);
    const modelLib = new URL(record.model_lib);

    model.protocol = "https:";
    modelLib.protocol = "https:";

    enginePromise = CreateMLCEngine(
      MODEL_ID,
      {
        appConfig: {
          ...prebuiltAppConfig,

          model_list: [
            {
              ...record,
              model: model.toString(),
              model_lib: modelLib.toString()
            }
          ]
        },

        initProgressCallback: (progress) => {
          onProgress(progress.text);
        }
      }
    ).catch((error: unknown) => {
      enginePromise = null;
      throw error;
    });
  }

  return enginePromise;
}

export async function generateReflection(
  item: {
    title: string;
    situation: string;
    roles: string;
    challenge: string;
  },

  solution: string,

  onProgress: (text: string) => void

): Promise<string> {

  if (!("gpu" in navigator)) {
    throw new Error(
      "WebGPU wird auf diesem Gerät nicht unterstützt."
    );
  }

  const engine = await getEngine(onProgress);

  const response =
    await engine.chat.completions.create({

      messages: [

        {
          role: "system",

          content: `
Du bist ein reflektierender Lernbegleiter
für Führungskräfte.

Antworte ausschließlich auf Deutsch.

Keine Noten, keine Bewertung der Person,
keine Diagnosen.

Gib eine einmalige, konkrete und
respektvolle Reflexion.

Nutze genau vier kurze Abschnitte:

Einordnung

Perspektivwechsel

Mögliche Konsequenzen

Weitere Handlungsmöglichkeiten

Beziehe dich konkret auf die
eingegebene Entscheidung.

Keine Rückfrage und kein Dialog.

Erfinde keine Fakten.
`
        },

        {
          role: "user",

          content: `
Führungssituation:
${item.title}

${item.situation}

Rollen:
${item.roles}

Herausforderung:
${item.challenge}

Meine Entscheidung:
${solution}

Bitte reflektiere mein Vorgehen
in vier Abschnitten.
`
        }

      ],

      temperature: 0.4,

      max_tokens: 650

    });

  const answer =
    response.choices[0]?.message?.content?.trim();

  if (!answer) {
    throw new Error(
      "Die KI hat keine Rückmeldung erzeugt."
    );
  }

  return answer;
}
