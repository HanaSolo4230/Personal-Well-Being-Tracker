import * as React from "react";
import { usePlan, useUpdatePlan } from "@/hooks/use-plans";
import { Loader2, Save, Map as MapIcon, ShieldAlert, HeartHandshake, Zap, BrainCircuit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function MyPlan() {
  const { data: plan, isLoading } = usePlan();
  const updateMutation = useUpdatePlan();
  const { toast } = useToast();

  const [formData, setFormData] = React.useState({
    strategies: "",
    triggers: "",
    symptoms: "",
    signsHelp: "",
    gettingHelp: ""
  });

  React.useEffect(() => {
    if (plan) {
      setFormData({
        strategies: plan.strategies || "",
        triggers: plan.triggers || "",
        symptoms: plan.symptoms || "",
        signsHelp: plan.signsHelp || "",
        gettingHelp: plan.gettingHelp || ""
      });
    }
  }, [plan]);

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = () => {
    updateMutation.mutate(formData, {
      onSuccess: () => {
        toast({
          title: "Plan Updated",
          description: "Your personalized wellness plan has been saved successfully.",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-muted-foreground space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
        <p className="font-medium">Loading your plan...</p>
      </div>
    );
  }

  const sections = [
    {
      id: "strategies" as const,
      title: "Stay Well Strategies",
      description: "Things I need to do every day to stay well.",
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-500/10"
    },
    {
      id: "triggers" as const,
      title: "Triggers",
      description: "Events or circumstances that might make me feel worse.",
      icon: ShieldAlert,
      color: "text-rose-500",
      bg: "bg-rose-500/10"
    },
    {
      id: "symptoms" as const,
      title: "Early Warning Signs",
      description: "Subtle signs that my mental health might be dipping.",
      icon: BrainCircuit,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10"
    },
    {
      id: "signsHelp" as const,
      title: "Signs I Need Help",
      description: "Clear indicators that I am struggling and need external support.",
      icon: ShieldAlert,
      color: "text-destructive",
      bg: "bg-destructive/10"
    },
    {
      id: "gettingHelp" as const,
      title: "Getting Help",
      description: "People to contact, numbers to call, and steps to take in a crisis.",
      icon: HeartHandshake,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10"
    }
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground flex items-center gap-3">
            <MapIcon className="w-8 h-8 text-primary" />
            My Wellness Plan
          </h1>
          <p className="text-muted-foreground mt-2">
            A proactive framework to maintain your well-being and manage difficult periods.
          </p>
        </div>
        <Button 
          size="lg" 
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="rounded-xl shadow-md font-semibold px-8"
        >
          {updateMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
          Save Plan
        </Button>
      </div>

      <div className="grid gap-6">
        {sections.map((section) => (
          <Card key={section.id} className="rounded-2xl overflow-hidden border-border/60 shadow-sm focus-within:shadow-md focus-within:border-primary/50 transition-all duration-300">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/3 p-6 bg-muted/20 border-b md:border-b-0 md:border-r border-border/50 flex flex-col justify-start">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`p-2 rounded-lg ${section.bg} ${section.color}`}>
                    <section.icon className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-xl">{section.title}</CardTitle>
                </div>
                <CardDescription className="text-sm mt-1 leading-relaxed">
                  {section.description}
                </CardDescription>
              </div>
              <div className="md:w-2/3 p-6 bg-card">
                <Textarea
                  value={formData[section.id]}
                  onChange={handleChange(section.id)}
                  placeholder="Tap to start typing..."
                  className="min-h-[150px] border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-base resize-none bg-transparent"
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
