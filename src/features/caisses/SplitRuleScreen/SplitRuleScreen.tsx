import { useId, useMemo, useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { Field } from "../../../components/Field";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { Toast } from "../../../components/Toast";
import { envelopeBalances, sortEnvelopes } from "../../../domain/caisses";
import { useAppStore } from "../../../store/appStore";
import { ReserveSuggestionCard } from "../ReserveSuggestionCard";
import { RuleExample } from "../RuleExample";
import { RuleRemainderSection } from "../RuleRemainderSection";
import { RuleStepSection } from "../RuleStepSection";
import { reserveApplyState, reservePatch } from "./reserveSuggestion";
import { useReserveSuggestion } from "./useReserveSuggestion";
import { useSplitRuleEditor } from "./useSplitRuleEditor";
import styles from "./SplitRuleScreen.module.css";

function Editor() {
  const caisses = useAppStore((s) => s.caisses);
  const setSplitRule = useAppStore((s) => s.setSplitRule);
  const setTrackFrom = useAppStore((s) => s.setTrackFrom);
  const envelopes = useMemo(() => sortEnvelopes(caisses.envelopes), [caisses.envelopes]);
  const balances = useMemo(() => envelopeBalances(caisses.envelopes, caisses.allocations), [caisses.envelopes, caisses.allocations]);
  const editor = useSplitRuleEditor(caisses.rule, { envelopes, balances, trackFrom: caisses.trackFrom });
  const [saved, setSaved] = useState(false);
  const trackId = useId();
  const { draft } = editor;
  const reserve = useReserveSuggestion();
  const percent = reserve.suggestion?.percent ?? 0;
  const save = () => {
    setSplitRule(editor.rule);
    setTrackFrom(draft.trackFrom === "" ? null : draft.trackFrom);
    setSaved(true);
  };
  return (
    <>
      <ReserveSuggestionCard
        {...reserve} state={reserveApplyState(percent, draft, caisses.rule, envelopes)}
        onApply={() => editor.patch(reservePatch(percent, draft, envelopes))}
      />
      <RuleStepSection
        title="1. Réserve fiscale" envelopes={envelopes} envelopeId={draft.reserveEnvelopeId} valueLabel="Pourcentage du brut" value={draft.reservePercent}
        onEnvelope={(id) => editor.patch({ reserveEnvelopeId: id })} onValue={(v) => editor.patch({ reservePercent: v })}
      />
      <RuleStepSection
        title="2. Vie courante" envelopes={envelopes} envelopeId={draft.fixedEnvelopeId} valueLabel="Montant fixe" value={draft.fixedAmount}
        onEnvelope={(id) => editor.patch({ fixedEnvelopeId: id })} onValue={(v) => editor.patch({ fixedAmount: v })}
      />
      <RuleRemainderSection
        envelopes={envelopes} shares={draft.shares} total={editor.total}
        onChange={editor.patchShare} onAdd={editor.addShare} onRemove={editor.removeShare}
      />
      <Card title="Depuis quand">
        <Field label="Répartir les encaissements à partir du" htmlFor={trackId}>
          <input id={trackId} type="date" value={draft.trackFrom} onChange={(e) => editor.patch({ trackFrom: e.target.value })} />
        </Field>
      </Card>
      <RuleExample gross={editor.gross} onGross={editor.setGross} result={editor.example} />
      {editor.issues.length > 0 && (
        <ul role="alert" className={styles.issues}>
          {editor.issues.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}
      <div className={styles.actions}>
        <Button variant="primary" disabled={editor.issues.length > 0} onClick={save}>Enregistrer la règle</Button>
      </div>
      {saved && <Toast message="Règle enregistrée" onClose={() => setSaved(false)} />}
    </>
  );
}

export function SplitRuleScreen() {
  const setUp = useAppStore((s) => s.caisses.setupAt !== null);
  return (
    <>
      <ScreenHeader eyebrow="Caisses" title="Règle de répartition" intro={<PageIntro id="regle" />} />
      {setUp ? <Editor /> : (
        <>
          <p>Crée d'abord tes caisses pour fixer une règle.</p>
          <Link to="/caisses" className={styles.back}>Aller aux caisses</Link>
        </>
      )}
    </>
  );
}
