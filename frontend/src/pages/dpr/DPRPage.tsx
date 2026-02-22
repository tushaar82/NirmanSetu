import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { dprApi } from '@/api/dpr.api';
import { projectsApi } from '@/api/projects.api';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';
import type { DPR, DPRCreateInput, WeatherCondition, DPRPhoto } from '@/types';

// DPR Status Badge
const DPRStatusBadge: React.FC<{ status: DPR['status'] }> = ({ status }) => {
  const variants = {
    draft: { class: 'bg-gray-100 text-gray-800', label: 'Draft' },
    submitted: { class: 'bg-blue-100 text-blue-800', label: 'Submitted' },
    approved: { class: 'bg-green-100 text-green-800', label: 'Approved' },
    rejected: { class: 'bg-red-100 text-red-800', label: 'Rejected' },
  };
  
  const variant = variants[status];
  return <Badge className={variant.class}>{variant.label}</Badge>;
};

// Weather Icon Component
const WeatherIcon: React.FC<{ condition: WeatherCondition }> = ({ condition }) => {
  const icons: Record<WeatherCondition, string> = {
    'sunny': '☀️',
    'cloudy': '☁️',
    'rainy': '🌧️',
    'stormy': '⛈️',
    'foggy': '🌫️',
    'hot': '🌡️',
    'cold': '❄️',
  };
  
  return <span className="text-2xl" title={condition}>{icons[condition]}</span>;
};

