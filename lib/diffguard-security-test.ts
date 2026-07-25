type QueryClient = {
  query: (statement: string) => unknown;
};

/**
 * Feature 15 verification helper. It remains intentionally unsafe, must never
 * be imported by application code, and exists only to trigger DiffGuard's review.
 * This comment-only update verifies the deployed worker path.
 */
export function findWeatherByCity(client: QueryClient, city: string) {
  return client.query(`SELECT * FROM weather WHERE city = '${city}'`);
}
