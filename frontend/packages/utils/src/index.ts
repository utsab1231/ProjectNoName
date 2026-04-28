export const noop = () => {};

export const isServer = typeof window === "undefined";

export const cls = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

export const ui = {
  colors: {
    primary: "#6B46C1",
    accent: "#F6AD55",
    background: "#F7FAFC",
    card: "#FFFFFF",
    text: "#1A202C",
  },
  spacing: {
    sm: 8,
    md: 16,
    lg: 24,
  },
};

export default ui;

// Shared utils
export const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US').format(date);
};
