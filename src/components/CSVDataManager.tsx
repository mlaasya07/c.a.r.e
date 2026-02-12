import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { computeCare, DailyInput } from '@/lib/care-engine';
import { Download, Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

interface DailyEntry {
  id: string;
  date: string;
  activity_load: number;
  sleep_score: number;
  fatigue_level: number;
  stress_level: number;
  daily_burden: number;
  care_score: number;
  activity_type?: string;
}

interface CSVDataManagerProps {
  entries: DailyEntry[];
  onImportComplete: () => void;
}

interface ParsedRow {
  date: string;
  activity_load: number;
  sleep_score: number;
  fatigue_level: number;
  stress_level: number;
  activity_type?: string;
}

export function CSVDataManager({ entries, onImportComplete }: CSVDataManagerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [importing, setImporting] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [previewData, setPreviewData] = useState<ParsedRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportToCSV = () => {
    if (entries.length === 0) {
      toast({
        title: 'No data to export',
        description: 'Start logging entries to export your data.',
        variant: 'destructive',
      });
      return;
    }

    const headers = ['date', 'activity_load', 'sleep_score', 'fatigue_level', 'stress_level', 'activity_type', 'daily_burden', 'care_score'];
    const csvContent = [
      headers.join(','),
      ...entries.map(entry => [
        entry.date,
        entry.activity_load,
        entry.sleep_score,
        entry.fatigue_level,
        entry.stress_level,
        entry.activity_type || 'general',
        entry.daily_burden.toFixed(2),
        entry.care_score.toFixed(2),
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `care-recovery-data-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: 'Export successful',
      description: `Exported ${entries.length} entries to CSV.`,
    });
  };

  const parseCSV = (text: string): ParsedRow[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error('CSV must have headers and at least one data row');
    
    const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
    
    // Validate required columns
    const requiredCols = ['date', 'activity_load', 'sleep_score', 'fatigue_level', 'stress_level'];
    const missingCols = requiredCols.filter(col => !headers.includes(col));
    if (missingCols.length > 0) {
      throw new Error(`Missing required columns: ${missingCols.join(', ')}`);
    }
    
    const rows: ParsedRow[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });
      
      // Parse and validate date
      const dateStr = row['date'];
      const parsedDate = parseISO(dateStr);
      if (!isValid(parsedDate)) {
        throw new Error(`Invalid date format on row ${i + 1}: ${dateStr}. Use YYYY-MM-DD format.`);
      }
      
      // Parse numeric values with validation
      const activity_load = parseInt(row['activity_load']);
      const sleep_score = parseInt(row['sleep_score']);
      const fatigue_level = parseInt(row['fatigue_level']);
      const stress_level = parseInt(row['stress_level']);
      
      if (activity_load < 0 || activity_load > 10) throw new Error(`Row ${i + 1}: activity_load must be 0-10`);
      if (sleep_score < 0 || sleep_score > 10) throw new Error(`Row ${i + 1}: sleep_score must be 0-10`);
      if (fatigue_level < 1 || fatigue_level > 5) throw new Error(`Row ${i + 1}: fatigue_level must be 1-5`);
      if (stress_level < 1 || stress_level > 5) throw new Error(`Row ${i + 1}: stress_level must be 1-5`);
      
      rows.push({
        date: format(parsedDate, 'yyyy-MM-dd'),
        activity_load,
        sleep_score,
        fatigue_level,
        stress_level,
        activity_type: row['activity_type'] || 'general',
      });
    }
    
    // Sort by date
    rows.sort((a, b) => a.date.localeCompare(b.date));
    
    return rows;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const parsed = parseCSV(text);
      setPreviewData(parsed);
    } catch (err) {
      toast({
        title: 'Parse error',
        description: err instanceof Error ? err.message : 'Failed to parse CSV file',
        variant: 'destructive',
      });
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const importData = async () => {
    if (!user || previewData.length === 0) return;
    
    setImporting(true);
    
    try {
      // Get existing entries to avoid duplicates and compute cumulative scores
      const existingDates = new Set(entries.map(e => e.date));
      const newRows = previewData.filter(row => !existingDates.has(row.date));
      
      if (newRows.length === 0) {
        toast({
          title: 'No new data',
          description: 'All dates in the CSV already have entries.',
        });
        setImporting(false);
        return;
      }
      
      // Compute CARE scores for each new row
      let previousScore = entries.length > 0 
        ? entries[entries.length - 1].care_score 
        : 0;
      
      const rowsToInsert = newRows.map(row => {
        const input: DailyInput = {
          activity_load: row.activity_load,
          sleep_score: row.sleep_score,
          fatigue_level: row.fatigue_level,
          stress_level: row.stress_level,
        };
        
        const result = computeCare(input, previousScore);
        previousScore = result.care_score;
        
        return {
          user_id: user.id,
          date: row.date,
          ...input,
          activity_type: row.activity_type,
          daily_burden: result.daily_burden,
          care_score: result.care_score,
        };
      });
      
      const { error } = await supabase
        .from('daily_recovery')
        .insert(rowsToInsert);
      
      if (error) throw error;
      
      toast({
        title: 'Import successful',
        description: `Imported ${rowsToInsert.length} new entries.`,
      });
      
      setPreviewData([]);
      setImportDialogOpen(false);
      onImportComplete();
    } catch (err) {
      console.error('Import error:', err);
      toast({
        title: 'Import failed',
        description: err instanceof Error ? err.message : 'Failed to import data',
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={exportToCSV}>
        <Download className="h-4 w-4 mr-2" />
        Export CSV
      </Button>
      
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Import Recovery Data
            </DialogTitle>
            <DialogDescription>
              Upload a CSV file with your historical recovery data.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 text-sm">
              <p className="font-medium mb-2">Required columns:</p>
              <code className="text-xs">
                date, activity_load, sleep_score, fatigue_level, stress_level
              </code>
              <p className="text-muted-foreground mt-2 text-xs">
                Optional: activity_type (strength, cardio, hiit, sports, yoga, outdoor, rest, general)
              </p>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
            
            {previewData.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <span>{previewData.length} rows ready to import</span>
                </div>
                
                <div className="max-h-40 overflow-auto border rounded-lg">
                  <table className="w-full text-xs">
                    <thead className="bg-muted sticky top-0">
                      <tr>
                        <th className="p-2 text-left">Date</th>
                        <th className="p-2 text-left">Activity</th>
                        <th className="p-2 text-left">Sleep</th>
                        <th className="p-2 text-left">Fatigue</th>
                        <th className="p-2 text-left">Stress</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.slice(0, 5).map((row, i) => (
                        <tr key={i} className="border-t">
                          <td className="p-2">{row.date}</td>
                          <td className="p-2">{row.activity_load}</td>
                          <td className="p-2">{row.sleep_score}</td>
                          <td className="p-2">{row.fatigue_level}</td>
                          <td className="p-2">{row.stress_level}</td>
                        </tr>
                      ))}
                      {previewData.length > 5 && (
                        <tr className="border-t">
                          <td colSpan={5} className="p-2 text-center text-muted-foreground">
                            ... and {previewData.length - 5} more rows
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                <Button 
                  onClick={importData} 
                  disabled={importing}
                  className="w-full"
                >
                  {importing ? 'Importing...' : `Import ${previewData.length} entries`}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
