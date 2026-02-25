import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle2, Loader2, Save, Activity, BedDouble, Dumbbell, Pill, AlignLeft, HeartPulse } from "lucide-react";
import { useRecordByDate, useCreateRecord, useUpdateRecord } from "@/hooks/use-records";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import { MetricSlider } from "@/components/MetricSlider";
import { MultiSelectGrid } from "@/components/MultiSelectGrid";

const DEFAULT_STRATEGIES = ['Adequate Sleep', 'Exercise', 'Healthy Meals', 'Plenty of Water', 'Meditation', 'Social Connection', 'Reading', 'Hobbies', 'Therapy/Counseling', 'Taking a Break'];
const DEFAULT_TRIGGERS = ['Work Stress', 'Conflict', 'Poor Sleep', 'Illness', 'Financial Stress', 'News/Social Media', 'Skipped Meals', 'Travel', 'Isolation'];
const DEFAULT_SYMPTOMS = ['Anxiety', 'Irritability', 'Fatigue', 'Headache', 'Muscle Tension', 'Low Motivation', 'Restlessness', 'Sadness', 'Racing Thoughts'];

export default function DailyEntry() {
  const [date, setDate] = React.useState<Date>(new Date());
  const dateStr = format(date, "yyyy-MM-dd");
  
  const { data: record, isLoading: isLoadingRecord } = useRecordByDate(dateStr);
  const createMutation = useCreateRecord();
  const updateMutation = useUpdateRecord();
  const { toast } = useToast();

  // Form State
  const [mood, setMood] = React.useState(5);
  const [coping, setCoping] = React.useState(5);
  const [sleepQuality, setSleepQuality] = React.useState(5);
  const [sleepHours, setSleepHours] = React.useState(7);
  const [exerciseMins, setExerciseMins] = React.useState(0);
  const [medicationsTaken, setMedicationsTaken] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [strategies, setStrategies] = React.useState<string[]>([]);
  const [triggers, setTriggers] = React.useState<string[]>([]);
  const [symptoms, setSymptoms] = React.useState<string[]>([]);

  // Reset form when record data changes
  React.useEffect(() => {
    if (record) {
      setMood(record.mood);
      setCoping(record.coping);
      setSleepQuality(record.sleepQuality);
      setSleepHours(record.sleepHours);
      setExerciseMins(record.exerciseMins);
      setMedicationsTaken(record.medicationsTaken);
      setNotes(record.notes || "");
      setStrategies(record.strategies || []);
      setTriggers(record.triggers || []);
      setSymptoms(record.symptoms || []);
    } else if (!isLoadingRecord) {
      // Reset to defaults for a new day
      setMood(5);
      setCoping(5);
      setSleepQuality(5);
      setSleepHours(7);
      setExerciseMins(0);
      setMedicationsTaken(false);
      setNotes("");
      setStrategies([]);
      setTriggers([]);
      setSymptoms([]);
    }
  }, [record, isLoadingRecord, dateStr]);

  const handleSave = () => {
    const payload = {
      date: dateStr,
      mood,
      coping,
      sleepQuality,
      sleepHours,
      exerciseMins,
      medicationsTaken,
      notes,
      strategies,
      triggers,
      symptoms
    };

    if (record) {
      updateMutation.mutate(
        { id: record.id, ...payload },
        {
          onSuccess: () => {
            toast({
              title: "Record Updated",
              description: `Successfully updated entry for ${format(date, "MMM do, yyyy")}.`,
            });
          }
        }
      );
    } else {
      createMutation.mutate(
        payload,
        {
          onSuccess: () => {
            toast({
              title: "Record Created",
              description: `Successfully saved entry for ${format(date, "MMM do, yyyy")}.`,
            });
          }
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Daily Record</h1>
          <p className="text-muted-foreground mt-2">Track your vital wellness metrics to spot patterns over time.</p>
        </div>
        
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full sm:w-[240px] justify-start text-left font-medium h-12 rounded-xl border-border/60 hover:border-primary/50 shadow-sm",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-5 w-5 text-primary" />
              {date ? format(date, "EEEE, MMMM do, yyyy") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl border-border/50 shadow-xl" align="end">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => newDate && setDate(newDate)}
              initialFocus
              className="p-3"
            />
          </PopoverContent>
        </Popover>
      </div>

      {isLoadingRecord ? (
        <div className="h-[60vh] flex flex-col items-center justify-center text-muted-foreground space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
          <p className="font-medium animate-pulse">Loading record data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Metrics Column */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="rounded-2xl border-border/50 shadow-md overflow-hidden">
              <div className="h-2 w-full bg-gradient-to-r from-primary/80 to-primary"></div>
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Core Metrics
                </CardTitle>
                <CardDescription>How are you feeling today?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <MetricSlider 
                  label="Overall Mood" 
                  value={mood} 
                  onChange={setMood} 
                  icon={<HeartPulse className="w-5 h-5" />}
                  colorClass="text-rose-500"
                  description="1 = Extremely Poor, 10 = Excellent"
                />
                <MetricSlider 
                  label="Coping Ability" 
                  value={coping} 
                  onChange={setCoping} 
                  icon={<Activity className="w-5 h-5" />}
                  colorClass="text-emerald-500"
                  description="How well are you managing stress?"
                />
                <MetricSlider 
                  label="Sleep Quality" 
                  value={sleepQuality} 
                  onChange={setSleepQuality} 
                  icon={<BedDouble className="w-5 h-5" />}
                  colorClass="text-indigo-500"
                />
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card className="rounded-2xl border-border/50 shadow-sm hover-lift">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
                        <BedDouble className="w-5 h-5" />
                      </div>
                      <Label className="text-base font-semibold">Sleep Time</Label>
                    </div>
                    <span className="text-2xl font-bold font-display text-orange-500">{sleepHours}h</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="24" step="0.5" 
                    value={sleepHours} 
                    onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-border/50 shadow-sm hover-lift">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                      <Label className="text-base font-semibold">Exercise</Label>
                    </div>
                    <span className="text-2xl font-bold font-display text-cyan-500">{exerciseMins}m</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="180" step="5" 
                    value={exerciseMins} 
                    onChange={(e) => setExerciseMins(parseInt(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-2xl border-border/50 shadow-sm">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                    <Pill className="w-6 h-6" />
                  </div>
                  <div>
                    <Label className="text-lg font-semibold">Medications</Label>
                    <p className="text-sm text-muted-foreground">Did you take your scheduled meds?</p>
                  </div>
                </div>
                <Switch 
                  checked={medicationsTaken} 
                  onCheckedChange={setMedicationsTaken}
                  className="data-[state=checked]:bg-purple-500 scale-125 mr-2"
                />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/50 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlignLeft className="w-5 h-5 text-muted-foreground" />
                  Daily Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea 
                  placeholder="Jot down any thoughts, events, or specific details about today..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[120px] rounded-xl resize-none border-border/60 focus-visible:ring-primary/20"
                />
              </CardContent>
            </Card>
          </div>

          {/* Side Column (Tags) */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="rounded-2xl border-border/50 shadow-sm bg-card/40">
              <CardContent className="p-6 space-y-8">
                <MultiSelectGrid 
                  label="Stay Well Strategies" 
                  description="What positive actions did you take today?"
                  options={DEFAULT_STRATEGIES}
                  selected={strategies}
                  onChange={setStrategies}
                />
                
                <div className="h-px w-full bg-border/50"></div>
                
                <MultiSelectGrid 
                  label="Triggers" 
                  description="Were there any negative events or triggers?"
                  options={DEFAULT_TRIGGERS}
                  selected={triggers}
                  onChange={setTriggers}
                />

                <div className="h-px w-full bg-border/50"></div>

                <MultiSelectGrid 
                  label="Symptoms" 
                  description="Did you experience any of these symptoms?"
                  options={DEFAULT_SYMPTOMS}
                  selected={symptoms}
                  onChange={setSymptoms}
                />
              </CardContent>
            </Card>
          </div>
          
        </div>
      )}

      {/* Floating Save Button */}
      <div className="fixed bottom-6 right-6 z-40 animate-in slide-in-from-bottom-10 fade-in duration-500 delay-300">
        <Button 
          size="lg" 
          onClick={handleSave}
          disabled={isPending || isLoadingRecord}
          className="rounded-full shadow-lg shadow-primary/30 px-8 py-6 text-base font-semibold hover:shadow-xl hover:-translate-y-1 transition-all"
        >
          {isPending ? (
            <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving...</>
          ) : (
            <>
              {record ? <Save className="mr-2 h-5 w-5" /> : <CheckCircle2 className="mr-2 h-5 w-5" />}
              {record ? 'Update Record' : 'Save Record'}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
