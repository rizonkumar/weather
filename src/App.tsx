import { BrowserRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Layout from "@/components/layout";
import { ThemeProvider } from "@/context/theme-provider";
import { UnitsProvider } from "@/context/units-provider";
import WeatherDashboard from "@/pages/weather-dashboard";
import { CityPage } from "@/pages/city-page";
import { NotFound } from "@/pages/not-found";
import { Toaster } from "@/components/ui/sonner";
import { WeatherApiError } from "@/api/weather";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      // Retry network blips once, but never auth/not-found errors.
      retry: (count, error) =>
        count < 1 &&
        !(error instanceof WeatherApiError && [401, 404].includes(error.status)),
      refetchOnWindowFocus: true,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <UnitsProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<WeatherDashboard />} />
                <Route path="/city/:cityName" element={<CityPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
            <Toaster />
          </UnitsProvider>
        </ThemeProvider>
      </BrowserRouter>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
