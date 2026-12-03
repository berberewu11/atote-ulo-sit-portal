import { describe, it, expect } from "vitest";
import { officeHours, instantAnswer, trainingSchema, courses } from "../lib/office-features";
describe("office assistant and training rules", () => {
  it("uses the supplied weekday office hours", () => {
    expect(officeHours).toEqual({
      days: "Monday–Friday",
      start: "2:30",
      end: "11:30",
      timeSystem: "Ethiopian time",
    });
  });
  it("answers office-hour questions in both requested languages", () => {
    expect(instantAnswer("office hours?")?.id).toBe("hours");
    expect(instantAnswer("የስራ ሰዓት?")?.id).toBe("hours");
  });
  it("requires all five registration fields", () => {
    expect(
      trainingSchema.safeParse({
        full_name: "Test Student",
        phone: "+251911123456",
        kebele_school: "Wera School",
        course: "ethio-coders",
        education_level: "secondary",
      }).success,
    ).toBe(true);
    for (const name of ["full_name", "phone", "kebele_school", "course", "education_level"]) {
      const record: Record<string, string> = {
        full_name: "Test Student",
        phone: "+251911123456",
        kebele_school: "Wera School",
        course: "ethio-coders",
        education_level: "secondary",
      };
      delete record[name];
      expect(trainingSchema.safeParse(record).success).toBe(false);
    }
  });
  it("accepts Ethio Coders and ICT registration selections", () => {
    expect(Object.keys(courses)).toContain("ethio-coders");
    expect(Object.keys(courses)).toContain("ict-basics");
    expect(
      trainingSchema.safeParse({
        full_name: "Test",
        phone: "not-a-phone",
        kebele_school: "School",
        course: "ethio-coders",
        education_level: "secondary",
      }).success,
    ).toBe(false);
  });
});
