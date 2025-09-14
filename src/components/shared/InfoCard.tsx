import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';

interface InfoCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';
  };
  className?: string;
}

export function InfoCard({ icon: Icon, title, subtitle, badge, className }: InfoCardProps) {
  return (
    <Card className={`bg-blue-50 border-blue-200 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-blue-900">{title}</h3>
              <p className="text-sm text-blue-700">{subtitle}</p>
            </div>
          </div>
          {badge && (
            <Badge variant={badge.variant || 'outline'} className="bg-white">
              {badge.text}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}