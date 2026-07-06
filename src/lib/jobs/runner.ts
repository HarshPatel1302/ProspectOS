export type JobName =
  | "runLeadSearchJob"
  | "enrichLeadJob"
  | "scoreLeadJob"
  | "generateOutreachJob"
  | "createFollowUpTasksJob"
  | "dailyEmailDraftJob"
  | "approvedEmailSendJob";

export interface JobRunner {
  enqueue<T>(name: JobName, payload: T): Promise<string>;
}

type JobHandler = (payload: unknown) => Promise<unknown>;

const handlers = new Map<JobName, JobHandler>();

export function registerJobHandler(name: JobName, handler: JobHandler) {
  handlers.set(name, handler);
}

export class SyncJobRunner implements JobRunner {
  async enqueue<T>(name: JobName, payload: T): Promise<string> {
    const handler = handlers.get(name);
    if (!handler) {
      throw new Error(`No handler registered for job: ${name}`);
    }
    await handler(payload);
    return `sync-${name}-${Date.now()}`;
  }
}

let runner: JobRunner = new SyncJobRunner();

export function getJobRunner(): JobRunner {
  return runner;
}

export function setJobRunner(next: JobRunner) {
  runner = next;
}
