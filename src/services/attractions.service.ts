import "server-only";

import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import { adminDb } from "@/lib/firebase/firebase-admin";
import type { Attraction } from "@/types/attraction";

export async function getFeaturedAttractions(
  maxResults = 4
): Promise<Attraction[]> {
  const ref = adminDb.collection("attractions");

  const snapshot = await ref
    .where("status", "==", "published")
    .where("featured", "==", true)
    .orderBy("featuredOrder", "asc")
    .limit(maxResults)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Attraction[];
}