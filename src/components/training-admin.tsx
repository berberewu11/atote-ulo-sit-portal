import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { useSite } from "./site-shell";
import { text } from "@/lib/site-data";
import { courses, educationLevels, trainingTitle } from "@/lib/office-features";
import { getTrainingRegistrations } from "@/lib/training.functions";
import { supabase } from "@/integrations/supabase/client";

export function TrainingAdmin() {
  const { t } = useSite();
  const load = useServerFn(getTrainingRegistrations);
  const data = useQuery({ queryKey: ["office-inbox", "training"], queryFn: () => load(), retry: false });

  return (
    <>
      <div className="section-heading mt-8">
        <h2>{t(trainingTitle)}</h2>
        <Button variant="ghost" size="icon"
          aria-label={t(text("አድስ", "Refresh registrations", "Refresh"))}
          title={t(text("አድስ", "Refresh registrations", "Refresh"))}
          onClick={() => data.refetch()}>
          <RefreshCw />
        </Button>
      </div>

      {data.isPending ? (
        <p role="status">{t(text("በመጫን ላይ…", "Loading…", "Loading…"))}</p>
      ) : data.isError ? (
        <p role="alert">{t(text("ምዝገባዎችን ማንበብ አልተቻለም።", "Unable to load registrations.", "Unable."))}</p>
      ) : (
        <>
          {!data.data?.length && <p>{t(text("ምዝገባዎች ገና የሉም።", "No training registrations yet.", "No registrations."))}</p>}
          {data.data?.map((r) => (
            <article className="request-row" key={r.id}>
              <div>
                <strong>{r.reference}</strong>
                <h3>{r.full_name}</h3>
                <p>{r.phone} · {r.kebele_school}</p>
                <p>{t(courses[r.course as keyof typeof courses])} · {t(educationLevels[r.education_level as keyof typeof educationLevels])}</p>
                <small>{new Date(r.created_at).toLocaleString()}</small>
              </div>
              <div>
                <Button
                  variant="ghost" size="icon"
                  title={t(text('ሰርዝ', 'Delete', 'Haquu'))}
                  aria-label={t(text('ምዝገባውን ሰርዝ', 'Delete registration', 'Haquu'))}
                  style={{ color: '#D6453D' }}
                  onClick={async () => {
                    if (!window.confirm(t(text('ይህን ምዝገባ ለመሰረዝ ይፈልጋሉ?', 'Delete this registration?', 'Delete?')))) return;
                    const { error } = await (supabase as any).from('training_registrations').delete().eq('id', r.id);
                    if (error) {
                      toast.error(`${t(text('መሰረዝ አልተቻለም', 'Could not delete', 'Hin haqamne'))}: ${error.message}`);
                    } else {
                      toast.success(t(text('ተሰርዟል', 'Deleted', 'Haqame')));
                      data.refetch();
                    }
                  }}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </article>
          ))}
        </>
      )}
    </>
  );
}
