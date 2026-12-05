
import type { BaseContent, MediaAsset } from "./content";

export type EventOccurrenceStatus =
  | "scheduled"
  | "cancelled"
  | "postponed";

export interface EventOccurrence {
  id: string;

  startsAt: string;
  endsAt?: string;

  location: string;
  address?: string;

  latitude?: number;
  longitude?: number;

  status: EventOccurrenceStatus;
  notes?: string;
}

export interface PortalEvent extends BaseContent {
  category: string;

  coverImage: MediaAsset;
  gallery: MediaAsset[];

  organizer?: string;
  organizationContact?: string;

  occurrences: EventOccurrence[];

  registrationUrl?: string;
  ticketInformation?: string;
  accessibilityInformation?: string;
}
