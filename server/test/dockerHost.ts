import { execFileSync } from "node:child_process";

export function ensureDockerHost(): void {
  if (process.env.DOCKER_HOST) return;
  try {
    const host = execFileSync("docker", ["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], { encoding: "utf8" }).trim();
    if (host) process.env.DOCKER_HOST = host;
  } catch {
    return;
  }
}
