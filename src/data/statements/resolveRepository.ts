import type { AppMode } from "../../instance/status/instanceStatus.types";
import { createLocalRepository } from "./local/createLocalRepository";
import type { StatementsRepository } from "./statementsRepository.types";

const cache = new Map<AppMode, Promise<StatementsRepository>>();

async function create(mode: AppMode): Promise<StatementsRepository> {
  if (mode === "local") return createLocalRepository();
  const { createInstanceRepository } = await import("./instance/createInstanceRepository");
  return createInstanceRepository((input, init) => fetch(input, init));
}

export function resolveRepository(mode: AppMode): Promise<StatementsRepository> {
  let repository = cache.get(mode);
  if (!repository) {
    repository = create(mode);
    cache.set(mode, repository);
    repository.catch(() => cache.delete(mode));
  }
  return repository;
}
