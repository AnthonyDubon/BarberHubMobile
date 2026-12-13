export async function currentTemperature(signal: AbortSignal): Promise<number> {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=15.5&longitude=-88.03&current=temperature_2m",
    { signal },
  );
  if (!response.ok) throw new Error("Open-Meteo HTTP " + response.status);
  const data: { current?: { temperature_2m?: unknown } } | null = await response.json();
  const temperature = data?.current?.temperature_2m;
  if (typeof temperature !== "number" || !Number.isFinite(temperature)) {
    throw new Error("Temperatura inválida");
  }
  return temperature;
}
