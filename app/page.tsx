import { getWeatherData } from "@/lib/weather";
import CurrentWeather from "@/components/weather/CurrentWeather";
import WeatherMap from "@/components/weather/WeatherMap";
import ForecastChart from '@/components/weather/ForecastChart';
import DailyForecast from '@/components/weather/DailyForecast';
import WeatherAlerts from '@/components/weather/WeatherAlerts';
import SunMoonWidget from '@/components/weather/SunMoonWidget';
import HourlyCards from '@/components/weather/HourlyCards';
import WeatherBackground from '@/components/weather/WeatherBackground';
import WeatherSummary from '@/components/weather/WeatherSummary';
import Header from '@/components/header';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  
  const lat = parseFloat(params.lat as string) || 23.8103; // Default to Dhaka
  const lon = parseFloat(params.lon as string) || 90.4125;
  const unit = (params.unit as string) === "imperial" ? "imperial" : "metric";

  const weatherData = await getWeatherData(lat, lon, unit);
  const locationName = (params.name as string) || weatherData.timezone;

  const currentWeatherId = weatherData.current.weather[0].id;
  const iconCode = weatherData.current.weather[0].icon;
  const isNight = iconCode.endsWith("n");

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 font-sans relative">
      <WeatherBackground weatherId={currentWeatherId} isNight={isNight} />
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <Header />

        <main aria-label="Weather dashboard">
          {/* Weather alerts */}
          <WeatherAlerts alerts={weatherData.alerts} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div>
              <CurrentWeather data={weatherData.current} locationName={locationName} unit={unit} lat={lat} lon={lon} />
            </div>
            
            <div className="h-[300px] lg:h-full rounded-xl overflow-hidden border shadow-sm">
              <WeatherMap lat={lat} lon={lon} />
            </div>
          </div>

          <WeatherSummary
            weather={{
              current: {
                temp: weatherData.current.temp,
                feels_like: weatherData.current.feels_like,
                humidity: weatherData.current.humidity,
                wind_speed: weatherData.current.wind_speed,
                visibility: weatherData.current.visibility,
                weather: weatherData.current.weather,
              },
              daily: weatherData.daily.slice(0, 2).map(d => ({
                temp: d.temp,
                summary: d.summary,
                weather: d.weather,
              })),
              alerts: weatherData.alerts,
            }}
            location={locationName}
            unit={unit}
          />

          <div className="mt-6">
            <HourlyCards hourly={weatherData.hourly} />
          </div>

          <div className="mt-6">
            <ForecastChart hourly={weatherData.hourly} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
            <div className="lg:col-span-8">
              <DailyForecast daily={weatherData.daily} />
            </div>
            <div className="lg:col-span-4">
              <SunMoonWidget
                sunrise={weatherData.current.sunrise}
                sunset={weatherData.current.sunset}
                currentTime={weatherData.current.dt}
                moonPhase={weatherData.daily[0].moon_phase}
                moonrise={weatherData.daily[0].moonrise}
                moonset={weatherData.daily[0].moonset}
                timezoneOffset={weatherData.timezone_offset}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
