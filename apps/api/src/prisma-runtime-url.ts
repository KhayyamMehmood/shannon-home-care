/** The running Nest API uses the transaction pooler configured in DATABASE_URL. */
export function prismaRuntimeUrl(): string {
  const rawUrl = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!rawUrl) {
    throw new Error('Set DATABASE_URL or DIRECT_URL for the PostgreSQL connection.');
  }

  const url = new URL(rawUrl);
  // Prisma 6 defaults the client pool to CPU-count * 2 + 1 and only waits
  // five seconds to establish a connection. Keep a modest per-process pool
  // for Supavisor, tolerate brief connection stalls, and queue briefly when
  // the five concurrent dashboard reads arrive together.
  if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '5');
  if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '30');
  if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20');

  return url.toString();
}
