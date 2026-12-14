import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { classes, facilities, staff, testimonials } from "@/db/schema";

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
