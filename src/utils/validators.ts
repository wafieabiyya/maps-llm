import { z } from "zod";

export const searchSchema = z.object({
  prompt: z.string().min(3),
  lat: z.number().optional(),
  lng: z.number().optional(),
  radius: z.number().int().min(500).max(50000).optional(),
  openNow: z.boolean().optional(),
});

export type SearchInput = z.infer<typeof searchSchema>;

export const directionsSchema = z.object({
  origin: z.union([
    z.object({ lat: z.number(), lng: z.number() }),
    z.object({ placeId: z.string().min(1) }),
  ]),
  destination: z.union([
    z.object({ lat: z.number(), lng: z.number() }),
    z.object({ placeId: z.string().min(1) }),
  ]),
  mode: z
    .enum(["driving", "walking", "bicycling", "transit"])
    .default("driving"),
});
export type DirectionsInput = z.infer<typeof directionsSchema>;
