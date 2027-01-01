export type PageIntroId =
  | "accueil" | "echeances" | "plan" | "encaissements" | "bascule" | "controle" | "declarations" | "journal"
  | "depenses" | "budget" | "categories" | "dettes" | "caisses" | "regle" | "patrimoine" | "biens"
  | "impots" | "comptes" | "import" | "transactions" | "reglages" | "notifications";

export interface PageIntroProps {
  id: PageIntroId;
}
