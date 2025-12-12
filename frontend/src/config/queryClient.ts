import { QueryClient } from "@tanstack/react-query";

export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Stale time: how long data is considered fresh
        staleTime: 60 * 1000, // 1 minute
        // Cache time (gcTime): how long data stays in cache after unmount
        gcTime: 10 * 60 * 1000, // 10 minutes
        // Network mode: determines query behavior based on connection status
        networkMode: "always",
        // Refetch on window focus: automatically refetch when window regains focus
        refetchOnWindowFocus: false,
        // Retry configuration
        retry: (failureCount, error) => {
          // Don't retry on 4xx errors
          const status = (error as any).response?.status;
          if (status >= 400 && status < 500) {
            return false;
          }
          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        // Exponential backoff for retries
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
      mutations: {
        networkMode: "always",
        retry: (failureCount, error) => {
          const status = (error as any).response?.status;
          if (status >= 400 && status < 500) {
            return false;
          }
          return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
    },
  });
};
