import "server-only";
import { asc, eq, and, inArray } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import {
  classes,
  facilities,
  staff,
  testimonials,
  classSyllabusSubjects,
  classFeeItems,
} from "@/db/schema";

export const getVisibleFacilities = cache(async () => {
  try {
    return await getDb()
      .select()
      .from(facilities)
      .where(eq(facilities.isVisible, true))
      .orderBy(asc(facilities.position));
  } catch (error) {
    console.error("Failed to load facilities", error);
    return [];
  }
});

export const getVisibleClasses = cache(async () => {
  try {
    return await getDb()
      .select()
      .from(classes)
      .where(eq(classes.isVisible, true))
      .orderBy(asc(classes.position));
  } catch (error) {
    console.error("Failed to load classes", error);
    return [];
  }
});

export const getVisibleTestimonials = cache(async () => {
  try {
    return await getDb()
      .select()
      .from(testimonials)
      .where(eq(testimonials.isVisible, true))
      .orderBy(asc(testimonials.position));
  } catch (error) {
    console.error("Failed to load testimonials", error);
    return [];
  }
});

export const getLeadershipStaff = cache(async () => {
  try {
    return await getDb()
      .select()
      .from(staff)
      .where(and(eq(staff.isVisible, true), eq(staff.group, "leadership")))
      .orderBy(asc(staff.position));
  } catch (error) {
    console.error("Failed to load staff", error);
    return [];
  }
});

export const getClassesWithFees = cache(async () => {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(classes)
      .where(eq(classes.isVisible, true))
      .orderBy(asc(classes.position));
    if (rows.length === 0) return [];

    const items = await db
      .select()
      .from(classFeeItems)
      .where(
        inArray(
          classFeeItems.classId,
          rows.map((row) => row.id),
        ),
      )
      .orderBy(asc(classFeeItems.position));
    return rows.map((row) => ({ ...row, fees: items.filter((item) => item.classId === row.id) }));
  } catch (error) {
    console.error("Failed to load fees", error);
    return [];
  }
});

export const getClassesWithSyllabus = cache(async () => {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(classes)
      .where(eq(classes.isVisible, true))
      .orderBy(asc(classes.position));
    if (rows.length === 0) return [];

    const subjects = await db
      .select()
      .from(classSyllabusSubjects)
      .where(
        inArray(
          classSyllabusSubjects.classId,
          rows.map((row) => row.id),
        ),
      )
      .orderBy(asc(classSyllabusSubjects.position));
    return rows.map((row) => ({
      ...row,
      subjects: subjects.filter((subject) => subject.classId === row.id),
    }));
  } catch (error) {
    console.error("Failed to load syllabus", error);
    return [];
  }
});
