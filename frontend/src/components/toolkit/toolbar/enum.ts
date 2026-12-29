enum FilterType {
  SELECT = "select",
  DATE = "date",
  DURATION = "duration",
  RANGE = "range",
  TIME = "time",
}

enum TimeFilter {
  TODAY = "today",
  YESTERDAY = "yesterday",
  THIS_WEEK = "thisWeek",
  THIS_MONTH = "thisMonth",
  SIX_MONTHS = "sixMonths",
  THIS_YEAR = "thisYear",
  CUSTOM = "custom",
}

export { FilterType, TimeFilter };
