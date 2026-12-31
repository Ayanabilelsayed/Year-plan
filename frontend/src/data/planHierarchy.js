export const QUARTERS = [
  {
    id: "q1",
    title: "Quarter 1 (3 Months)",
    range: "Jan - Mar",
    months: [
      { id: "m1", label: "1. January" },
      { id: "m2", label: "2. February" },
      { id: "m3", label: "3. March" },
    ],
  },
  {
    id: "q2",
    title: "Quarter 2 (3 Months)",
    range: "Apr - Jun",
    months: [
      { id: "m4", label: "4. April" },
      { id: "m5", label: "5. May" },
      { id: "m6", label: "6. June" },
    ],
  },
  {
    id: "q3",
    title: "Quarter 3 (3 Months)",
    range: "Jul - Sep",
    months: [
      { id: "m7", label: "7. July" },
      { id: "m8", label: "8. August" },
      { id: "m9", label: "9. September" },
    ],
  },
  {
    id: "q4",
    title: "Quarter 4 (3 Months)",
    range: "Oct - Dec",
    months: [
      { id: "m10", label: "10. October" },
      { id: "m11", label: "11. November" },
      { id: "m12", label: "12. December" },
    ],
  },
];

export const ALL_MONTHS = QUARTERS.flatMap((q) => q.months);

export const getMonthNumber = (monthIdOrNum) => {
  const match = /^m?(\d{1,2})$/i.exec(String(monthIdOrNum || "").trim());
  const num = match ? Number(match[1]) : NaN;
  return num >= 1 && num <= 12 ? num : null;
};

export const getDaysInMonth = (year, monthIdOrNum) => {
  const monthNum = getMonthNumber(monthIdOrNum) || 1;
  return new Date(year, monthNum, 0).getDate(); // 28 / 29 / 30 / 31
};

export const getWeekNumberFromDay = (day) =>
  Math.min(4, Math.ceil(day / 7)); // 1-7 => 1, 8-14 => 2, 15-21 => 3, 22-end => 4

export const getMonthWeeks = (year, monthIdOrNum) => {
  const daysInMonth = getDaysInMonth(year, monthIdOrNum);
  const ranges = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, daysInMonth],
  ];

  return ranges.map(([startDay, endDay], index) => {
    const number = index + 1;
    return {
      id: `w${number}`,
      number,
      label: `Week ${number}`,
      startDay,
      endDay,
      days: endDay - startDay + 1,
      rangeLabel: `${startDay}–${endDay}`,
    };
  });
};

export const getCurrentPeriod = (date = new Date()) => {
  const year = date.getFullYear();
  const monthNumber = date.getMonth() + 1;
  const day = date.getDate();
  const weekNumber = getWeekNumberFromDay(day);
  const monthId = `m${monthNumber}`;
  const weekId = `w${weekNumber}`;
  const weekRange = getMonthWeeks(year, monthNumber)[weekNumber - 1];

  return {
    year,
    monthNumber,
    monthId,
    day,
    weekNumber,
    weekId,
    weekRange,
  };
};

export const parseYearParam = (value, fallback) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 2000 && num <= 2100 ? num : fallback;
};

export const normalizeMonthId = (value, fallback) => {
  const num = getMonthNumber(value);
  return num ? `m${num}` : fallback;
};

export const normalizeWeekId = (value, fallback) => {
  const match = /^w?(\d)$/i.exec(String(value || "").trim());
  const num = match ? Number(match[1]) : NaN;
  return num >= 1 && num <= 4 ? `w${num}` : fallback;
};

export const createInitialGoals = () => {
  const initial = { main: [], h1: [], h2: [], q1: [], q2: [], q3: [], q4: [] };
  for (let m = 1; m <= 12; m++) {
    initial[`m${m}`] = [];
    for (let w = 1; w <= 4; w++) {
      initial[`m${m}_w${w}`] = [];
    }
  }
  return initial;
};