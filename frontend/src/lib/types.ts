export interface ChallengeState {
  id: string;
  status: "active" | "completed";
  progress: number;
}

export interface UserProfile {
  device_id: string;
  total_emissions: number;
  xp: number;
  level: number;
  streak: number;
  challenges: Record<string, ChallengeState>;
}

export interface ActivityLogCreate {
  category: string;
  activity: string;
  impact: number;
}

export interface ActivityLog extends ActivityLogCreate {
  id: string;
  date: string;
  device_id: string;
}

export interface TransportInput {
  car_km_per_week: number;
  car_fuel: "petrol" | "diesel" | "hybrid" | "electric";
  public_transit_km_per_week: number;
  short_haul_flights_per_year: number;
  long_haul_flights_per_year: number;
}

export interface HomeInput {
  electricity_kwh_per_month: number;
  natural_gas_kwh_per_month: number;
  household_size: number;
}

export interface ConsumptionInput {
  goods_spend_usd_per_month: number;
  waste_kg_per_week: number;
}

export interface CarbonInput {
  transport: TransportInput;
  home: HomeInput;
  diet: "heavy_meat" | "medium_meat" | "low_meat" | "pescatarian" | "vegetarian" | "vegan";
  consumption: ConsumptionInput;
}

export interface Comparison {
  global_average_annual_kg: number;
  sustainable_target_annual_kg: number;
  ratio_to_global_average: number;
  ratio_to_sustainable_target: number;
}

export interface FootprintResult {
  breakdown_kg: Record<string, number>;
  total_annual_kg: number;
  total_annual_tonnes: number;
  comparison: Comparison;
}

export interface Recommendation {
  category: string;
  action: string;
  estimated_annual_savings_kg: number;
}

export interface InsightsResponse {
  summary: string;
  recommendations: Recommendation[];
  source: string;
}

