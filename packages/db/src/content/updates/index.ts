import type { ContentUpdate } from "./types";
import { uiUxModule1 } from "./2026-12-ui-ux-module-1";
import { uiUxModule2 } from "./2026-12-ui-ux-module-2";

/** Every content update, oldest first. Add new ones to the end; never edit one that has shipped. */
export const contentUpdates: ContentUpdate[] = [uiUxModule1, uiUxModule2];
