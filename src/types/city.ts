export interface CityRecord {
  geoname_id: number;
  name: string;
  country_code: string;
  population: number;
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number | null;
  feature_code: string;
}
