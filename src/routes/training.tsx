import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { PageIntro } from "@/components/content";
import { TrainingForm } from "@/components/training-form";
import { EthioCoders } from "@/components/ethio-coders";
import { useSite } from "@/components/site-shell";
import { trainingTitle, courses } from "@/lib/office-features";
import { text, pageHead, images } from "@/lib/site-data";

export const Route = createFileRoute("/training")({
  validateSearch: (s: Record<string, unknown>) => ({ course: typeof s['course'] === 'string' ? s['course'] : undefined as string | undefined }),
  head: () =>
    pageHead(
      "ICT & Ethio Coders Training Registration",
      "Register your interest in digital skills and Ethio Coders courses for youth, students and civil servants in Atoti Ulo Woreda.",
    ),
  component: Training,
});

function Training() {
  const { t } = useSite();
  const { course } = Route.useSearch();
  return (
    <div className="training-page">
      <div className="training-only-banner"><PageIntro
        eyebrow={t(text("አቶቲ ኡሎ · ዲጂታል ክህሎት", "ATOTI ULO · DIGITAL SKILLS", "ATOTI ULO"))}
        title={t(trainingTitle)}
        description={t(text("ለአቶቲ ኡሎ ወረዳ ወጣቶች፣ ተማሪዎችና የመንግስት ሰራተኞች።", "For youth, students and civil servants in Atoti Ulo Woreda.", "For Atoti Ulo Woreda residents."))}
      /></div>
      <section className="site-container page-body">
        <div className="support-layout">
          <TrainingForm preselectedCourse={course ?? undefined} />
          <aside className="support-aside training-aside">
            <img src={images.school} alt={t(text("የኮምፒውተር ትምህርት ክፍል", "Computer learning classroom", "Classroom"))} />
            <h2><GraduationCap />{t(text("የስልጠና ምርጫዎች", "Training interests", "Courses"))}</h2>
            {Object.values(courses).map((c) => <p key={c.en}>{t(c)}</p>)}
            <p className="sample-note">{t(text("የስልጠና ቀናት ገና አልታወቁም። የስልጠና ፍላጎትዎን ያስመዝግቡ።", "Training dates have not been announced. Register your course interest.", "Dates to be confirmed."))}</p>
          </aside>
        </div>
      </section>
      <EthioCoders />
    </div>
  );
}
