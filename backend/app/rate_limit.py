"""Counts requests so one visitor cannot overload the API or guess passwords."""

import logging
from time import monotonic

from redis.asyncio import Redis

logger = logging.getLogger("omiyo.request")

# Old counts are cleared once this many are held, so memory cannot keep growing.
MAX_LOCAL_COUNTS = 10_000


class RateLimiter:
    """Counts in Redis so every API process shares them, or in memory without it."""

    def __init__(self, redis_url: str | None) -> None:
        self.redis = Redis.from_url(redis_url, decode_responses=True) if redis_url else None
        self.local: dict[str, tuple[int, float]] = {}

    async def allows(self, key: str, limit: int, window_seconds: int) -> bool:
        """Count one request and return whether it is still within the limit."""

        if self.redis is not None:
            try:
                return await self._count_in_redis(key, window_seconds) <= limit
            except Exception:
                # Redis failure must not take the API offline; local limiting takes over.
                logger.warning("shared_rate_limiter_unavailable", exc_info=True)
        return self._count_locally(key, window_seconds) <= limit

    async def _count_in_redis(self, key: str, window_seconds: int) -> int:
        redis_key = f"omiyo:ratelimit:{key}"
        count = await self.redis.incr(redis_key)
        if count == 1:
            await self.redis.expire(redis_key, window_seconds)
        return count

    def _count_locally(self, key: str, window_seconds: int) -> int:
        now = monotonic()
        if len(self.local) >= MAX_LOCAL_COUNTS:
            self.local = {name: value for name, value in self.local.items() if value[1] > now}
        count, ends_at = self.local.get(key, (0, 0.0))
        if ends_at <= now:
            count, ends_at = 0, now + window_seconds
        self.local[key] = (count + 1, ends_at)
        return count + 1
