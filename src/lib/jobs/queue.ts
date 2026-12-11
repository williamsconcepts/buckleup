export type JobHandler<TPayload = unknown> = (payload: TPayload) => Promise<void>;

export interface QueuedJob<TPayload = unknown> {
  id: string;
  name: string;
  payload: TPayload;
  attempts: number;
  maxAttempts: number;
  status: "queued" | "completed" | "failed";
  lastError?: string;
}

const handlers = new Map<string, JobHandler>();
const jobHistory: QueuedJob[] = [];

export function registerJobHandler<TPayload>(name: string, handler: JobHandler<TPayload>): void {
  handlers.set(name, handler as JobHandler);
}

/**
 * Lightweight stateless-friendly job dispatcher with retries.
 * Can be swapped to BullMQ/Upstash QStash by replacing enqueueJob implementation.
 */
export async function enqueueJob<TPayload>(
  name: string,
  payload: TPayload,
  maxAttempts = 3
): Promise<QueuedJob<TPayload>> {
  const job: QueuedJob<TPayload> = {
    id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    payload,
    attempts: 0,
    maxAttempts,
    status: "queued",
  };

  const handler = handlers.get(name);
  if (!handler) {
    job.status = "failed";
    job.lastError = `No handler registered for job "${name}"`;
    jobHistory.push(job);
    return job;
  }

  while (job.attempts < job.maxAttempts) {
    job.attempts += 1;
    try {
      await handler(payload);
      job.status = "completed";
      jobHistory.push(job);
      return job;
    } catch (error) {
      job.lastError = error instanceof Error ? error.message : String(error);
    }
  }

  job.status = "failed";
  jobHistory.push(job);
  return job;
}

export function getRecentJobs(): QueuedJob[] {
  return [...jobHistory];
}

export function clearJobQueue(): void {
  handlers.clear();
  jobHistory.length = 0;
}
