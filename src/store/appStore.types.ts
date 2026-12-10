import type {
  AccountantQuestion, Activity, ActivityRates, AnnualCharge, BasculeData, Entry, PaidFlags, PaymentLag, Profile,
  ProjectionSegment, Source, StatusScenario,
} from "../domain/model.types";
import type { Asset, AssetInput, AssetPatch, AssetValue, AssetValueInput, PatrimoineData } from "../domain/assets/assets.types";
import type { Allocation, CaissesData, Envelope, SplitRule } from "../domain/caisses/caisses.types";
import type { ExpensesData, Purchase, Subscription, SubscriptionPrice } from "../domain/expenses/expenses.types";
import type {
  BudgetData, Category, CategoryInput, CategoryPatch, CategoryRule, CategoryRuleInput, CategoryRulePatch,
} from "../domain/budget/budget.types";
import type { ControlData, Declaration, DeclarationInput } from "../domain/control/control.types";
import type { GuideData, GuideStepId, TourStatus } from "../domain/guide/guide.types";
import type { JournalEvent } from "../domain/journal/journal.types";
import type { ImportKeeps } from "../backup/importKeeps";
import type { Debt, DebtInput, DebtPatch, DebtRepayment, RepaymentInput } from "../domain/debts/debts.types";

export interface AppData {
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  paid: PaidFlags;
  bascule: BasculeData;
  expenses: ExpensesData;
  caisses: CaissesData;
  patrimoine: PatrimoineData;
  budget: BudgetData;
  control: ControlData;
  guide: GuideData;
}

export interface AppState extends AppData {
  onboarded: boolean;
  ui: { year: number | null };
  lastExportAt: string | null;
}

export type EntryInput = Omit<Entry, "id">;
export type SourceInput = Omit<Source, "id">;
export type PaidKind = keyof PaidFlags;
export type ActivityInput = Omit<Activity, "id">;
export type SegmentInput = Omit<ProjectionSegment, "id">;
export type ChargeInput = Omit<AnnualCharge, "id">;
export type ScenarioPatch = Partial<Omit<StatusScenario, "year">>;
export type PurchaseInput = Omit<Purchase, "id">;
export type PriceInput = Omit<SubscriptionPrice, "id">;
export type SubscriptionInput = Omit<Subscription, "id" | "prices"> & { prices: PriceInput[] };
export type SubscriptionPatch = Partial<Omit<Subscription, "id" | "prices">>;
export type EnvelopeInput = Omit<Envelope, "id" | "priority">;
export type AllocationInput = Omit<Allocation, "id">;

export interface AppActions {
  completeOnboarding(profile: Profile, sources: Source[]): void;
  loadDemo(today: string): void;
  updateProfile(patch: Partial<Profile>): void;
  setRateOverride(key: keyof ActivityRates, value: number | null): void;
  addSource(input: SourceInput): Source;
  updateSource(id: string, patch: Partial<SourceInput>): void;
  removeSource(id: string): boolean;
  addEntry(input: EntryInput): Entry;
  updateEntry(id: string, patch: Partial<EntryInput>): void;
  removeEntry(id: string): void;
  setPaid(kind: PaidKind, key: string, value: boolean): void;
  setYear(year: number): void;
  importData(data: AppData, keeps?: ImportKeeps): void;
  markExported(at: string): void;
  resetAll(): void;
  addActivity(input: ActivityInput): Activity;
  updateActivity(id: string, patch: Partial<ActivityInput>): void;
  removeActivity(id: string): void;
  addProjectionSegment(sourceId: string, input: SegmentInput): ProjectionSegment;
  updateProjectionSegment(sourceId: string, segmentId: string, patch: Partial<SegmentInput>): void;
  removeProjectionSegment(sourceId: string, segmentId: string): void;
  setProjectionLag(sourceId: string, lag: PaymentLag): void;
  updateScenario(year: number, patch: ScenarioPatch): void;
  addQuestion(text: string): AccountantQuestion;
  updateQuestion(id: string, patch: Partial<Omit<AccountantQuestion, "id">>): void;
  removeQuestion(id: string): void;
  addCharge(input: ChargeInput): AnnualCharge;
  updateCharge(id: string, patch: Partial<ChargeInput>): void;
  removeCharge(id: string): void;
  setAccountantMeetingDate(date: string | null): void;
  setGoals(text: string): void;
  addPurchase(input: PurchaseInput): Purchase;
  updatePurchase(id: string, patch: Partial<PurchaseInput>): void;
  removePurchase(id: string): void;
  addSubscription(input: SubscriptionInput): Subscription;
  updateSubscription(id: string, patch: SubscriptionPatch): void;
  removeSubscription(id: string): void;
  changeSubscriptionPrice(id: string, price: PriceInput): boolean;
  removeSubscriptionPrice(id: string, priceId: string): void;
  cancelSubscription(id: string, endDate: string | null): void;
  setupCaisses(today: string): boolean;
  addEnvelope(input: EnvelopeInput): Envelope;
  updateEnvelope(id: string, patch: Partial<EnvelopeInput>): void;
  removeEnvelope(id: string): void;
  moveEnvelope(id: string, direction: -1 | 1): void;
  setSplitRule(rule: SplitRule): void;
  setTrackFrom(date: string | null): void;
  addAllocations(inputs: AllocationInput[]): Allocation[];
  removeAllocation(id: string): void;
  dismissProposal(key: string): void;
  addAsset(input: AssetInput): Asset | null;
  updateAsset(id: string, patch: AssetPatch): void;
  removeAsset(id: string): void;
  setAssetValue(assetId: string, input: AssetValueInput): AssetValue | null;
  removeAssetValue(assetId: string, valueId: string): boolean;
  addCategory(input: CategoryInput): Category;
  updateCategory(id: string, patch: CategoryPatch): void;
  setCategoryArchived(id: string, archived: boolean): void;
  removeCategory(id: string): boolean;
  mergeCategory(fromId: string, toId: string): boolean;
  addRule(input: CategoryRuleInput): CategoryRule;
  updateRule(id: string, patch: CategoryRulePatch): void;
  removeRule(id: string): void;
  moveRule(id: string, direction: "up" | "down"): void;
  setTotalTarget(value: number | null): void;
  addDebt(input: DebtInput): Debt | null;
  updateDebt(id: string, patch: DebtPatch): void;
  removeDebt(id: string): void;
  addRepayment(debtId: string, input: RepaymentInput): DebtRepayment | null;
  removeRepayment(debtId: string, repaymentId: string): void;
  saveDeclaration(input: DeclarationInput, id?: string): Declaration;
  removeDeclaration(id: string): void;
  recordJournal(events: JournalEvent[]): void;
  skipGuideStep(id: GuideStepId): void;
  restoreGuideStep(id: GuideStepId): void;
  hideChecklist(): void;
  showChecklist(): void;
  setTourStatus(status: TourStatus): void;
  hideIntro(pageId: string): void;
  showAllIntros(): void;
}

export type AppStore = AppState & AppActions;
