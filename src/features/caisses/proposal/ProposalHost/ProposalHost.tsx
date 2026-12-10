import { useState } from "react";
import { Toast } from "../../../../components/Toast";
import { useProposalStore } from "../proposalStore";
import { ProposalSession } from "../ProposalSession";

export function ProposalHost() {
  const request = useProposalStore((s) => s.request);
  const close = useProposalStore((s) => s.close);
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <>
      {request && <ProposalSession request={request} onClose={close} onDone={setNotice} />}
      {notice && <Toast message={notice} onClose={() => setNotice(null)} />}
    </>
  );
}
