export const PROOF_ACCEPT = ".pdf,.png,.jpg,.jpeg,.txt,.csv,application/pdf,image/png,image/jpeg,text/plain,text/csv";

export const PROOF_EXTENSION_MIME: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  txt: "text/plain",
  csv: "text/csv",
};

export const PROOF_TOO_LARGE_MESSAGE = "Ce fichier dépasse 5 Mo.";
export const PROOF_BAD_TYPE_MESSAGE = "Format accepté : PDF, PNG, JPEG, TXT ou CSV.";
export const PROOF_FAILED_MESSAGE = "Le fichier n'a pas pu être enregistré, réessaie.";
export const PROOF_REMOVE_FAILED_MESSAGE = "Le fichier justificatif n'a pas pu être supprimé, réessaie.";
