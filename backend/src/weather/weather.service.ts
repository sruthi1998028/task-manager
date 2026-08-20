import { Injectable, Logger } from '@nestjs/common';

export interface WeatherSnapshot {
  location: string;
  temperature: number | null;
  feelsLike: number | null;
  description: string | null;
  icon: string | null;
  humidity: number | null;
  windSpeed: number | null;
  fetchedAt: string;
  available: boolean;
}

/**
 * Fetches current weather for a free-text location string (city/place name)
 * from OpenWeatherMap. Results are cached in-memory for a few minutes per
 * location so repeatedly viewing the same task/dashboard doesn't burn the
 * free API quota.
 */
@Injectable()
export class WeatherService {
  private readonly logger = new Logger('WeatherService');
  private cache = new Map<string, { data: WeatherSnapshot; expiresAt: number }>();
  private readonly TTL_MS = 10 * 60 * 1000; // 10 minutes

  async getCurrentWeather(location: string): Promise<WeatherSnapshot> {
    const key = location.trim().toLowerCase();
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const fallback: WeatherSnapshot = {
      location,
      temperature: null,
      feelsLike: null,
      description: null,
      icon: null,
      humidity: null,
      windSpeed: null,
      fetchedAt: new Date().toISOString(),
      available: false,
    };

    if (!apiKey || !location) {
      return fallback;
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        location,
      )}&units=metric&appid=${apiKey}`;
      const res = await fetch(url);
      if (!res.ok) {
        this.logger.warn(`Weather lookup failed for "${location}": ${res.status}`);
        return fallback;
      }
      const data: any = await res.json();
      const snapshot: WeatherSnapshot = {
        location,
        temperature: data.main?.temp ?? null,
        feelsLike: data.main?.feels_like ?? null,
        description: data.weather?.[0]?.description ?? null,
        icon: data.weather?.[0]?.icon ?? null,
        humidity: data.main?.humidity ?? null,
        windSpeed: data.wind?.speed ?? null,
        fetchedAt: new Date().toISOString(),
        available: true,
      };
      this.cache.set(key, { data: snapshot, expiresAt: Date.now() + this.TTL_MS });
      return snapshot;
    } catch (err: any) {
      this.logger.warn(`Weather lookup error for "${location}": ${err.message}`);
      return fallback;
    }
  }
}
