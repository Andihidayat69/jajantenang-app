// Free vs premium rules that are not tied to one screen
// (docs/decisions/0006-premium-education-in-next.md, docs/decisions/0007-free-goal-limit.md).

/** Active (not yet reached) saving goals a free user can have at the same time. */
export const FREE_ACTIVE_GOAL_LIMIT = 3;

/** What the premium offer screen lists. Only features that exist in this version. */
export const premiumPerks = ["Tujuan tabungan tanpa batas", "Modul edukasi premium di Belajar"] as const;
