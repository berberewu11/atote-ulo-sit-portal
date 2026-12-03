import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "./ui/button";
import { useSite } from "./site-shell";
import { text } from "@/lib/site-data";
import { trainingSchema, courses, educationLevels } from "@/lib/office-features";
import { submitTraining } from "@/lib/training.functions";
export function TrainingForm({ preselectedCourse }: { preselectedCourse?: string | undefined }) {
  const { t } = useSite();
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState(false);
  const submit = useServerFn(submitTraining);
  if (reference)
    return (
      <div className="request-confirmation" role="status">
        <CheckCircle2 size={40} />
        <h2>{t(text("ምዝገባዎ ተቀብሏል", "Registration received", "Registration received"))}</h2>
        <strong>{reference}</strong>
        <p>
          {t(
            text(
              "ይህን የማጣቀሻ ቁጥር ያስቀምጡ። የስልጠና ቀናትና መቀመጫዎች ገና አልተረጋገጡም፤ ምዝገባው የመቀመጫ ዋስትና አይደለም።",
              "Keep this reference. Training dates and places are not yet confirmed; registration does not guarantee a seat.",
              "Keep this reference.",
            ),
          )}
        </p>
        <Button variant="outline" onClick={() => setReference("")}>
          {t(text("ሌላ ምዝገባ", "Another registration", "Another registration"))}
        </Button>
      </div>
    );
  return (
    <form
      className="form-grid"
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending) return;
        setError(false);
        const parsed = trainingSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
        if (!parsed.success) {
          setError(true);
          return;
        }
        setPending(true);
        try {
          const result = await submit({ data: parsed.data });
          setReference(result.reference);
        } catch {
          setError(true);
        } finally {
          setPending(false);
        }
      }}
    >
      <label>
        {t(text("ሙሉ ስም", "Full Name", "Full Name"))}
        <input
          className="field"
          name="full_name"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          required
        />
      </label>
      <label>
        {t(text("ስልክ ቁጥር", "Phone Number", "Phone"))}
        <input
          className="field"
          name="phone"
          type="tel"
          autoComplete="tel"
          minLength={9}
          maxLength={20}
          required
          placeholder="+251…"
        />
      </label>
      <label className="form-wide">
        {t(text("ቀበሌ / ትምህርት ቤት", "Kebele / School", "Kebele / School"))}
        <input className="field" name="kebele_school" minLength={2} maxLength={150} required />
      </label>
      <label>
        {t(text("የስልጠና ምርጫ", "Course Selection", "Course"))}
        <select className="field" name="course" required defaultValue={preselectedCourse ?? ""}>
          <option value="" disabled>
            {t(text("ስልጠና ይምረጡ", "Select a course", "Select a course"))}
          </option>
          {Object.entries(courses).map(([id, label]) => (
            <option key={id} value={id}>
              {t(label)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t(text("የትምህርት ደረጃ", "Education Level", "Education"))}
        <select className="field" name="education_level" required defaultValue="">
          <option value="" disabled>
            {t(text("ደረጃ ይምረጡ", "Select education level", "Select level"))}
          </option>
          {Object.entries(educationLevels).map(([id, label]) => (
            <option key={id} value={id}>
              {t(label)}
            </option>
          ))}
        </select>
      </label>
      <p className="form-wide sample-note">
        {t(
          text(
            "መረጃዎ ለስልጠና ቅንጅት በፈቃድ ባላቸው የጽ/ቤት ሰራተኞች ብቻ ይታያል።",
            "Your details are visible only to authorized office staff for training coordination.",
            "Private to office staff.",
          ),
        )}
      </p>
      {error && (
        <p className="form-wide text-destructive" role="alert">
          {t(
            text(
              "ምዝገባው አልተቀመጠም። መረጃዎንና ስልክዎን ያረጋግጡ፣ እንደገና ይሞክሩ።",
              "Registration was not saved. Check your details and phone number, then try again.",
              "Registration failed.",
            ),
          )}
        </p>
      )}
      <div className="form-wide">
        <Button type="submit" disabled={pending}>
          <Send />
          {t(
            pending
              ? text("በመመዝገብ ላይ…", "Registering…", "Registering…")
              : text("ምዝገባ ላክ", "Submit registration", "Register"),
          )}
        </Button>
      </div>
    </form>
  );
}
