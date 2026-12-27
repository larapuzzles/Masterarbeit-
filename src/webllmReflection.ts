const ENDPOINT =
  "https://leadership-journey-ai.lara-arbeiten.workers.dev/reflect";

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

  onProgress("KI-Reflexion wird erstellt ...");

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      ...item,
      solution
    })
  });

  const result: {
    reflection?: string;
    error?: string;
  } = await response.json();

  if (!response.ok || !result.reflection) {
    throw new Error(
      result.error || "Die KI hat keine Antwort geliefert."
    );
  }

  return result.reflection;
}
