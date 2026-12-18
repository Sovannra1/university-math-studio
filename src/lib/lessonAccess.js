import { canUserAccess } from "@/lib/accessControl";

// Which lesson JSON fields each gated feature unlocks
const FEATURE_FIELDS = {
  slides: ["slides"],
  reading: ["detailedReading", "workedExamples"],
  practice: ["practiceExercises"],
  video: ["videos"],
};
export const LESSON_FEATURES = [...Object.keys(FEATURE_FIELDS), "challenge"];

function pick(source, keys) {
  return Object.fromEntries(
    keys.filter((k) => source?.[k] !== undefined).map((k) => [k, source[k]])
  );
}

/** Titles only: safe to send to anyone, including visitors who are not signed in. */
export function toLessonOutline(lesson) {
  if (!lesson) return null;
  return {
    ...pick(lesson, ["id", "subject", "titleKh", "titleEn", "partKh", "isPlaceholder"]),
    subTopics: (lesson.subTopics || []).map((st) =>
      pick(st, ["id", "titleKh", "titleEn"])
    ),
    ...(lesson.chapterChallenge && {
      chapterChallenge: pick(lesson.chapterChallenge, ["titleKh", "titleEn"]),
    }),
  };
}

/** Returns the features this user may open and a lesson holding only their content. */
export function filterLessonForUser({ lesson, user, accessConfig, subjectId }) {
  const features = Object.fromEntries(
    LESSON_FEATURES.map((featureKey) => [
      featureKey,
      canUserAccess({ user, accessConfig, subjectId, featureKey }).allowed,
    ])
  );
  const fields = Object.keys(FEATURE_FIELDS)
    .filter((f) => features[f])
    .flatMap((f) => FEATURE_FIELDS[f]);

  const outline = toLessonOutline(lesson);
  return {
    features,
    lesson: {
      ...outline,
      ...pick(lesson, fields),
      subTopics: (lesson.subTopics || []).map((st, i) => ({
        ...outline.subTopics[i],
        ...pick(st, fields),
      })),
      ...(features.challenge &&
        lesson.chapterChallenge && { chapterChallenge: lesson.chapterChallenge }),
    },
  };
}
