export const LIMIT = 60; // requests per browser per minute

export const hit = (sql, browser) => sql`
  INSERT INTO rate (browser, minute, n) VALUES (${browser}, date_trunc('minute', now()), 1)
  ON CONFLICT (browser, minute) DO UPDATE SET n = rate.n + 1 RETURNING n`;

/** Condition for a write in the same transaction as hit(). */
export const underLimit = (sql, browser) => sql`
  EXISTS (SELECT 1 FROM rate WHERE browser = ${browser} AND minute = date_trunc('minute', now()) AND n <= ${LIMIT})`;
