import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { GraphicPreview } from './GraphicPreview';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Slider } from './ui/slider';
import Cropper from 'react-easy-crop';
import html2canvas from 'html2canvas';
import { Download, Upload, Image as ImageIcon } from 'lucide-react';
import type { Area } from 'react-easy-crop';

export function GraphicGenerator() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [customText, setCustomText] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.src = url;
    });
  };

  const getCroppedImg = async (imageSrc: string, pixelCrop: Area): Promise<string> => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No 2d context');
    }

    // Set canvas size to match the crop area
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Draw the cropped portion of the image
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        const url = URL.createObjectURL(blob);
        resolve(url);
      }, 'image/jpeg', 0.95);
    });
  };

  const onCropComplete = async () => {
    if (!originalImageUrl || !croppedAreaPixels) return;

    try {
      const croppedImageUrl = await getCroppedImg(originalImageUrl, croppedAreaPixels);
      // Clean up previous cropped image if it exists
      if (photoUrl && photoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(photoUrl);
      }
      setPhotoUrl(croppedImageUrl);
      setCropDialogOpen(false);
      // Keep originalImageUrl so user can re-crop
    } catch (error) {
      console.error('Error cropping image:', error);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setOriginalImageUrl(imageUrl);
        setCropDialogOpen(true);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleExport = async () => {
    const canvas = document.getElementById('graphic-canvas');
    if (!canvas) return;

    setIsExporting(true);
    try {
      // Create a temporary container with no styles
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'fixed';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      document.body.appendChild(tempContainer);
      
      // Clone the canvas element
      const clonedCanvas = canvas.cloneNode(true) as HTMLElement;
      tempContainer.appendChild(clonedCanvas);

      const exportCanvas = await html2canvas(clonedCanvas, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: true,
      });

      // Clean up
      document.body.removeChild(tempContainer);

      const link = document.createElement('a');
      link.download = `uxcamp-calgary-${Date.now()}.jpg`;
      link.href = exportCanvas.toDataURL('image/jpeg', 0.95);
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 text-center" style={{ backgroundColor: '#ffffff' }}>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#111827' }}>
              UX Camp Calgary
            </h1>
            <p className="mt-1" style={{ color: '#4b5563' }}>
              "I'm Going" Graphic Generator
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 justify-items-center">
          {/* Controls Panel */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Upload Photo</h2>
              
              <div className="space-y-4">
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    variant="outline"
                    className={`w-full gap-2 ${isDragging ? 'bg-accent border-primary' : ''}`}
                  >
                    <Upload className="w-5 h-5" />
                    {photoUrl ? 'Change Photo' : 'Drag or Upload Photo'}
                  </Button>
                </div>

                {photoUrl && (
                  <div className="space-y-2">
                    <div className="relative aspect-square rounded-lg overflow-hidden border-2" style={{ borderColor: '#e5e7eb' }}>
                      <img
                        src={photoUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        if (originalImageUrl) {
                          setCropDialogOpen(true);
                        } else {
                          // If we don't have the original, we need to re-upload
                          fileInputRef.current?.click();
                        }
                      }}
                    >
                      Adjust Crop
                    </Button>
                  </div>
                )}

                <div className="rounded-lg p-4" style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <div className="flex gap-2">
                    <ImageIcon className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#2563eb' }} />
                    <div className="text-sm" style={{ color: '#1e3a8a' }}>
                      <p className="font-semibold">Photo Tips:</p>
                      <ul className="mt-1 space-y-1 list-disc list-inside">
                        <li>Use square or portrait photos</li>
                        <li>Face should be clearly visible</li>
                        <li>High resolution for best quality</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Customize</h2>
              
              <div className="space-y-6">
                <div>
                  <Label htmlFor="custom-text" className="mb-2 block">
                    Custom Text (Optional)
                  </Label>
                  <Textarea
                    id="custom-text"
                    placeholder="e.g., Early Bird Attendee, Speaker, Sponsor"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    rows={3}
                    maxLength={50}
                  />
                  <p className="text-xs mt-1" style={{ color: '#6b7280' }}>
                    {customText.length}/50 characters
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-2 w-fit">
            <Card className="p-6 w-fit gap-3 justify-start items-start">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Preview</h2>
                <span className="text-sm px-3 py-1 rounded-full" style={{ color: '#6b7280', backgroundColor: '#f3f4f6' }}>
                  1080 × 1080 px
                </span>
              </div>

              <div className="w-[480px] h-[480px] overflow-hidden">
                <div style={{ transform: 'scale(0.6)', transformOrigin: 'top left', width: '800px', height: '800px' }}>
                  <GraphicPreview
                    photoUrl={photoUrl}
                    showDate={true}
                    customText={customText}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <Button
                  onClick={handleExport}
                  disabled={!photoUrl || isExporting}
                  size="lg"
                  className="gap-2"
                >
                  <Download className="w-5 h-5" />
                  {isExporting ? 'Exporting...' : 'Download Graphic'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Crop Dialog */}
      <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent className="max-w-4xl w-full">
          <DialogHeader>
            <DialogTitle>Crop Your Photo</DialogTitle>
          </DialogHeader>
          <div className="relative w-full" style={{ height: '500px' }}>
            {originalImageUrl && (
              <Cropper
                image={originalImageUrl}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(croppedArea, croppedAreaPixels) => {
                  setCroppedAreaPixels(croppedAreaPixels);
                }}
                style={{
                  containerStyle: {
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                  },
                }}
              />
            )}
          </div>
          <div className="space-y-2 px-1">
            <Label className="text-sm">Zoom</Label>
            <Slider
              value={[zoom]}
              min={1}
              max={3}
              step={0.1}
              onValueChange={(values) => setZoom(values[0])}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCropDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button onClick={onCropComplete}>
              Apply Crop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}