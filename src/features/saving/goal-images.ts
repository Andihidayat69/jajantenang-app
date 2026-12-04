import type { ImageSourcePropType } from "react-native";

import type { GoalIcon } from "./goals";

/**
 * One bundled picture per goal icon (docs/specs/smart-saving.md, "Goal Pictures").
 * Built by tools/build_goal_images.py. 9:5, subject on the right; the card fades the left side.
 */
export const goalImages: Record<GoalIcon, ImageSourcePropType> = {
  smartphone: require("@/assets/goals/smartphone.webp"),
  music: require("@/assets/goals/music.webp"),
  map: require("@/assets/goals/map.webp"),
  gift: require("@/assets/goals/gift.webp"),
  book: require("@/assets/goals/book.webp"),
  shield: require("@/assets/goals/shield.webp"),
  home: require("@/assets/goals/home.webp"),
  star: require("@/assets/goals/star.webp"),
};

export const GOAL_IMAGE_RATIO = 9 / 5;