// Photo Gallery Component
const PhotoGallery: React.FC<{ photos: DPRPhoto[] }> = ({ photos }) => {
  const [selectedPhoto, setSelectedPhoto] = useState<DPRPhoto | null>(null);
  
  if (photos.length === 0) {
    return <p className="text-sm text-muted-foreground">No photos uploaded</p>;
  }
  
  return (
    <>
      <div className="grid grid-cols-4 gap-2">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="relative aspect-square rounded-lg overflow-hidden cursor-pointer border hover:shadow-md transition-shadow"
            onClick={() => setSelectedPhoto(photo)}
          >
            <img
              src={photo.url}
              alt={photo.caption || 'DPR Photo'}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate">
              {photo.caption}
            </div>
          </div>
        ))}
      </div>
      
      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="max-w-3xl">
          {selectedPhoto && (
            <>
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.caption || 'DPR Photo'}
                className="w-full rounded-lg"
              />
              <p className="text-sm text-muted-foreground mt-2">
                {selectedPhoto.caption}
                {selectedPhoto.location && ` • Location: ${selectedPhoto.location}`}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

// DPR Create/Edit Modal
interface DPRFormProps {
  open: boolean;
  onClose: () => void;
  date?: Date;
  projectId: string;
}

const DPRForm: React.FC<DPRFormProps> = ({ open, onClose, date = new Date(), projectId }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const createMutation = useMutation({
    mutationFn: dprApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dpr'] });
      toast({
        title: 'Success',
        description: 'Daily Progress Report created successfully',
      });
      onClose();
      setStep(1);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create DPR',
        variant: 'destructive',
      });
      setIsSubmitting(false);
    },
  });
  
  const [formData, setFormData] = useState<DPRCreateInput>({
    projectId,
    reportDate: format(date, 'yyyy-MM-dd'),
    weatherCondition: 'sunny',
    weatherRemarks: '',
    contractorManpower: [],
    workItems: [],
    materialReceipts: [],
    equipmentUsage: [],
    photos: [],
    delays: [],
    notes: '',
    submittedBy: '',
  });
  
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newPhoto: DPRPhoto = {
          id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          url: reader.result as string,
          caption: file.name,
          uploadedAt: new Date().toISOString(),
        };
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, newPhoto],
        }));
      };
      reader.readAsDataURL(file);
    });
  };
  
  const handleSubmit = () => {
    setIsSubmitting(true);
    createMutation.mutate(formData);
  };
  
  const addContractorManpower = () => {
    setFormData(prev => ({
      ...prev,
      contractorManpower: [
        ...prev.contractorManpower,
        { contractorId: '', skilled: 0, unskilled: 0, supervisor: 0 },
      ],
    }));
  };
  
  const addWorkItem = () => {
    setFormData(prev => ({
      ...prev,
      workItems: [
        ...prev.workItems,
        { description: '', quantity: 0, unit: '', progress: 0, location: '' },
      ],
    }));
  };
  
  const addDelay = () => {
    setFormData(prev => ({
      ...prev,
      delays: [
        ...prev.delays,
        { type: 'weather', description: '', impact: 'minor' },
      ],
    }));
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Daily Progress Report</DialogTitle>
          <DialogDescription>
            Report for {format(date, 'dd MMM yyyy')} • Step {step} of 4
          </DialogDescription>
        </DialogHeader>
        
        <Progress value={step * 25} className="mb-4" />
        
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-semibold">1. Weather & General Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Weather Condition</Label>
                <Select
                  value={formData.weatherCondition}
                  onValueChange={(v) => setFormData(prev => ({ 
                    ...prev, 
                    weatherCondition: v as WeatherCondition 
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunny">☀️ Sunny</SelectItem>
                    <SelectItem value="cloudy">☁️ Cloudy</SelectItem>
                    <SelectItem value="rainy">🌧️ Rainy</SelectItem>
                    <SelectItem value="stormy">⛈️ Stormy</SelectItem>
                    <SelectItem value="foggy">🌫️ Foggy</SelectItem>
                    <SelectItem value="hot">🌡️ Hot</SelectItem>
                    <SelectItem value="cold">❄️ Cold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Report Date</Label>
                <Input type="date" value={formData.reportDate} disabled />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Weather Remarks</Label>
              <textarea
                className="w-full p-2 border rounded-md"
                rows={3}
                placeholder="Any specific weather conditions affecting work..."
                value={formData.weatherRemarks}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  weatherRemarks: e.target.value 
                }))}
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Contractor Manpower</Label>
                <Button type="button" variant="outline" size="sm" onClick={addContractorManpower}>
                  + Add Contractor
                </Button>
              </div>
              
              {formData.contractorManpower.map((manpower, idx) => (
                <Card key={idx}>
                  <CardContent className="p-4 space-y-3">
                    <Select
                      value={manpower.contractorId}
                      onValueChange={(v) => {
                        const updated = [...formData.contractorManpower];
                        updated[idx].contractorId = v;
                        setFormData(prev => ({ ...prev, contractorManpower: updated }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Contractor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="cont_001" value="cont_001">ABC Construction Ltd</SelectItem>
                        <SelectItem key="cont_002" value="cont_002">XYZ Builders</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Skilled</Label>
                        <Input
                          type="number"
                          min={0}
                          value={manpower.skilled}
                          onChange={(e) => {
                            const updated = [...formData.contractorManpower];
                            updated[idx].skilled = parseInt(e.target.value) || 0;
                            setFormData(prev => ({ ...prev, contractorManpower: updated }));
                          }}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Unskilled</Label>
                        <Input
                          type="number"
                          min={0}
                          value={manpower.unskilled}
                          onChange={(e) => {
                            const updated = [...formData.contractorManpower];
                            updated[idx].unskilled = parseInt(e.target.value) || 0;
                            setFormData(prev => ({ ...prev, contractorManpower: updated }));
                          }}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Supervisor</Label>
                        <Input
                          type="number"
                          min={0}
                          value={manpower.supervisor}
                          onChange={(e) => {
                            const updated = [...formData.contractorManpower];
                            updated[idx].supervisor = parseInt(e.target.value) || 0;
                            setFormData(prev => ({ ...prev, contractorManpower: updated }));
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-semibold">2. Work Progress</h3>
            
            <Button type="button" variant="outline" onClick={addWorkItem} className="w-full">
              + Add Work Item
            </Button>
            
            {formData.workItems.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="p-4 space-y-3">
                  <Input
                    placeholder="Work description (e.g., PCC for Column C1-C5)"
                    value={item.description}
                    onChange={(e) => {
                      const updated = [...formData.workItems];
                      updated[idx].description = e.target.value;
                      setFormData(prev => ({ ...prev, workItems: updated }));
                    }}
                  />
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label className="text-xs">Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const updated = [...formData.workItems];
                          updated[idx].quantity = parseFloat(e.target.value) || 0;
                          setFormData(prev => ({ ...prev, workItems: updated }));
                        }}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Unit</Label>
                      <Select
                        value={item.unit}
                        onValueChange={(v) => {
                          const updated = [...formData.workItems];
                          updated[idx].unit = v;
                          setFormData(prev => ({ ...prev, workItems: updated }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Unit" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cum">Cum</SelectItem>
                          <SelectItem value="sqm">Sqm</SelectItem>
                          <SelectItem value="m">Meters</SelectItem>
                          <SelectItem value="nos">Nos</SelectItem>
                          <SelectItem value="kg">Kg</SelectItem>
                          <SelectItem value="ton">Ton</SelectItem>
                          <SelectItem value="hr">Hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Progress %</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={item.progress}
                        onChange={(e) => {
                          const updated = [...formData.workItems];
                          updated[idx].progress = parseInt(e.target.value) || 0;
                          setFormData(prev => ({ ...prev, workItems: updated }));
                        }}
                      />
                    </div>
                  </div>
                  
                  <Input
                    placeholder="Location/Grid reference"
                    value={item.location}
                    onChange={(e) => {
                      const updated = [...formData.workItems];
                      updated[idx].location = e.target.value;
                      setFormData(prev => ({ ...prev, workItems: updated }));
                    }}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-semibold">3. Photo Documentation</h3>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
                id="photo-upload"
              />
              <Label htmlFor="photo-upload" className="cursor-pointer">
                <div className="text-4xl mb-2">📷</div>
                <p className="text-sm text-muted-foreground">
                  Click to upload photos or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supports: JPG, PNG • Max 10MB each
                </p>
              </Label>
            </div>
            
            {formData.photos.length > 0 && (
              <div className="space-y-2">
                <Label>Uploaded Photos ({formData.photos.length})</Label>
                <div className="grid grid-cols-3 gap-2">
                  {formData.photos.map((photo, idx) => (
                    <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden border">
                      <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover" />
                      <button
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                        onClick={() => {
                          const updated = formData.photos.filter((_, i) => i !== idx);
                          setFormData(prev => ({ ...prev, photos: updated }));
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="space-y-4 pt-4">
              <div className="flex justify-between items-center">
                <Label>Delays/Issues</Label>
                <Button type="button" variant="outline" size="sm" onClick={addDelay}>
                  + Add Delay
                </Button>
              </div>
              
              {formData.delays.map((delay, idx) => (
                <Card key={idx}>
                  <CardContent className="p-4 space-y-2">
                    <Select
                      value={delay.type}
                      onValueChange={(v) => {
                        const updated = [...formData.delays];
                        updated[idx].type = v as any;
                        setFormData(prev => ({ ...prev, delays: updated }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Delay Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weather">Weather</SelectItem>
                        <SelectItem value="material">Material Shortage</SelectItem>
                        <SelectItem value="labour">Labour Issues</SelectItem>
                        <SelectItem value="equipment">Equipment Breakdown</SelectItem>
                        <SelectItem value="design">Design Change</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Input
                      placeholder="Description of delay/issue"
                      value={delay.description}
                      onChange={(e) => {
                        const updated = [...formData.delays];
                        updated[idx].description = e.target.value;
                        setFormData(prev => ({ ...prev, delays: updated }));
                      }}
                    />
                    
                    <Select
                      value={delay.impact}
                      onValueChange={(v) => {
                        const updated = [...formData.delays];
                        updated[idx].impact = v as any;
                        setFormData(prev => ({ ...prev, delays: updated }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Impact Level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minor">Minor</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="major">Major</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="font-semibold">4. Review & Submit</h3>
            
            <div className="space-y-2">
              <Label>General Notes</Label>
              <textarea
                className="w-full p-2 border rounded-md"
                rows={4}
                placeholder="Any additional observations, safety incidents, or important notes..."
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Weather:</span>
                  <span className="capitalize">{formData.weatherCondition}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contractors:</span>
                  <span>{formData.contractorManpower.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Work Items:</span>
                  <span>{formData.workItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Photos:</span>
                  <span>{formData.photos.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Manpower:</span>
                  <span>
                    {formData.contractorManpower.reduce((sum, m) => 
                      sum + m.skilled + m.unskilled + m.supervisor, 0
                    )} workers
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            disabled={isSubmitting}
          >
            {step > 1 ? 'Previous' : 'Cancel'}
          </Button>
          
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)}>
              Next
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting || formData.workItems.length === 0}
            >
              {isSubmitting ? 'Submitting...' : 'Submit DPR'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// DPR Detail View
const DPRDetail: React.FC<{ dpr: DPR; onClose: () => void }> = ({ dpr, onClose }) => {
  const totalWorkers = dpr.contractorManpower.reduce(
    (sum, m) => sum + m.skilled + m.unskilled + m.supervisor, 
    0
  );
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle>Daily Progress Report</DialogTitle>
              <DialogDescription>
                {format(new Date(dpr.reportDate), 'EEEE, dd MMM yyyy')}
              </DialogDescription>
            </div>
            <DPRStatusBadge status={dpr.status} />
          </div>
        </DialogHeader>
        
        <div className="grid grid-cols-4 gap-4 mb-4">
          <Card>
            <CardContent className="p-4 text-center">
              <WeatherIcon condition={dpr.weatherCondition} />
              <p className="text-xs text-muted-foreground mt-1 capitalize">
                {dpr.weatherCondition}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{totalWorkers}</div>
              <p className="text-xs text-muted-foreground">Total Workers</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{dpr.workItems.length}</div>
              <p className="text-xs text-muted-foreground">Work Items</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{dpr.photos.length}</div>
              <p className="text-xs text-muted-foreground">Photos</p>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="work">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="work">Work Progress</TabsTrigger>
            <TabsTrigger value="manpower">Manpower</TabsTrigger>
            <TabsTrigger value="photos">Photos</TabsTrigger>
            <TabsTrigger value="notes">Notes & Delays</TabsTrigger>
          </TabsList>
          
          <TabsContent value="work" className="space-y-4">
            {dpr.workItems.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{item.description}</p>
                      <p className="text-sm text-muted-foreground">{item.location}</p>
                    </div>
                    <Badge variant="outline">
                      {item.quantity} {item.unit}
                    </Badge>
                  </div>
                  <Progress value={item.progress} className="mt-2" />
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.progress}% Complete
                  </p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          
          <TabsContent value="manpower" className="space-y-4">
            {dpr.contractorManpower.map((manpower) => (
              <Card key={manpower.contractorId}>
                <CardContent className="p-4">
                  <p className="font-medium mb-2">{manpower.contractorName}</p>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {manpower.skilled}
                      </div>
                      <div className="text-muted-foreground">Skilled</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">
                        {manpower.unskilled}
                      </div>
                      <div className="text-muted-foreground">Unskilled</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">
                        {manpower.supervisor}
                      </div>
                      <div className="text-muted-foreground">Supervisor</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          
          <TabsContent value="photos">
            <PhotoGallery photos={dpr.photos} />
          </TabsContent>
          
          <TabsContent value="notes" className="space-y-4">
            {dpr.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">General Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{dpr.notes}</p>
                </CardContent>
              </Card>
            )}
            
            {dpr.weatherRemarks && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Weather Remarks</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{dpr.weatherRemarks}</p>
                </CardContent>
              </Card>
            )}
            
            {dpr.delays.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Delays & Issues</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {dpr.delays.map((delay, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-muted rounded">
                      <div>
                        <p className="font-medium text-sm">{delay.description}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {delay.type}
                        </p>
                      </div>
                      <Badge 
                        variant={delay.impact === 'critical' ? 'destructive' : 'outline'}
                      >
                        {delay.impact}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

// Main DPR Page
const DPRPage: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [selectedDPR, setSelectedDPR] = useState<DPR | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const { data: projectsResponse } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects(),
  });
  const projects = projectsResponse?.data?.data || [];
  
  const { data: dprs, isLoading } = useQuery({
    queryKey: ['dpr', selectedProject, selectedMonth],
    queryFn: () => dprApi.getByProjectAndMonth(
      selectedProject, 
      format(selectedMonth, 'yyyy-MM')
    ),
    enabled: !!selectedProject,
  });
  
  // Generate calendar days
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const hasDPRForDate = (date: Date) => {
    return dprs?.some((d: DPR) => isSameDay(new Date(d.reportDate), date));
  };
  
  const getDPRForDate = (date: Date) => {
    return dprs?.find((d: DPR) => isSameDay(new Date(d.reportDate), date));
  };
  
  const handleDateClick = (date: Date) => {
    const existingDPR = getDPRForDate(date);
    if (existingDPR) {
      setSelectedDPR(existingDPR);
    } else {
      setSelectedDate(date);
      setIsCreateOpen(true);
    }
  };
  
  // Calculate statistics
  const totalReports = dprs?.length || 0;
  const approvedReports = dprs?.filter((d: DPR) => d.status === 'approved').length || 0;
  const pendingReports = dprs?.filter((d: DPR) => d.status === 'submitted').length || 0;
  const totalPhotos = dprs?.reduce((sum: number, d: DPR) => sum + d.photos.length, 0) || 0;
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Daily Progress Reports</h1>
          <p className="text-muted-foreground">
            Track daily construction progress with photo evidence
          </p>
        </div>
      </div>
      
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Select Project</Label>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects?.map((project: any) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Month</Label>
              <Input
                type="month"
                value={format(selectedMonth, 'yyyy-MM')}
                onChange={(e) => setSelectedMonth(new Date(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {selectedProject && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-bold">{totalReports}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600">{approvedReports}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingReports}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Total Photos</p>
                <p className="text-2xl font-bold text-blue-600">{totalPhotos}</p>
              </CardContent>
            </Card>
          </div>
          
          {/* Calendar View */}
          <Card>
            <CardHeader>
              <CardTitle>
                {format(selectedMonth, 'MMMM yyyy')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((date, idx) => {
                  const hasDPR = hasDPRForDate(date);
                  const dpr = getDPRForDate(date);
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => handleDateClick(date)}
                      className={cn(
                        'aspect-square rounded-lg border p-2 text-left transition-all hover:shadow-md',
                        hasDPR 
                          ? 'bg-green-50 border-green-200 hover:bg-green-100' 
                          : 'bg-white hover:bg-gray-50',
                        isSameDay(date, new Date()) && 'ring-2 ring-primary'
                      )}
                    >
                      <div className="flex justify-between items-start">
                        <span className={cn(
                          'text-sm font-medium',
                          hasDPR ? 'text-green-700' : 'text-gray-700'
                        )}>
                          {format(date, 'd')}
                        </span>
                        {hasDPR && (
                          <div className="flex gap-0.5">
                            <div className="w-2 h-2 rounded-full bg-green-500" />
                          </div>
                        )}
                      </div>
                      
                      {dpr && (
                        <div className="mt-1">
                          <p className="text-xs text-muted-foreground">
                            {dpr.workItems.length} items
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {dpr.photos.length} photos
                          </p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          
          {/* Recent Reports List */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dprs?.slice(0, 5).map((dpr: DPR) => (
                  <div
                    key={dpr.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted cursor-pointer transition-colors"
                    onClick={() => setSelectedDPR(dpr)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center w-12">
                        <div className="text-lg font-bold">
                          {format(new Date(dpr.reportDate), 'dd')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(dpr.reportDate), 'MMM')}
                        </div>
                      </div>
                      <div>
                        <p className="font-medium">
                          {dpr.workItems.length} Work Items
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {dpr.contractorManpower.reduce((s: number, m: any) =>
                            s + m.skilled + m.unskilled + m.supervisor, 0
                          )} workers • {dpr.photos.length} photos
                        </p>
                      </div>
                    </div>
                    <DPRStatusBadge status={dpr.status} />
                  </div>
                ))}
                
                {(!dprs || dprs.length === 0) && !isLoading && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No reports found for this month</p>
                    <p className="text-sm">Click on a date in the calendar to create a DPR</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
      
      {!selectedProject && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-semibold mb-2">Select a Project</h3>
            <p className="text-muted-foreground">
              Choose a project above to view and manage Daily Progress Reports
            </p>
          </CardContent>
        </Card>
      )}
      
      {/* Create DPR Modal */}
      {isCreateOpen && selectedDate && (
        <DPRForm
          open={isCreateOpen}
          onClose={() => {
            setIsCreateOpen(false);
            setSelectedDate(null);
          }}
          date={selectedDate}
          projectId={selectedProject}
        />
      )}
      
      {/* View DPR Modal */}
      {selectedDPR && (
        <DPRDetail
          dpr={selectedDPR}
          onClose={() => setSelectedDPR(null)}
        />
      )}
    </div>
  );
};

export default DPRPage;
