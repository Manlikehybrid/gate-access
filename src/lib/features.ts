export type FeatureFlags = {
  servicesHub: boolean;
  amenities: boolean;
  maintenance: boolean;
  deliveries: boolean;
  announcements: boolean;
  parking: boolean;
  stays: boolean;
  luxuryHub: boolean;
  concierge: boolean;
};

export function getFeatures(): FeatureFlags {
  const env = (k: string, defaultValue: boolean) => {
    const v = process.env[k];
    if (v === "true") return true;
    if (v === "false") return false;
    return defaultValue;
  };
  return {
    servicesHub: env("NEXT_PUBLIC_FEATURE_SERVICES", true),
    amenities: env("NEXT_PUBLIC_FEATURE_AMENITIES", true),
    maintenance: env("NEXT_PUBLIC_FEATURE_MAINTENANCE", true),
    deliveries: env("NEXT_PUBLIC_FEATURE_DELIVERIES", true),
    announcements: env("NEXT_PUBLIC_FEATURE_ANNOUNCEMENTS", true),
    parking: env("NEXT_PUBLIC_FEATURE_PARKING", true),
    stays: env("NEXT_PUBLIC_FEATURE_STAYS", true),
    luxuryHub: env("NEXT_PUBLIC_FEATURE_LUXURY", true),
    concierge: env("NEXT_PUBLIC_FEATURE_CONCIERGE", true),
  };
}

