import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WeatherService } from './weather.service';

// Standalone endpoint so the frontend can preview weather while the user is
// still typing a location into the task form (before the task is saved).
@Controller('weather')
@UseGuards(JwtAuthGuard)
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  @Get()
  getWeather(@Query('location') location: string) {
    return this.weatherService.getCurrentWeather(location || '');
  }
}
