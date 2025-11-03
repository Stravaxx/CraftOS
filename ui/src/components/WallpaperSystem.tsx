import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Image, Palette, Settings, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useNotifications } from './NotificationSystem';

interface WallpaperSettings {
  type: 'color' | 'image';
  color?: string;
  gradient?: {
    colors: string[];
    direction: string;
  };
  image?: {
    url: string;
    file?: File;
  };
  blur: number;
  opacity: number;
  effects: {
    enabled: boolean;
    type: 'none' | 'particles' | 'waves' | 'gradient-animation';
    intensity: number;
  };
  animations: {
    enabled: boolean;
    type: 'none' | 'subtle-movement' | 'color-shift' | 'breathing';
    speed: number;
  };
}

interface WallpaperSystemProps {
  settings: WallpaperSettings;
  onSettingsChange: (settings: WallpaperSettings) => void;
  onUpload?: (file: File) => Promise<string>;
  className?: string;
}

const WallpaperSystem: React.FC<WallpaperSystemProps> = ({
  settings,
  onSettingsChange,
  onUpload,
  className = ''
}) => {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showSuccess, showError } = useNotifications();

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showError('Invalid file type', 'Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError('File too large', 'Please select an image smaller than 10MB');
      return;
    }

    setIsUploading(true);
    try {
      let imageUrl: string;
      
      if (onUpload) {
        // Upload to server
        imageUrl = await onUpload(file);
      } else {
        // Create local URL for preview
        imageUrl = URL.createObjectURL(file);
      }

      onSettingsChange({
        ...settings,
        type: 'image',
        image: {
          url: imageUrl,
          file
        }
      });

      showSuccess('Wallpaper uploaded', 'Your custom wallpaper has been set');
    } catch (error) {
      showError('Upload failed', 'Failed to upload wallpaper. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [settings, onSettingsChange, onUpload, showSuccess, showError]);

  const handleColorChange = useCallback((color: string) => {
    onSettingsChange({
      ...settings,
      type: 'color',
      color
    });
  }, [settings, onSettingsChange]);

  const handleGradientChange = useCallback((colors: string[], direction: string) => {
    onSettingsChange({
      ...settings,
      type: 'color',
      gradient: { colors, direction }
    });
  }, [settings, onSettingsChange]);

  const resetToDefault = useCallback(() => {
    onSettingsChange({
      type: 'color',
      color: '#1a1a1a',
      blur: 10,
      opacity: 100,
      effects: {
        enabled: false,
        type: 'none',
        intensity: 50
      },
      animations: {
        enabled: false,
        type: 'none',
        speed: 50
      }
    });
    showSuccess('Settings reset', 'Wallpaper settings have been reset to default');
  }, [onSettingsChange, showSuccess]);

  const previewStyle: React.CSSProperties = {
    backgroundImage: settings.type === 'image' && settings.image?.url 
      ? `url(${settings.image.url})` 
      : settings.gradient 
        ? `linear-gradient(${settings.gradient.direction}, ${settings.gradient.colors.join(', ')})`
        : undefined,
    backgroundColor: settings.type === 'color' && !settings.gradient ? settings.color : undefined,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: `blur(${settings.blur}px)`,
    opacity: settings.opacity / 100,
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Preview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Wallpaper Preview</CardTitle>
              <CardDescription>See how your wallpaper will look</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
            >
              {isPreviewMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {isPreviewMode ? 'Hide Preview' : 'Show Preview'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div 
            className="relative h-32 rounded-lg border overflow-hidden"
            style={previewStyle}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-background/80 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm font-medium">Preview Content</p>
                <p className="text-xs text-muted-foreground">This is how content will appear</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Tabs defaultValue="type" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="type">Type</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="effects">Effects</TabsTrigger>
          <TabsTrigger value="animations">Animations</TabsTrigger>
        </TabsList>

        <TabsContent value="type" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Wallpaper Type</CardTitle>
              <CardDescription>Choose between color or image wallpaper</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant={settings.type === 'color' ? 'default' : 'outline'}
                  onClick={() => onSettingsChange({ ...settings, type: 'color' })}
                  className="h-20 flex-col"
                >
                  <Palette className="h-6 w-6 mb-2" />
                  Color
                </Button>
                <Button
                  variant={settings.type === 'image' ? 'default' : 'outline'}
                  onClick={() => onSettingsChange({ ...settings, type: 'image' })}
                  className="h-20 flex-col"
                >
                  <Image className="h-6 w-6 mb-2" />
                  Image
                </Button>
              </div>

              {settings.type === 'color' && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="color">Solid Color</Label>
                    <div className="flex items-center space-x-2 mt-2">
                      <Input
                        id="color"
                        type="color"
                        value={settings.color || '#1a1a1a'}
                        onChange={(e) => handleColorChange(e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        type="text"
                        value={settings.color || '#1a1a1a'}
                        onChange={(e) => handleColorChange(e.target.value)}
                        placeholder="#1a1a1a"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Gradient (Optional)</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Input
                        type="color"
                        placeholder="Start color"
                        onChange={(e) => handleGradientChange([e.target.value, settings.gradient?.colors[1] || '#ffffff'], settings.gradient?.direction || '45deg')}
                      />
                      <Input
                        type="color"
                        placeholder="End color"
                        onChange={(e) => handleGradientChange([settings.gradient?.colors[0] || '#000000', e.target.value], settings.gradient?.direction || '45deg')}
                      />
                    </div>
                    <Select
                      value={settings.gradient?.direction || '45deg'}
                      onValueChange={(value) => handleGradientChange(settings.gradient?.colors || ['#000000', '#ffffff'], value)}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Gradient direction" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="45deg">Diagonal ↗</SelectItem>
                        <SelectItem value="90deg">Vertical ↑</SelectItem>
                        <SelectItem value="0deg">Horizontal →</SelectItem>
                        <SelectItem value="135deg">Diagonal ↖</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {settings.type === 'image' && (
                <div className="space-y-4">
                  <div>
                    <Label>Upload Image</Label>
                    <div className="mt-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="w-full"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isUploading ? 'Uploading...' : 'Choose Image'}
                      </Button>
                    </div>
                    {settings.image?.url && (
                      <div className="mt-2">
                        <img
                          src={settings.image.url}
                          alt="Wallpaper preview"
                          className="w-full h-20 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appearance Settings</CardTitle>
              <CardDescription>Adjust blur and opacity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Blur: {settings.blur}px</Label>
                <Slider
                  value={[settings.blur]}
                  onValueChange={([value]) => onSettingsChange({ ...settings, blur: value })}
                  max={50}
                  min={0}
                  step={1}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Opacity: {settings.opacity}%</Label>
                <Slider
                  value={[settings.opacity]}
                  onValueChange={([value]) => onSettingsChange({ ...settings, opacity: value })}
                  max={100}
                  min={10}
                  step={5}
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="effects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Visual Effects</CardTitle>
              <CardDescription>Add visual effects to your wallpaper</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="effects-enabled">Enable Effects</Label>
                <Switch
                  id="effects-enabled"
                  checked={settings.effects.enabled}
                  onCheckedChange={(enabled) => 
                    onSettingsChange({
                      ...settings,
                      effects: { ...settings.effects, enabled }
                    })
                  }
                />
              </div>

              {settings.effects.enabled && (
                <>
                  <div>
                    <Label>Effect Type</Label>
                    <Select
                      value={settings.effects.type}
                      onValueChange={(type: any) =>
                        onSettingsChange({
                          ...settings,
                          effects: { ...settings.effects, type }
                        })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="particles">Particles</SelectItem>
                        <SelectItem value="waves">Waves</SelectItem>
                        <SelectItem value="gradient-animation">Gradient Animation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Intensity: {settings.effects.intensity}%</Label>
                    <Slider
                      value={[settings.effects.intensity]}
                      onValueChange={([intensity]) =>
                        onSettingsChange({
                          ...settings,
                          effects: { ...settings.effects, intensity }
                        })
                      }
                      max={100}
                      min={0}
                      step={10}
                      className="mt-2"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="animations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Animations</CardTitle>
              <CardDescription>Add subtle animations to your wallpaper</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="animations-enabled">Enable Animations</Label>
                <Switch
                  id="animations-enabled"
                  checked={settings.animations.enabled}
                  onCheckedChange={(enabled) =>
                    onSettingsChange({
                      ...settings,
                      animations: { ...settings.animations, enabled }
                    })
                  }
                />
              </div>

              {settings.animations.enabled && (
                <>
                  <div>
                    <Label>Animation Type</Label>
                    <Select
                      value={settings.animations.type}
                      onValueChange={(type: any) =>
                        onSettingsChange({
                          ...settings,
                          animations: { ...settings.animations, type }
                        })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="subtle-movement">Subtle Movement</SelectItem>
                        <SelectItem value="color-shift">Color Shift</SelectItem>
                        <SelectItem value="breathing">Breathing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Speed: {settings.animations.speed}%</Label>
                    <Slider
                      value={[settings.animations.speed]}
                      onValueChange={([speed]) =>
                        onSettingsChange({
                          ...settings,
                          animations: { ...settings.animations, speed }
                        })
                      }
                      max={100}
                      min={10}
                      step={10}
                      className="mt-2"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reset Button */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={resetToDefault}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset to Default
        </Button>
      </div>
    </div>
  );
};

export default WallpaperSystem;