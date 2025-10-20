"use client";
import { useRef, useState, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Upload, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Page() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<'Idle'|'Uploading'|'Completed'|'Error'>('Idle');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadUrl = process.env.NEXT_PUBLIC_FUNCTIONS_UPLOAD_URL || '';

  const onUpload = async () => {
    setError(null);
    setDownloadUrl(null);
    setProgress(0);
    if (!uploadUrl) {
      setError('Upload URL not configured');
      return;
    }
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError('Please choose a CSV file');
      return;
    }
    setStatus('Uploading');
    try {
      const data: any = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', uploadUrl);
        xhr.responseType = 'json';
        try {
          xhr.setRequestHeader('Content-Type', file.type || 'text/csv');
        } catch {}
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };
        xhr.onreadystatechange = () => {
          if (xhr.readyState === XMLHttpRequest.DONE) {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(xhr.response);
            } else {
              reject(new Error((xhr.response && xhr.response.message) || 'Upload failed'));
            }
          }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send(file);
      });

      setDownloadUrl(data.downloadUrl as string);
      setStatus('Completed');
    } catch (e: any) {
      setError(e.message);
      setStatus('Error');
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files && files.length > 0 && fileRef.current) {
      fileRef.current.files = files;
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-3xl place-items-center p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Mereb Sales Aggregator</CardTitle>
          <CardDescription>
            Upload a CSV here...
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            ref={dropRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={cn(
              'flex flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed p-8 text-center',
              'bg-muted/40'
            )}
          >
            <Upload className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm text-muted-foreground">Drag and drop your CSV here</div>
            <div className="text-xs text-muted-foreground">or</div>
            <div className="flex w-full items-center gap-3">
              <Input ref={fileRef} type="file" accept=".csv,text/csv" className="w-full" />
              <Button onClick={onUpload} disabled={status === 'Uploading'}>
                {status === 'Uploading' ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status</span>
              <span className={cn('font-medium', status === 'Error' && 'text-destructive', status === 'Completed' && 'text-green-600')}>
                {status}
              </span>
            </div>
            <Progress value={progress} />
          </div>

          {downloadUrl && (
            <Alert className="border-green-300 bg-green-50">
              <AlertTitle className="flex items-center gap-2 text-green-700"><CheckCircle2 className="h-4 w-4" /> Ready</AlertTitle>
              <AlertDescription>
                <a className="text-green-700 underline" href={downloadUrl} target="_blank" rel="noreferrer">Download Result</a>
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="border-destructive bg-destructive/10">
              <AlertTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" /> Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
