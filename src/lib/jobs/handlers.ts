import { runLeadPipeline, generateLeadOutreach, rescoreLead } from "@/lib/pipeline/lead-pipeline";
import { registerJobHandler } from "./runner";
import type { SearchPlan } from "@/types";

export function registerDefaultJobs() {
  registerJobHandler("runLeadSearchJob", async (payload) => {
    const data = payload as {
      leadListId: string;
      searchPlan: SearchPlan;
      source?: string;
    };
    return runLeadPipeline(data);
  });

  registerJobHandler("scoreLeadJob", async (payload) => {
    const { leadId } = payload as { leadId: string };
    return rescoreLead(leadId);
  });

  registerJobHandler("generateOutreachJob", async (payload) => {
    const { leadId } = payload as { leadId: string };
    return generateLeadOutreach(leadId);
  });

  registerJobHandler("createFollowUpTasksJob", async (payload) => {
    return payload;
  });

  registerJobHandler("enrichLeadJob", async (payload) => payload);
  registerJobHandler("dailyEmailDraftJob", async (payload) => payload);
  registerJobHandler("approvedEmailSendJob", async (payload) => payload);
}

registerDefaultJobs();
