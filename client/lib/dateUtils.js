// Helper function to format a date into a string
export const getDateAsString = (date, isHourFormat) => {
  const options = isHourFormat
    ? {
        hour: "numeric",
        minute: "2-digit",
        hour12: false,
      }
    : {
        weekday: "short",
        day: "numeric",
      };

  return new Date(date).toLocaleString("en-US", options);
};

// Helper function to check if the duration between two dates exceeds 24 hours
export const isMoreThanOneDay = (endDate, startDate) => {
  return new Date(endDate) - new Date(startDate) > 86400000;
};