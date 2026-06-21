import { getDeviceId } from "./deviceId";
import type {
  ActivityLog,
  ActivityLogCreate,
  UserProfile,
  CarbonInput,
  FootprintResult,
  InsightsResponse,
} from "./types";

interface ApiError extends Error {
  status: number;
}

function isApiError(err: unknown): err is ApiError {
  return err instanceof Error && typeof (err as ApiError).status === "number";
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    const err: ApiError = Object.assign(new Error(`Request to ${path} failed (${res.status})`), {
      status: res.status,
    });
    throw err;
  }
  return (await res.json()) as T;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err: ApiError = Object.assign(new Error(`Request to ${path} failed (${res.status})`), {
      status: res.status,
    });
    throw err;
  }
  return (await res.json()) as T;
}

function shouldThrow(err: unknown): boolean {
  if (isApiError(err)) {
    if (err.status === 404 || err.status === 405) {
      return false;
    }
    return true;
  }
  return false;
}

export async function fetchProfile(deviceId: string = getDeviceId()): Promise<UserProfile> {
  try {
    return await fetchJson<UserProfile>(`/api/dashboard/profile/${deviceId}`);
  } catch (err: unknown) {
    if (shouldThrow(err)) throw err;
    // Fallback if backend is unavailable
    return {
      device_id: deviceId,
      total_emissions: 8500,
      xp: 0,
      level: 1,
      streak: 1,
      challenges: {},
    };
  }
}

export async function fetchActivities(deviceId: string = getDeviceId()): Promise<ActivityLog[]> {
  try {
    return await fetchJson<ActivityLog[]>(`/api/dashboard/activities/${deviceId}`);
  } catch (err: unknown) {
    if (shouldThrow(err)) throw err;
    return [];
  }
}

export async function logActivity(
  activity: ActivityLogCreate,
  deviceId: string = getDeviceId(),
): Promise<ActivityLog> {
  try {
    return await postJson<ActivityLog>(`/api/dashboard/activities/${deviceId}`, activity);
  } catch (err: unknown) {
    if (shouldThrow(err)) throw err;
    // Fallback if backend is unavailable
    return {
      ...activity,
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString(),
      device_id: deviceId,
    };
  }
}

export async function calculateFootprint(input: CarbonInput): Promise<FootprintResult> {
  try {
    return await postJson<FootprintResult>("/api/calculate", input);
  } catch (err: unknown) {
    // Fallback logic locally if backend calculator is offline
    const transport =
      input.transport.car_km_per_week * 52 * (input.transport.car_fuel === "electric" ? 0.05 : 0.18) +
      input.transport.public_transit_km_per_week * 52 * 0.06 +
      input.transport.short_haul_flights_per_year * 1100 * 0.158 +
      input.transport.long_haul_flights_per_year * 6500 * 0.15;
    const home =
      (input.home.electricity_kwh_per_month * 12 * 0.45 +
        input.home.natural_gas_kwh_per_month * 12 * 0.18) /
      input.home.household_size;
    let diet = 2500;
    if (input.diet === "heavy_meat") diet = 3300;
    else if (input.diet === "low_meat") diet = 1900;
    else if (input.diet === "vegetarian") diet = 1500;
    else if (input.diet === "vegan") diet = 1050;
    const consumption =
      input.consumption.goods_spend_usd_per_month * 12 * 0.4 +
      input.consumption.waste_kg_per_week * 52 * 0.58;

    const total = Math.round((transport + home + diet + consumption) * 100) / 100;
    return {
      breakdown_kg: {
        transport: Math.round(transport * 100) / 100,
        home: Math.round(home * 100) / 100,
        diet: Math.round(diet * 100) / 100,
        consumption: Math.round(consumption * 100) / 100,
      },
      total_annual_kg: total,
      total_annual_tonnes: Math.round((total / 1000) * 1000) / 1000,
      comparison: {
        global_average_annual_kg: 4800,
        sustainable_target_annual_kg: 2000,
        ratio_to_global_average: Math.round((total / 4800) * 1000) / 1000,
        ratio_to_sustainable_target: Math.round((total / 2000) * 1000) / 1000,
      },
    };
  }
}

export async function fetchInsights(input: CarbonInput): Promise<InsightsResponse> {
  try {
    return await postJson<InsightsResponse>("/api/insights", input);
  } catch (err: unknown) {
    // Fallback if backend / Gemini offline
    return {
      summary: "Make minor lifestyle updates to lower your carbon emissions.",
      recommendations: [
        {
          category: "transport",
          action: "Increase public transit usage or carpool whenever possible.",
          estimated_annual_savings_kg: 250,
        },
        {
          category: "diet",
          action: "Incorporate more plant-based meals into your weekly schedule.",
          estimated_annual_savings_kg: 180,
        },
      ],
      source: "rule-based-fallback",
    };
  }
}

