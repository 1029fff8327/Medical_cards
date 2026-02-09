import type { MedicalCardRow } from "../model/types";

export type FetchParams = {
  startIndex: number;
  count: number;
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

export function mockFetchMedicalCards({ startIndex, count }: FetchParams): Promise<MedicalCardRow[]> {
  const delay = 250 + Math.floor(Math.random() * 650);

  return new Promise((resolve) => {
    setTimeout(() => {
      const items: MedicalCardRow[] = [];
      for (let i = 0; i < count; i++) {
        items.push(makeRow(startIndex + i));
      }
      resolve(items);
    }, delay);
  });
}
