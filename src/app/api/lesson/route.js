import { getLessonById } from "@/lib/lessons";
import { filterLessonForUser } from "@/lib/lessonAccess";
import { accessErrorResponse, getRequestAccess } from "@/lib/server/requestAccess";

/** GET /api/lesson?id=<lessonId> — lesson content limited to what the caller may open. */
export async function GET(request) {
  try {
    const { user, accessConfig } = await getRequestAccess(request);
    const lessonId = new URL(request.url).searchParams.get("id") || "";
    const { lesson, activeSubjectId } = lessonId
      ? await getLessonById(lessonId)
      : { lesson: null };

    // getLessonById falls back to the first lesson for unknown ids
    if (!lesson || lesson.id !== lessonId) {
      return Response.json({ error: "not-found" }, { status: 404 });
    }

    return Response.json(
      filterLessonForUser({
        lesson,
        user,
        accessConfig,
        subjectId: activeSubjectId,
      }),
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return accessErrorResponse(err);
  }
}
