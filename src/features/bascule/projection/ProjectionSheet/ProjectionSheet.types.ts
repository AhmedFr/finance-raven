import type { ProjectionFormProps } from "../ProjectionForm/ProjectionForm.types";

export interface ProjectionSheetProps extends Omit<ProjectionFormProps, "onCancel"> {
  open: boolean;
  onClose: () => void;
}
