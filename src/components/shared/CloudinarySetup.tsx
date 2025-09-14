import React from 'react';
import { AlertTriangle, ExternalLink, Settings, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

export function CloudinarySetupInstructions() {
  return (
    <Card className="border-green-200 bg-green-50 mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <CheckCircle className="w-5 h-5" />
          Cloudinary Configuration Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-green-800">
              <p className="font-medium mb-2">✅ Cloudinary is configured and ready!</p>
              <div className="space-y-1">
                <p>• Cloud Name: <code className="bg-green-100 px-1 rounded">MESHUALEKIAmuluwengel</code></p>
                <p>• Upload Preset: <code className="bg-green-100 px-1 rounded">sunday-school-uploads</code></p>
                <p>• Supported formats: Images (JPG, PNG, GIF) and Videos (MP4, MOV, AVI)</p>
                <p>• Maximum file size: 50MB</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-sm text-blue-800">
            <p className="font-medium">💡 Tips for best results:</p>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>Use descriptive titles and tags for easy searching</li>
              <li>Compress large files before uploading for faster uploads</li>
              <li>Videos will automatically generate thumbnails</li>
            </ul>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.open('https://console.cloudinary.com', '_blank')}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Open Cloudinary Console
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.open('https://cloudinary.com/documentation', '_blank')}
          >
            View Documentation
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}