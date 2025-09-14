import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  EthiopianDate, 
  ETHIOPIAN_MONTHS, 
  formatEthiopianDate,
  getCurrentEthiopianDate
} from '../../lib/ethiopian-calendar';

interface EthiopianDatePickerProps {
  value?: EthiopianDate;
  onChange: (date: EthiopianDate) => void;
  sundays?: boolean;
  className?: string;
}

export function EthiopianDatePicker({ 
  value, 
  onChange, 
  sundays = false, 
  className 
}: EthiopianDatePickerProps) {
  const [viewDate, setViewDate] = useState(value || getCurrentEthiopianDate());
  const [showPicker, setShowPicker] = useState(false);

  const currentMonth = ETHIOPIAN_MONTHS[viewDate.month - 1];

  const navigateMonth = (direction: 'prev' | 'next') => {
    setViewDate(prev => {
      let newMonth = prev.month + (direction === 'next' ? 1 : -1);
      let newYear = prev.year;

      if (newMonth > 13) {
        newMonth = 1;
        newYear++;
      } else if (newMonth < 1) {
        newMonth = 13;
        newYear--;
      }

      return { ...prev, month: newMonth, year: newYear };
    });
  };

  const selectDate = (day: number) => {
    const newDate = { ...viewDate, day };
    onChange(newDate);
    setShowPicker(false);
  };

  const renderCalendarDays = () => {
    const days = [];
    const daysInMonth = currentMonth?.days || 30;

    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = value?.day === day && value?.month === viewDate.month;
      const isSunday = sundays && day % 7 === 1; // Simplified Sunday calculation
      const isClickable = !sundays || isSunday;

      days.push(
        <button
          key={day}
          onClick={() => isClickable && selectDate(day)}
          disabled={!isClickable}
          className={`
            w-8 h-8 text-sm rounded-md transition-colors
            ${isSelected 
              ? 'bg-blue-600 text-white' 
              : isClickable 
                ? 'hover:bg-blue-50 text-gray-700' 
                : 'text-gray-300 cursor-not-allowed'
            }
            ${isSunday && sundays ? 'ring-2 ring-blue-300' : ''}
          `}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  return (
    <div className={className}>
      <Button
        variant="outline"
        onClick={() => setShowPicker(!showPicker)}
        className="w-full justify-start"
      >
        <Calendar className="w-4 h-4 mr-2" />
        {value ? formatEthiopianDate(value) : 'Select Ethiopian Date'}
      </Button>

      {showPicker && (
        <Card className="absolute z-50 mt-2 shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateMonth('prev')}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <CardTitle className="text-sm">
                {currentMonth?.name} {viewDate.year} E.C.
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateMonth('next')}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1">
              {renderCalendarDays()}
            </div>
            {sundays && (
              <p className="text-xs text-blue-600 mt-2">
                * Only Sundays are selectable
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}