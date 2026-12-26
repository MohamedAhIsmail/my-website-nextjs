import type { IconType } from "react-icons";
import {
  PiBrowserDuotone,
  PiChatsCircleDuotone,
  PiCloudArrowUpDuotone,
  PiCodeDuotone,
  PiDatabaseDuotone,
  PiDeviceMobileDuotone,
  PiHardDrivesDuotone,
  PiMagnifyingGlassDuotone,
  PiPaletteDuotone,
  PiPuzzlePieceDuotone,
  PiSparkleDuotone,
  PiStackDuotone,
  PiTestTubeDuotone,
  PiTreeStructureDuotone,
  PiWrenchDuotone,
} from "react-icons/pi";

/* Categories are free text in the dashboard, so they are matched by the words
   in them. The first match wins. */
const ICONS: [RegExp, IconType][] = [
  [/full.?stack/, PiStackDuotone],
  [/front.?end|\bui\b|\bweb\b/, PiBrowserDuotone],
  [/back.?end|server|\bapis?\b/, PiHardDrivesDuotone],
  [/database|\bdata\b|sql/, PiDatabaseDuotone],
  [/\bseo\b|search|marketing/, PiMagnifyingGlassDuotone],
  [/practice|pattern|architect|method|principle/, PiTreeStructureDuotone],
  [/wordpress|\bcms\b/, PiPuzzlePieceDuotone],
  [/devops|cloud|deploy|hosting/, PiCloudArrowUpDuotone],
  [/test|quality|\bqa\b/, PiTestTubeDuotone],
  [/mobile|android|\bios\b/, PiDeviceMobileDuotone],
  [/design|\bux\b/, PiPaletteDuotone],
  [/soft|communicat|team|leader|people/, PiChatsCircleDuotone],
  [/tool|platform/, PiWrenchDuotone],
  [/language|programming/, PiCodeDuotone],
];

export const categoryIcon = (category: string): IconType =>
  ICONS.find(([words]) => words.test(category.toLowerCase()))?.[1] ??
  PiSparkleDuotone;
