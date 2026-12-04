import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { syncSabWiki } from "@/lib/sab-wiki";

const requestSchema = z.object({ scope: z.literal("core") });

export const Route = createFileRoute("/api/public/jobs/sync-sab-wiki")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const parsed = requestSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ ok: false, error: "Expected the core wiki sync request." }, { status: 400 });

        try {
          const result = await syncSabWiki();
          return Response.json({ ok: true, ...result });
        } catch (error) {
          const message = error instanceof Error ? error.message : "The wiki refresh failed.";
          console.error("SAB Wiki scheduled refresh failed", message);
          return Response.json({ ok: false, error: message }, { status: 502 });
        }
      },
    },
  },
});
