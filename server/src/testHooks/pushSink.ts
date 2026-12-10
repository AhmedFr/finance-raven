import type { PushSinkRecord } from "../shared";

const PUSH_SINK_LIMIT = 100;

export interface PushSink {
  add(record: PushSinkRecord): void;
  list(): PushSinkRecord[];
  clear(): void;
}

export function createPushSink(limit: number = PUSH_SINK_LIMIT): PushSink {
  let records: PushSinkRecord[] = [];
  return {
    add(record) {
      records = [...records, record].slice(-limit);
    },
    list: () => [...records],
    clear() {
      records = [];
    },
  };
}
