import { ArrowLeftRight, FileText, Briefcase, BadgePercent, HandCoins, HardDriveDownload, Landmark, PiggyBank, Receipt, ShieldCheck, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CheckId } from "../../../domain/checks/checks.types";

export const CHECK_ICONS: Record<CheckId, LucideIcon> = {
  acre: BadgePercent,
  vfl: Receipt,
  cap: TrendingUp,
  tva: Landmark,
  fx: ArrowLeftRight,
  backup: HardDriveDownload,
  activity: Briefcase,
  reserve: PiggyBank,
  statement: FileText,
  payment: HandCoins,
  control: ShieldCheck,
};

export const CHECK_LINKS: Record<CheckId, string | null> = {
  acre: "/reglages",
  vfl: "/impots",
  cap: "/impots",
  tva: "/impots",
  fx: "/encaissements",
  backup: "/reglages",
  activity: "/bascule/activites",
  reserve: "/caisses",
  statement: "/donnees/import",
  payment: "/encaissements",
  control: "/controle",
};
