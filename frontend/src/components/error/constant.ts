import type { ErrorDefinition, ErrorTone } from "./type";

/*
|--------------------------------------------------------------------------
| HTTP status -> friendly error
|--------------------------------------------------------------------------
*/

const ERRORS: Record<number, ErrorDefinition> = {
  400: {
    icon: "warning",
    tone: "warning",
    title: "Invalid request",
    message: "Something about this request wasn't right. Please go back and try again.",
  },
  401: {
    icon: "lock",
    tone: "warning",
    title: "Session expired",
    message: "Your session is no longer valid. Please sign in again to continue.",
  },
  403: {
    icon: "lock",
    tone: "danger",
    title: "Access denied",
    message: "You don't have permission to view this page. Contact your administrator if you think this is a mistake.",
  },
  404: {
    icon: "search",
    tone: "info",
    title: "Page not found",
    message: "We couldn't find what you were looking for. It may have been moved or deleted.",
  },
  408: {
    icon: "clock",
    tone: "warning",
    title: "Request timed out",
    message: "The server took too long to respond. Please try again.",
  },
  409: {
    icon: "warning",
    tone: "warning",
    title: "Conflict",
    message: "This action conflicts with the current state of the data. Refresh and try again.",
  },
  422: {
    icon: "warning",
    tone: "warning",
    title: "Invalid data",
    message: "Some of the information provided could not be processed.",
  },
  429: {
    icon: "clock",
    tone: "warning",
    title: "Too many requests",
    message: "You're doing that a bit too fast. Please wait a moment and try again.",
  },
  500: {
    icon: "error",
    tone: "danger",
    title: "Server error",
    message: "Something went wrong on our side. Please try again in a little while.",
  },
  502: {
    icon: "error",
    tone: "danger",
    title: "Bad gateway",
    message: "We're having trouble reaching the server. Please try again shortly.",
  },
  503: {
    icon: "error",
    tone: "danger",
    title: "Service unavailable",
    message: "The service is temporarily unavailable. Please try again shortly.",
  },
  504: {
    icon: "clock",
    tone: "danger",
    title: "Gateway timeout",
    message: "The server took too long to respond. Please try again.",
  },
};

const CLIENT_ERROR: ErrorDefinition = {
  icon: "warning",
  tone: "warning",
  title: "Request failed",
  message: "We couldn't complete that request. Please try again.",
};

const SERVER_ERROR: ErrorDefinition = {
  icon: "error",
  tone: "danger",
  title: "Server error",
  message: "Something went wrong on our side. Please try again in a little while.",
};

/** No status at all: network down, aborted request, unexpected failure. */
const UNKNOWN_ERROR: ErrorDefinition = {
  icon: "error",
  tone: "danger",
  title: "Something went wrong",
  message: "We couldn't load this page. Check your connection and try again.",
};

const TONE_CLASS: Record<ErrorTone, string> = {
  danger: "bg-danger/10 text-danger",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
};

export { ERRORS, CLIENT_ERROR, SERVER_ERROR, UNKNOWN_ERROR, TONE_CLASS };
