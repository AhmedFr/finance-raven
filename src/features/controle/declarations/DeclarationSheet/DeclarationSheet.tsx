import { Drawer } from "../../../../components/Drawer";
import { PROOF_REMOVE_FAILED_MESSAGE } from "../../../../data/control/control.constants";
import { removeProof } from "../../../../data/control";
import { urssafPeriodLabel } from "../../../../domain/dashboard/periodLabel";
import { useInstanceStatus } from "../../../../instance/status/useInstanceStatus";
import { useAppStore } from "../../../../store/appStore";
import { DeclarationForm } from "../DeclarationForm";
import { newId } from "../../../../lib/newId";
import { saveDeclarationWithProof } from "../saveDeclarationWithProof";
import type { DeclarationSheetProps } from "./DeclarationSheet.types";

export function DeclarationSheet({ row, today, creationDate, onClose, onDone }: DeclarationSheetProps) {
  const mode = useInstanceStatus((s) => s.mode);
  const saveDeclaration = useAppStore((s) => s.saveDeclaration);
  const removeDeclaration = useAppStore((s) => s.removeDeclaration);
  const title = row ? `${row.declaration ? "Modifier" : "Déclarer"} · ${urssafPeriodLabel(row.period, creationDate)}` : "Déclaration";
  return (
    <Drawer open={row !== null} title={title} onClose={onClose}>
      {row && (
        <DeclarationForm
          key={row.period.key} row={row} today={today} onCancel={onClose}
          onSubmit={async (input, file) => {
            const failure = await saveDeclarationWithProof({ mode, save: saveDeclaration, newId }, { input, file, existing: row.declaration });
            if (!failure) onDone("Déclaration enregistrée");
            return failure;
          }}
          onDelete={async (declaration) => {
            try {
              await removeProof(mode, declaration.id);
            } catch {
              return PROOF_REMOVE_FAILED_MESSAGE;
            }
            removeDeclaration(declaration.id);
            onDone("Déclaration supprimée");
            return null;
          }}
        />
      )}
    </Drawer>
  );
}
