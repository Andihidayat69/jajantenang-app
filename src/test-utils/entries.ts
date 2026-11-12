import type { Entry, EntryInput } from "@/features/expenses/entry";

let counter = 0;

/** Builds a made-up entry for tests. */
export function makeEntry(input: Partial<EntryInput> & Pick<EntryInput, "occurredOn">, createdAt = new Date()): Entry {
  counter += 1;
  return {
    id: `test-${counter}`,
    type: input.type ?? "expense",
    amount: input.amount ?? 10000,
    category: input.type === "income" ? null : (input.category ?? "food_snacks"),
    note: input.note ?? null,
    occurredOn: input.occurredOn,
    createdAt,
    updatedAt: createdAt,
  };
}
