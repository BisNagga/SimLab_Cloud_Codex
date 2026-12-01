import type { SimlabDatabase } from "./database";
import {
  exerciseResponses,
  exercises,
  lessonRevisions,
  lessons,
  roleAssignments,
  userProfiles,
} from "./schema";

export const fixtureIds = {
  learner: "22340000-0000-4000-8000-000000000001",
  editor: "22340000-0000-4000-8000-000000000002",
  lesson: "22340000-0000-4000-8000-000000000003",
  revision: "22340000-0000-4000-8000-000000000004",
  exercise: "22340000-0000-4000-8000-000000000005",
  response: "22340000-0000-4000-8000-000000000006",
} as const;

export const fixtureSubjects = {
  learner: "sintetico-aprendiz-01",
  editor: "sintetico-editor-01",
} as const;

const fixtureTime = new Date("2026-01-01T12:00:00.000Z");

export async function seedDatabase(db: SimlabDatabase): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(userProfiles)
      .values([
        {
          id: fixtureIds.learner,
          subjectOidc: fixtureSubjects.learner,
          displayName: "Participante sintético",
          createdAt: fixtureTime,
        },
        {
          id: fixtureIds.editor,
          subjectOidc: fixtureSubjects.editor,
          displayName: "Editor sintético",
          createdAt: fixtureTime,
        },
      ])
      .onConflictDoNothing({ target: userProfiles.id });

    await tx
      .insert(roleAssignments)
      .values([
        { userId: fixtureIds.learner, role: "viewer", assignedAt: fixtureTime },
        {
          userId: fixtureIds.editor,
          role: "content_editor",
          assignedAt: fixtureTime,
        },
      ])
      .onConflictDoNothing({
        target: [roleAssignments.userId, roleAssignments.role],
      });

    await tx
      .insert(lessons)
      .values({
        id: fixtureIds.lesson,
        slug: "resultados-equiprovaveis",
        title: "Resultados equiprováveis",
        status: "published",
        createdAt: fixtureTime,
      })
      .onConflictDoNothing({ target: lessons.id });

    await tx
      .insert(lessonRevisions)
      .values({
        id: fixtureIds.revision,
        lessonId: fixtureIds.lesson,
        version: 1,
        content:
          "Se os resultados são equiprováveis, a probabilidade de um evento é a fração de resultados que pertencem a ele.",
        publishedAt: fixtureTime,
      })
      .onConflictDoNothing({ target: lessonRevisions.id });

    await tx
      .insert(exercises)
      .values({
        id: fixtureIds.exercise,
        lessonRevisionId: fixtureIds.revision,
        prompt:
          "Qual é a probabilidade de obter um número par ao lançar um dado justo de seis faces?",
        options: ["1/6", "1/2", "2/3"],
        correctOption: 1,
      })
      .onConflictDoNothing({ target: exercises.id });

    await tx
      .insert(exerciseResponses)
      .values({
        id: fixtureIds.response,
        userId: fixtureIds.learner,
        exerciseId: fixtureIds.exercise,
        selectedOption: 1,
        isCorrect: true,
        createdAt: fixtureTime,
      })
      .onConflictDoNothing({ target: exerciseResponses.id });
  });
}
