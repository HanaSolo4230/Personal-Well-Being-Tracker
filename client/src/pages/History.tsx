import * as React from "react";
import { format } from "date-fns";
import { useRecords, useDeleteRecord } from "@/hooks/use-records";
import { Loader2, Trash2, Calendar, Edit3, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function History() {
  const { data: records, isLoading } = useRecords();
  const deleteMutation = useDeleteRecord();
  const { toast } = useToast();

  const sortedRecords = React.useMemo(() => {
    if (!records) return [];
    return [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records]);

  const handleDelete = (id: number, dateStr: string) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Record Deleted",
          description: `Entry for ${format(new Date(dateStr), "MMM do, yyyy")} has been removed.`,
        });
      }
    });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Entry History</h1>
        <p className="text-muted-foreground mt-2">A chronological log of all your tracked data.</p>
      </div>

      {isLoading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
        </div>
      ) : sortedRecords.length === 0 ? (
        <Card className="p-12 text-center border-dashed bg-card/50">
          <p className="text-muted-foreground mb-4">No records found. Start tracking today!</p>
          <Button asChild>
            <Link href="/">Go to Daily Record</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedRecords.map((record) => (
            <Card key={record.id} className="p-0 overflow-hidden hover:shadow-md transition-shadow border-border/60 rounded-2xl group">
              <div className="flex flex-col sm:flex-row">
                {/* Date Side */}
                <div className="bg-muted/30 sm:w-48 p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-border/50">
                  <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    {format(new Date(record.date), "EEEE")}
                  </span>
                  <span className="text-3xl font-display font-bold text-foreground">
                    {format(new Date(record.date), "MMM d")}
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    {format(new Date(record.date), "yyyy")}
                  </span>
                </div>
                
                {/* Content Side */}
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100">
                        Mood: {record.mood}/10
                      </Badge>
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100">
                        Coping: {record.coping}/10
                      </Badge>
                      <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100">
                        Sleep: {record.sleepHours}h
                      </Badge>
                      {record.medicationsTaken && (
                        <Badge variant="default" className="bg-purple-500 hover:bg-purple-600">
                          Meds Taken
                        </Badge>
                      )}
                    </div>
                    
                    {record.notes && (
                      <p className="text-foreground line-clamp-2 text-sm italic border-l-2 border-primary/30 pl-3 py-1 bg-muted/20">
                        "{record.notes}"
                      </p>
                    )}
                  </div>
                  
                  <div className="mt-6 flex items-center justify-end space-x-2 border-t border-border/30 pt-4">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this record?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your entry for {format(new Date(record.date), "MMM do, yyyy")}.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(record.id, record.date)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
