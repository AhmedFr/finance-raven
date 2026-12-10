import type { Entry } from "../model.types";
import { formatDay, formatEur, formatMoney } from "../format/format";
import type { JournalContext, JournalEvent } from "./journal.types";
import { diffFields } from "./diffFields";
import type { FieldDiff } from "./diffFields";
import { makeEvent } from "./makeEvent";

const STATUS_LABELS = { recu: "Reçu", prevu: "Prévu" } as const;
const ZONE_LABELS = { FR: "France", UE: "Union européenne", HORS_UE: "Hors UE" } as const;
const text = (v: unknown) => (v === "" || v === null ? "Aucun" : String(v));

function describe(entry: Entry, clientName: string): string {
  const label = entry.label.trim() === "" ? "sans libellé" : `« ${entry.label.trim()} »`;
  return `${formatMoney(entry.amount, entry.currency)} de ${clientName}, ${label}, le ${formatDay(entry.date)}`;
}

export function entryCreatedEvent(ctx: JournalContext, entry: Entry, clientName: string): JournalEvent {
  const kind = entry.status === "recu" ? "Encaissement" : "Encaissement prévu";
  return makeEvent(ctx, "entry_created", `${kind} créé : ${describe(entry, clientName)}`, entry.id);
}

export function entryDeletedEvent(ctx: JournalContext, entry: Entry, clientName: string): JournalEvent {
  return makeEvent(ctx, "entry_deleted", `Encaissement supprimé : ${describe(entry, clientName)}`, entry.id);
}

export function entryEditedEvent(
  ctx: JournalContext,
  before: Entry,
  after: Entry,
  clientNames: Record<string, string>,
): JournalEvent | null {
  const client = (id: unknown) => clientNames[String(id)] ?? String(id);
  const fields: FieldDiff[] = [
    { field: "Date", before: before.date, after: after.date, show: (v) => formatDay(String(v)) },
    { field: "Client", before: before.sourceId, after: after.sourceId, show: client },
    { field: "Libellé", before: before.label, after: after.label, show: text },
    { field: "Montant", before: formatMoney(before.amount, before.currency), after: formatMoney(after.amount, after.currency), show: text },
    { field: "Devise", before: before.currency, after: after.currency, show: text },
    { field: "Montant en EUR", before: before.eurReceived, after: after.eurReceived, show: (v) => (v === null ? "Estimé" : formatEur(Number(v))) },
    { field: "Statut", before: before.status, after: after.status, show: (v) => STATUS_LABELS[v as Entry["status"]] },
    { field: "Zone", before: before.zone, after: after.zone, show: (v) => ZONE_LABELS[v as Entry["zone"]] },
  ];
  const changes = diffFields(fields);
  if (changes.length === 0) return null;
  const name = after.label.trim() === "" ? formatMoney(after.amount, after.currency) : `« ${after.label.trim()} »`;
  return makeEvent(ctx, "entry_edited", `Encaissement modifié : ${name} (${changes.map((c) => c.field.toLowerCase()).join(", ")})`, after.id, changes);
}
