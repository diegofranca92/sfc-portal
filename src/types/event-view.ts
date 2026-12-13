
import type {
  AuditFields,
  MediaAsset,
} from "./content";

import type {
  PortalEvent,
} from "./event";

export type EventMediaSource = Omit<
  MediaAsset,
  "fileId"
> & {
  fileId?: string;
};

export type PortalEventSource = Omit<
  PortalEvent,
  keyof AuditFields | "coverImage" | "gallery"
> &
  Partial<AuditFields> & {
    coverImage: EventMediaSource;
    gallery: EventMediaSource[];
  };
