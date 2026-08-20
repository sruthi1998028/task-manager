"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherService = void 0;
const common_1 = require("@nestjs/common");
let WeatherService = class WeatherService {
    constructor() {
        this.logger = new common_1.Logger('WeatherService');
        this.cache = new Map();
        this.TTL_MS = 10 * 60 * 1000;
    }
    async getCurrentWeather(location) {
        const key = location.trim().toLowerCase();
        const cached = this.cache.get(key);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const fallback = {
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
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&units=metric&appid=${apiKey}`;
            const res = await fetch(url);
            if (!res.ok) {
                this.logger.warn(`Weather lookup failed for "${location}": ${res.status}`);
                return fallback;
            }
            const data = await res.json();
            const snapshot = {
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
        }
        catch (err) {
            this.logger.warn(`Weather lookup error for "${location}": ${err.message}`);
            return fallback;
        }
    }
};
exports.WeatherService = WeatherService;
exports.WeatherService = WeatherService = __decorate([
    (0, common_1.Injectable)()
], WeatherService);
