export const APP_ROUTE = {
  creatorProfile: (creatorId: string) => `/creators/${encodeURIComponent(creatorId)}`,
} as const;
