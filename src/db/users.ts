import { db } from './index.ts';
import { users, teacherData } from './schema.ts';
import { eq } from 'drizzle-orm';

export interface EbdDatabase {
  students: any[];
  classes: any[];
  attendance: any[];
  lessonPlans?: any[];
  didacticSequences?: any[];
  grades?: any[];
  projects?: any[];
  criteriaLabels?: any;
  importantDates?: any[];
  weeklyPlannings?: any[];
  individualReports?: any[];
  evaluationPlans?: any[];
  ideasInspirations?: any;
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database upsert user failed:", error);
    throw new Error("Failed to register or sync user profile.", { cause: error });
  }
}

export async function getTeacherData(uid: string): Promise<any | null> {
  try {
    const result = await db.select()
      .from(teacherData)
      .where(eq(teacherData.userUid, uid));

    if (result.length > 0) {
      return result[0].data;
    }
    return null;
  } catch (error) {
    console.error("Database read teacher data failed:", error);
    throw new Error("Failed to load school journal from database.", { cause: error });
  }
}

export async function saveTeacherData(uid: string, data: any) {
  try {
    const result = await db.insert(teacherData)
      .values({
        userUid: uid,
        data: data,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: teacherData.userUid,
        set: {
          data: data,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database save teacher data failed:", error);
    throw new Error("Failed to save class journal changes to database.", { cause: error });
  }
}
