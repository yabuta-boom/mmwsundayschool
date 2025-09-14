// Ethiopian Calendar Utility Functions

export interface EthiopianDate {
  year: number;
  month: number;
  day: number;
}

export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

// Ethiopian month names
export const ETHIOPIAN_MONTHS = [
  { name: 'Meskerem', nameAmharic: 'መስከረም', days: 30 },
  { name: 'Tikimt', nameAmharic: 'ጥቅምት', days: 30 },
  { name: 'Hidar', nameAmharic: 'ህዳር', days: 30 },
  { name: 'Tahsas', nameAmharic: 'ታህሳስ', days: 30 },
  { name: 'Tir', nameAmharic: 'ጥር', days: 30 },
  { name: 'Yekatit', nameAmharic: 'የካቲት', days: 30 },
  { name: 'Megabit', nameAmharic: 'መጋቢት', days: 30 },
  { name: 'Miazia', nameAmharic: 'ሚያዝያ', days: 30 },
  { name: 'Ginbot', nameAmharic: 'ግንቦት', days: 30 },
  { name: 'Sene', nameAmharic: 'ሰኔ', days: 30 },
  { name: 'Hamle', nameAmharic: 'ሐምሌ', days: 30 },
  { name: 'Nehase', nameAmharic: 'ነሐሴ', days: 30 },
  { name: 'Pagume', nameAmharic: 'ጳጉሜን', days: 5 }
];

// Convert Ethiopian date to Gregorian date
export function ethiopianToGregorian(ethDate: EthiopianDate): GregorianDate {
  const { year, month, day } = ethDate;
  
  // Ethiopian calendar starts on September 11 (or 12 in leap years)
  const ethEpoch = new Date(year + 7, 8, 11); // September 11
  
  // Calculate total days from Ethiopian epoch
  let totalDays = 0;
  
  // Add days for complete years
  for (let y = 1; y < year; y++) {
    totalDays += isEthiopianLeapYear(y) ? 366 : 365;
  }
  
  // Add days for complete months in current year
  for (let m = 1; m < month; m++) {
    if (m <= 12) {
      totalDays += 30; // First 12 months have 30 days
    } else {
      totalDays += isEthiopianLeapYear(year) ? 6 : 5; // 13th month
    }
  }
  
  // Add remaining days
  totalDays += day - 1;
  
  // Convert to Gregorian
  const gregorianDate = new Date(ethEpoch.getTime() + totalDays * 24 * 60 * 60 * 1000);
  
  return {
    year: gregorianDate.getFullYear(),
    month: gregorianDate.getMonth() + 1,
    day: gregorianDate.getDate()
  };
}

// Convert Gregorian date to Ethiopian date
export function gregorianToEthiopian(gregDate: GregorianDate): EthiopianDate {
  const { year, month, day } = gregDate;
  
  // Ethiopian New Year starts on September 11 (or 12 in leap years)
  const newYearStart = new Date(year, 8, 11); // September 11
  const inputDate = new Date(year, month - 1, day);
  
  let ethYear = year - 7;
  
  // If date is before Ethiopian New Year, it belongs to previous Ethiopian year
  if (inputDate < newYearStart) {
    ethYear = year - 8;
  }
  
  // Calculate Ethiopian New Year for the determined Ethiopian year
  const ethNewYear = new Date(ethYear + 7, 8, 11);
  
  // Calculate days since Ethiopian New Year
  const daysDiff = Math.floor((inputDate.getTime() - ethNewYear.getTime()) / (24 * 60 * 60 * 1000));
  
  // Calculate Ethiopian month and day
  let ethMonth = Math.floor(daysDiff / 30) + 1;
  let ethDay = (daysDiff % 30) + 1;
  
  // Handle 13th month (Pagume)
  if (ethMonth > 12) {
    ethMonth = 13;
    ethDay = daysDiff - 360 + 1;
  }
  
  return {
    year: ethYear,
    month: ethMonth,
    day: ethDay
  };
}

// Check if Ethiopian year is leap year
export function isEthiopianLeapYear(year: number): boolean {
  return (year % 4) === 3;
}

// Get current Ethiopian date
export function getCurrentEthiopianDate(): EthiopianDate {
  const today = new Date();
  return gregorianToEthiopian({
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate()
  });
}

// Format Ethiopian date as string
export function formatEthiopianDate(date: EthiopianDate): string {
  const monthName = ETHIOPIAN_MONTHS[date.month - 1]?.name || 'Unknown';
  return `${date.day} ${monthName} ${date.year}`;
}

// Get days in Ethiopian month
export function getDaysInEthiopianMonth(year: number, month: number): number {
  if (month <= 12) {
    return 30;
  } else {
    return isEthiopianLeapYear(year) ? 6 : 5;
  }
}

// Generate Ethiopian years for dropdown
export function getAvailableEthiopianYears(): number[] {
  const years: number[] = [];
  // Start from 2018 E.C. and go up to 2025 E.C.
  for (let year = 2018; year <= 2025; year++) {
    years.push(year);
  }
  return years;
}

// Get all Sundays in a given Ethiopian month
export function getEthiopianSundaysInMonth(year: number, month: number): EthiopianDate[] {
  const sundays: EthiopianDate[] = [];
  const daysInMonth = getDaysInEthiopianMonth(year, month);
  
  for (let day = 1; day <= daysInMonth; day++) {
    const ethDate: EthiopianDate = { year, month, day };
    const gregDate = ethiopianToGregorian(ethDate);
    
    // Create JavaScript Date object to check day of week
    const jsDate = new Date(gregDate.year, gregDate.month - 1, gregDate.day);
    
    // Check if it's Sunday (0 = Sunday in JavaScript)
    if (jsDate.getDay() === 0) {
      sundays.push(ethDate);
    }
  }
  
  return sundays;
}