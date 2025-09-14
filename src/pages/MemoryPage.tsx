import React, { useState } from 'react';
import { Plus, Search, Download, Upload, Trash2, Eye, Calendar, Users, Image, Video, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { getAvailableEthiopianYears, getCurrentEthiopianDate, formatEthiopianDate } from '../lib/ethiopian-calendar';
import { cloudinaryService, UploadProgress } from '../lib/cloudinary';
import { firestoreService } from '../lib/firestore';
import { CloudinarySetupInstructions } from '../components/shared/CloudinarySetup';
import toast from 'react-hot-toast';

interface MemoryItem {
  id: string;
  title: string;
  description: string;
  type: 'photo' | 'video';
  url: string;
  publicId: string;
  thumbnail?: string;
  year: number;
  grade: string;
  uploadDate: Date;
  tags: string[];
  size: number; // in bytes
}

const mockMemories: MemoryItem[] = [
  {
    id: '1',
    title: 'Christmas Celebration 2017',
    description: 'Students performing Christmas songs and plays',
    type: 'photo',
    url: 'https://images.pexels.com/photos/1303081/pexels-photo-1303081.jpeg',
    publicId: '',
    year: 2017,
    grade: 'All Grades',
    uploadDate: new Date('2024-12-25'),
    tags: ['christmas', 'celebration', 'performance'],
    size: 2048000
  },
  {
    id: '2',
    title: 'Grade 5 Bible Study',
    description: 'Interactive Bible study session with Grade 5 students',
    type: 'photo',
    url: 'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg',
    publicId: '',
    year: 2018,
    grade: 'Grade 5',
    uploadDate: new Date('2024-11-15'),
    tags: ['bible study', 'learning', 'grade 5'],
    size: 1536000
  },
  {
    id: '3',
    title: 'Easter Sunday Service',
    description: 'Special Easter service with all students',
    type: 'video',
    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    publicId: '',
    thumbnail: 'https://images.pexels.com/photos/8613264/pexels-photo-8613264.jpeg',
    year: 2018,
    grade: 'All Grades',
    uploadDate: new Date('2024-04-21'),
    tags: ['easter', 'service', 'celebration'],
    size: 10485760
  },
  {
    id: '4',
    title: 'Grade 3 Art Activity',
    description: 'Students creating biblical scene artwork',
    type: 'photo',
    url: 'https://images.pexels.com/photos/8613087/pexels-photo-8613087.jpeg',
    publicId: '',
    year: 2018,
    grade: 'Grade 3',
    uploadDate: new Date('2024-10-10'),
    tags: ['art', 'creativity', 'grade 3'],
    size: 1843200
  }
];

const grades = ['All Grades', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];

export function MemoryPage() {
  const availableYears = getAvailableEthiopianYears();
  const currentEthYear = getCurrentEthiopianDate().year;
  
  const [selectedYear, setSelectedYear] = useState('All Years');
  const [selectedGrade, setSelectedGrade] = useState('All Grades');
  const [selectedType, setSelectedType] = useState('All Types');
  const [searchQuery, setSearchQuery] = useState('');
  const [memories, setMemories] = useState<MemoryItem[]>(mockMemories);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);

  const filteredMemories = memories.filter(memory => {
    const matchesSearch = memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         memory.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         memory.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesYear = selectedYear === 'All Years' || memory.year.toString() === selectedYear;
    const matchesGrade = selectedGrade === 'All Grades' || memory.grade === selectedGrade;
    const matchesType = selectedType === 'All Types' || memory.type === selectedType;
    return matchesSearch && matchesYear && matchesGrade && matchesType;
  });

  const memoryStats = {
    total: memories.length,
    photos: memories.filter(m => m.type === 'photo').length,
    videos: memories.filter(m => m.type === 'video').length,
    totalSize: memories.reduce((sum, m) => sum + m.size, 0)
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const deleteMemory = (memoryId: string) => {
    if (confirm('Are you sure you want to delete this memory? This action cannot be undone.')) {
      const memory = memories.find(m => m.id === memoryId);
      if (memory) {
        // Delete from Cloudinary and Firestore
        Promise.all([
          cloudinaryService.deleteFile(memory.publicId),
          firestoreService.deleteMemory(memoryId)
        ]).then(() => {
          setMemories(prev => prev.filter(m => m.id !== memoryId));
          toast.success('Memory deleted successfully');
        }).catch(error => {
          console.error('Error deleting memory:', error);
          toast.error('Failed to delete memory');
        });
      }
    }
  };

  const UploadModal = () => {
    const [uploadData, setUploadData] = useState({
      title: '',
      description: '',
      year: currentEthYear,
      grade: 'Grade 1',
      tags: '',
      file: null as File | null
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        // Validate file size (max 50MB)
        if (file.size > 50 * 1024 * 1024) {
          toast.error('File size must be less than 50MB');
          return;
        }
        
        // Validate file type
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
          toast.error('Please select an image or video file');
          return;
        }
        
        setUploadData(prev => ({ ...prev, file }));
        console.log('File details:', {
          name: file.name,
          type: file.type,
          size: file.size
        });
      }
    };

    const handleUpload = async () => {
      if (!uploadData.file || !uploadData.title) {
        toast.error('Please provide a title and select a file');
        return;
      }

      setUploading(true);
      setUploadProgress(null);
      
      try {
        console.log('Starting upload process...');
        console.log('File details:', {
          name: uploadData.file.name,
          type: uploadData.file.type,
          size: uploadData.file.size
        });
        
        // Upload to Cloudinary
        const uploadResult = await cloudinaryService.uploadMemory(
          uploadData.file,
          uploadData.year,
          uploadData.grade,
          (progress) => setUploadProgress(progress)
        );
        
        console.log('Upload result:', uploadResult);
        
        // Create memory data
        const memoryData = {
          title: uploadData.title,
          description: uploadData.description,
          type: (uploadData.file.type.startsWith('video/') ? 'video' : 'photo') as 'photo' | 'video',
          url: uploadResult.url,
          publicId: uploadResult.publicId,
          thumbnail: uploadData.file.type.startsWith('video/') && uploadResult.publicId
            ? cloudinaryService.getVideoThumbnail(uploadResult.publicId)
            : undefined,
          year: uploadData.year,
          grade: uploadData.grade,
          tags: uploadData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          size: uploadData.file.size,
          uploadDate: new Date()
        };
        
        console.log('Memory data to save:', memoryData);
        
        // For demo purposes, just add to local state with a generated ID
        const memoryId = Date.now().toString();
        
        console.log('Memory saved with ID:', memoryId);
        
        // Add to local state
        const newMemory: MemoryItem = {
          id: memoryId,
          ...memoryData
        };

        setMemories(prev => [newMemory, ...prev]);
        setShowUploadModal(false);
        setUploadData({
          title: '',
          description: '',
          year: currentEthYear,
          grade: 'Grade 1',
          tags: '',
          file: null
        });
        
        toast.success('Memory uploaded successfully!');
      } catch (error) {
        console.error('Upload error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Detailed error:', errorMessage);
        toast.error(`Failed to upload memory: ${errorMessage}`);
      } finally {
        setUploading(false);
        setUploadProgress(null);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Upload Memory</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">File</label>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={uploading}
              />
              {uploadData.file && (
                <p className="text-sm text-gray-600 mt-1">
                  {uploadData.file.name} ({formatFileSize(uploadData.file.size)})
                </p>
              )}
              {uploadProgress && (
                <div className="mt-2">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Uploading... {Math.round(uploadProgress.progress)}%
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <Input
                value={uploadData.title}
                onChange={(e) => setUploadData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter memory title..."
                disabled={uploading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={uploadData.description}
                onChange={(e) => setUploadData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Describe this memory..."
                disabled={uploading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year (E.C.)</label>
                <select
                  value={uploadData.year}
                  onChange={(e) => setUploadData(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={uploading}
                >
                  {availableYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
                <select
                  value={uploadData.grade}
                  onChange={(e) => setUploadData(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={uploading}
                >
                  {grades.map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
              <Input
                value={uploadData.tags}
                onChange={(e) => setUploadData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="celebration, christmas, performance..."
                disabled={uploading}
              />
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <Button onClick={handleUpload} className="flex-1" disabled={uploading}>
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
            <Button variant="outline" onClick={() => setShowUploadModal(false)} disabled={uploading}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const MemoryViewModal = ({ memory }: { memory: MemoryItem }) => (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className="max-w-4xl w-full max-h-[90vh] bg-white rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">{memory.title}</h2>
          <Button variant="ghost" onClick={() => setSelectedMemory(null)}>×</Button>
        </div>
        
        <div className="p-6">
          <div className="mb-4">
            {memory.type === 'photo' ? (
              <img
                src={memory.url}
                alt={memory.title}
                className="w-full max-h-96 object-contain rounded-lg"
              />
            ) : (
              <video
                src={memory.url}
                controls
                className="w-full max-h-96 rounded-lg"
                poster={memory.thumbnail}
              />
            )}
          </div>
          
          <div className="space-y-3">
            <p className="text-gray-700">{memory.description}</p>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{memory.year} E.C.</Badge>
              <Badge variant="outline">{memory.grade}</Badge>
              <Badge variant={memory.type === 'photo' ? 'default' : 'secondary'}>
                {memory.type === 'photo' ? 'Photo' : 'Video'}
              </Badge>
            </div>
            
            <div className="flex flex-wrap gap-1">
              {memory.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
            
            <div className="text-sm text-gray-500">
              <p>Uploaded: {memory.uploadDate.toLocaleDateString()}</p>
              <p>Size: {formatFileSize(memory.size)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Cloudinary Setup Instructions */}
      <CloudinarySetupInstructions />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Memory Gallery</h1>
          <p className="text-gray-600">Store and organize photos and videos from Sunday School activities</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
          <Button onClick={() => setShowUploadModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Upload Memory
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Image className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total Memories</p>
                <p className="text-2xl font-bold text-gray-900">{memoryStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Image className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Photos</p>
                <p className="text-2xl font-bold text-gray-900">{memoryStats.photos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Video className="w-8 h-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Videos</p>
                <p className="text-2xl font-bold text-gray-900">{memoryStats.videos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Storage Used</p>
                <p className="text-2xl font-bold text-gray-900">{formatFileSize(memoryStats.totalSize)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All Years">All Years</option>
                {availableYears.map(year => (
                  <option key={year} value={year}>{year} E.C.</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {grades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All Types">All Types</option>
                <option value="photo">Photos</option>
                <option value="video">Videos</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search memories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">View</label>
              <div className="flex gap-1">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="flex-1"
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="flex-1"
                >
                  List
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Memory Gallery */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="w-5 h-5 text-blue-600" />
            Memory Gallery ({filteredMemories.length} items)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMemories.map((memory) => (
                <div key={memory.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video bg-gray-100">
                    {memory.type === 'photo' ? (
                      <img
                        src={memory.url}
                        alt={memory.title}
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => setSelectedMemory(memory)}
                      />
                    ) : (
                      <div
                        className="w-full h-full bg-gray-200 flex items-center justify-center cursor-pointer relative"
                        onClick={() => setSelectedMemory(memory)}
                      >
                        {memory.thumbnail ? (
                          <img
                            src={memory.thumbnail}
                            alt={memory.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Video className="w-12 h-12 text-gray-400" />
                        )}
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                          <div className="w-12 h-12 bg-white bg-opacity-80 rounded-full flex items-center justify-center">
                            <Video className="w-6 h-6 text-gray-700" />
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant={memory.type === 'photo' ? 'default' : 'secondary'}>
                        {memory.type === 'photo' ? 'Photo' : 'Video'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{memory.title}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{memory.description}</p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-xs">{memory.year} E.C.</Badge>
                        <Badge variant="outline" className="text-xs">{memory.grade}</Badge>
                      </div>
                      <span className="text-xs text-gray-500">{formatFileSize(memory.size)}</span>
                    </div>
                    
                    <div className="flex gap-1 mb-3">
                      {memory.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          #{tag}
                        </span>
                      ))}
                      {memory.tags.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{memory.tags.length - 2}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedMemory(memory)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteMemory(memory.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMemories.map((memory) => (
                <div key={memory.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {memory.type === 'photo' ? (
                      <img
                        src={memory.url}
                        alt={memory.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <Video className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{memory.title}</h3>
                    <p className="text-sm text-gray-600 truncate">{memory.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{memory.year} E.C.</Badge>
                      <Badge variant="outline" className="text-xs">{memory.grade}</Badge>
                      <Badge variant={memory.type === 'photo' ? 'default' : 'secondary'} className="text-xs">
                        {memory.type === 'photo' ? 'Photo' : 'Video'}
                      </Badge>
                      <span className="text-xs text-gray-500">{formatFileSize(memory.size)}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedMemory(memory)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteMemory(memory.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {filteredMemories.length === 0 && (
            <div className="text-center py-12">
              <Image className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No memories found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery || selectedYear !== 'All Years' || selectedGrade !== 'All Grades' || selectedType !== 'All Types'
                  ? 'Try adjusting your filters or search terms'
                  : 'Start by uploading your first memory'
                }
              </p>
              <Button onClick={() => setShowUploadModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Upload Memory
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Modal */}
      {showUploadModal && <UploadModal />}

      {/* Memory View Modal */}
      {selectedMemory && <MemoryViewModal memory={selectedMemory} />}
    </div>
  );
}