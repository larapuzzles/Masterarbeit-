import { CreateMLCEngine, prebuiltAppConfig } from "@mlc-ai/web-llm";

const MODEL_ID = "Llama-3.2-1B-Instruct-q4f16_1-MLC";
let enginePromise: ReturnType<typeof CreateMLCEngine> | null = null;

function getEngine(onProgress: (text: string) => void) {
  if (!enginePromise) {
    const record = prebuiltAppConfig.model_list.find((entry) => entry.model_id === MODEL_ID);
    if (!record) throw new Error(`Modell ${MODEL_ID} nicht verfügbar.`);
    const model = new URL(record.model);
    const modelLib = new URL(record.model_lib);
    model.protocol = "https:";
    modelLib.protocol = "https:";
    enginePromise = CreateMLCEngine(MODEL_ID, {
      appConfig: {
        ...prebuiltAppConfig,
        model_list: [{ ...record, model: model.toString(), model_lib: modelLib.toString() }],
      },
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
      {
        role: "system",
        content: `Du bist ein Reflexionsbegleiter für Führungskräfte. Antworte ausschließlich auf Deutsch.
WICHTIG: Reflektiere die vom Spielenden konkret eingegebene Entscheidung, NICHT bloß die allgemeine Fallsituation.
Beginne mit der Überschrift "1. Dein vorgeschlagenes Vorgehen" und fasse die tatsächliche Entscheidung mit ihren konkreten Schritten in 1 bis 2 Sätzen korrekt zusammen. Nenne mindestens ein spezifisches Detail aus der Entscheidung. Erfinde keine Schritte.
Danach folgen genau diese Abschnitte:
"2. Chancen und offene Fragen": Erläutere eine mögliche Stärke und eine mögliche Grenze GENAU dieser Entscheidung. Formuliere vorsichtig, ohne die Person zu bewerten.
"3. Perspektiven und mögliche Folgen": Erkläre, wie unterschiedliche Beteiligte auf DIESE Entscheidung reagieren könnten und welche Folgen denkbar sind. Keine Gewissheit behaupten.
"4. Ergänzende Handlungsmöglichkeiten": Nenne höchstens zwei konkrete Ergänzungen oder Alternativen und erkläre jeweils, wie sie sich von der eingegebenen Entscheidung unterscheiden.
Keine allgemeinen Führungsfloskeln, keine Benotung, keine Diagnosen, keine Rückfrage und kein Dialog. Höchstens 250 Wörter.`,
      },
      {
        role: "user",
        content: `FALL: ${item.title}\nSITUATION: ${item.situation}\nROLLEN: ${item.roles}\nHERAUSFORDERUNG: ${item.challenge}\n\nDIE TATSÄCHLICH EINGEGEBENE LÖSUNG (dies ist die Grundlage deiner gesamten Rückmeldung):\n"""${solution}"""\n\nBeginne mit einer zutreffenden Zusammenfassung dieser Lösung.`,
      },
    ],
    temperature: 0.25,
    max_tokens: 600,
  });
  const answer = reply.choices[0]?.message?.content?.trim();
  if (!answer) throw new Error("Die KI hat keine Antwort erzeugt.");
  return answer;
}
