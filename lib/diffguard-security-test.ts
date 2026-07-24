type QueryClient = {
  query: (statement: string) => unknown;
};

/**
 * Feature 15 verification helper. It is intentionally unsafe and must never
 * be imported by application code.
 */
export function findWeatherByCity(client: QueryClient, city: string) {
  return client.query(`SELECT * FROM weather WHERE city = '${city}'`);
}
