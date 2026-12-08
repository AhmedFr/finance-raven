import { Drawer } from "../../../../components/Drawer";
import { ProjectionForm } from "../ProjectionForm";
import type { ProjectionSheetProps } from "./ProjectionSheet.types";

export function ProjectionSheet({ open, onClose, ...form }: ProjectionSheetProps) {
  return (
    <Drawer open={open} title="Projection" onClose={onClose}>
      {open && <ProjectionForm {...form} onCancel={onClose} />}
    </Drawer>
  );
}
