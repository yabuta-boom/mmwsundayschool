import React from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { getAvailableEthiopianYears, ETHIOPIAN_MONTHS } from '../../lib/ethiopian-calendar';

interface FilterCardProps {
  selectedYear: number;
  selectedMonth?: number;
  selectedGrade: number;
  searchQuery: string;
  onYearChange: (year: number) => void;
  onMonthChange?: (month: number) => void;
  onGradeChange: (grade: number) => void;
  onSearchChange: (query: string) => void;
  showMonthNavigation?: boolean;
  onNavigateMonth?: (direction: 'prev' | 'next') => void;
  isTransitioning?: boolean;
  additionalFilters?: React.ReactNode;
}

export function FilterCard({
  selectedYear,
  selectedMonth,
  selectedGrade,
  searchQuery,
  onYearChange,
  onMonthChange,
  onGradeChange,
  onSearchChange,
  showMonthNavigation = false,
  onNavigateMonth,
  isTransitioning = false,
  additionalFilters
}: FilterCardProps) {
  const availableYears = getAvailableEthiopianYears();
  const currentMonthName = selectedMonth ? ETHIOPIAN_MONTHS[selectedMonth - 1]?.name : '';

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Academic Year (Ethiopian Calendar)
            </label>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year} E.C.</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grade
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map(grade => (
                <button
                  key={grade}
                  onClick={() => onGradeChange(grade)}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    selectedGrade === grade
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Grade {grade}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Students
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {additionalFilters && (
          <div className="mb-6">
            {additionalFilters}
          </div>
        )}

        {showMonthNavigation && selectedMonth && onNavigateMonth && (
          <div className={`flex items-center justify-between transition-opacity duration-300 ${
            isTransitioning ? 'opacity-50' : 'opacity-100'
          }`}>
            <Button
              variant="outline"
              onClick={() => onNavigateMonth('prev')}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Month
            </Button>
            
            <h2 className="text-xl font-semibold text-blue-900">
              {currentMonthName} {selectedYear} E.C.
            </h2>
            
            <Button
              variant="outline"
              onClick={() => onNavigateMonth('next')}
              className="flex items-center gap-2"
            >
              Next Month
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}