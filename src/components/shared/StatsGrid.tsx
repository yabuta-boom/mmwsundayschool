import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../ui/card';

interface StatItem {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  change?: string;
}

interface StatsGridProps {
  stats: StatItem[];
  isTransitioning?: boolean;
}

export function StatsGrid({ stats, isTransitioning = false }: StatsGridProps) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-4 gap-6 transition-opacity duration-300 ${
      isTransitioning ? 'opacity-50' : 'opacity-100'
    }`}>
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="flex items-center">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                {stat.change && (
                  <p className="text-xs text-green-600">{stat.change}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}