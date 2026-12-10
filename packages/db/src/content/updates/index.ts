import type { ContentUpdate } from "./types";
import { uiUxModule1 } from "./2026-12-ui-ux-module-1";

/** Every content update, oldest first. Add new ones to the end; never edit one that has shipped. */
export const contentUpdates: ContentUpdate[] = [uiUxModule1];
