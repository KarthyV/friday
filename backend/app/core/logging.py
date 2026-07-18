"""Structured logging setup for Friday.

Configures structlog so every log line can be traced back to the
conversation/user/request it belongs to. Call `configure_logging()` once at
app startup, then use `get_logger(__name__)` anywhere and
`bind_request_context(...)` at the start of a request to attach ids that
will automatically appear on every subsequent log line in that context.
"""

import logging
import sys

import structlog


def configure_logging(level: int = logging.INFO) -> None:
    logging.basicConfig(format="%(message)s", stream=sys.stdout, level=level)

    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.stdlib.add_log_level,
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.processors.JSONRenderer(),
        ],
        wrapper_class=structlog.make_filtering_bound_logger(level),
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )


def get_logger(name: str | None = None):
    return structlog.get_logger(name)


def bind_request_context(**kwargs) -> None:
    """Bind ids (conversation_id, user_id, ...) to every log line for the current async context."""
    structlog.contextvars.bind_contextvars(**kwargs)


def clear_request_context() -> None:
    structlog.contextvars.clear_contextvars()
