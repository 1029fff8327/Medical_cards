import type { MedicalCardRow } from "../model/types";

export type FetchParams = {
  startIndex: number;
  count: number;
  signal?: AbortSignal;
};

const patients = ["Иванов Иван", "Петров Пётр", "Сидорова Анна", "Ким Алексей", "Алиева Айжан"];
const phones = ["+7 (999) 999-99-99", "+7 (901) 123-45-67", "+7 (777) 777-77-77", "+7 (705) 222-22-22"];

function makeRow(index: number): MedicalCardRow {
  return {
    id: index + 1,
    patient: patients[index % patients.length],
    phone: phones[index % phones.length],
    recordId: index + 1,
  };
}

function sleep(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);

    if (!signal) return;

    const onAbort = () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    };

    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function mockFetchMedicalCards({ startIndex, count, signal }: FetchParams) {
  const delay = 250 + Math.floor(Math.random() * 650);
  await sleep(delay, signal);

  const items: MedicalCardRow[] = [];
  for (let i = 0; i < count; i++) items.push(makeRow(startIndex + i));
  return items;
}
