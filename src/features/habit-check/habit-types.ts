export const habitTypes = ["impulsive", "hard_to_save", "not_tracking", "steady"] as const;
export type HabitType = (typeof habitTypes)[number];
/** A habit an answer can point to; `steady` is the result when there are no signals. */
export type HabitSignal = Exclude<HabitType, "steady">;

export const habitTypeContent: Record<HabitType, { name: string; description: string }> = {
  impulsive: {
    name: "Si Gercep",
    description: "Promo gampang bikin kamu tergoda. Fitur Tahan Dulu bakal jadi teman terbaikmu.",
  },
  hard_to_save: {
    name: "Si Nanti-Nanti",
    description: "Niat nabung ada, tapi sering keduluan pengeluaran. Kita sisihkan di awal, yuk.",
  },
  not_tracking: {
    name: "Si Mengalir",
    description: "Uangmu jalan tanpa dicatat. Mulai dari catat jajan harian dulu, ya.",
  },
  steady: {
    name: "Si Tenang",
    description: "Kebiasaanmu sudah lumayan rapi. Kita jaga biar tetap konsisten.",
  },
};

export function isHabitType(value: string): value is HabitType {
  return (habitTypes as readonly string[]).includes(value);
}
