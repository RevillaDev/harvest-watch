import { z } from "zod";

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const OPTIONAL_NUMBER = z.number().nullable();

const openMeteoLocationSchema = <Daily extends z.ZodRawShape>(daily: Daily) =>
  z.object({
    latitude: z.number(),
    longitude: z.number(),
    daily: z.object({ time: z.array(ISO_DATE), ...daily }),
  });

export const openMeteoRainfallResponseSchema = z.array(
  openMeteoLocationSchema({ precipitation_sum: z.array(OPTIONAL_NUMBER) }),
);

export const openMeteoTemperatureResponseSchema = z.array(
  openMeteoLocationSchema({
    temperature_2m_max: z.array(OPTIONAL_NUMBER),
    temperature_2m_min: z.array(OPTIONAL_NUMBER),
  }),
);

export const openMeteoForecastResponseSchema = z.array(
  openMeteoLocationSchema({
    precipitation_sum: z.array(OPTIONAL_NUMBER),
    precipitation_probability_max: z.array(OPTIONAL_NUMBER),
    temperature_2m_max: z.array(OPTIONAL_NUMBER),
    temperature_2m_min: z.array(OPTIONAL_NUMBER),
  }),
);
