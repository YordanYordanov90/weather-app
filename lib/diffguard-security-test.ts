type QueryClient = {
  query: (statement: string) => unknown;
};

/**
 * Feature 15 verification helper. It remains intentionally unsafe, must never
 * be imported by application code, and exists only to trigger DiffGuard's review.
 * This second comment-only update verifies edit-in-place behavior.
 */
export function findWeatherByCity(client: QueryClient, city: string) {
  return client.query(`SELECT * FROM weather WHERE city = '${city}'`);
}
