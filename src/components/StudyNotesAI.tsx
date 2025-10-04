import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Loader2, Sparkles, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const StudyNotesAI = () => {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"summarize" | "expand" | null>(null);
  const { toast } = useToast();

  const handleProcess = async (processingMode: "summarize" | "expand") => {
    if (!inputText.trim()) {
      toast({
        title: "Input required",
        description: "Please paste your notes or text first",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setMode(processingMode);
    setResult("");

    try {
      const { data, error } = await supabase.functions.invoke("study-ai", {
        body: { text: inputText, mode: processingMode },
      });

      if (error) throw error;

      if (data?.result) {
        setResult(data.result);
        toast({
          title: "Success!",
          description: `Your notes have been ${processingMode === "summarize" ? "summarized" : "expanded"}`,
        });
      } else {
        throw new Error("No result received");
      }
    } catch (error) {
      console.error("Error processing text:", error);
      toast({
        title: "Error",
        description: "Failed to process your notes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setMode(null);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2 animate-fade-in">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          StudyNotes AI
        </h1>
        <p className="text-muted-foreground">
          Transform your notes with AI - summarize or expand any text
        </p>
      </div>

      <Card className="p-6 space-y-4 shadow-[var(--shadow-card)] border-border/50 animate-fade-in">
        <label className="text-sm font-medium text-foreground">
          Paste your lecture notes or textbook paragraphs
        </label>
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter your study material here..."
          className="min-h-[200px] resize-none focus:ring-2 focus:ring-primary/20 transition-all"
        />

        <div className="flex gap-3">
          <Button
            onClick={() => handleProcess("summarize")}
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-primary to-primary-glow hover:shadow-[var(--shadow-elegant)] transition-all duration-300"
            size="lg"
          >
            {isLoading && mode === "summarize" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Summarize
              </>
            )}
          </Button>

          <Button
            onClick={() => handleProcess("expand")}
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-accent to-primary hover:shadow-[var(--shadow-elegant)] transition-all duration-300"
            size="lg"
          >
            {isLoading && mode === "expand" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <BookOpen className="mr-2 h-4 w-4" />
                Expand
              </>
            )}
          </Button>
        </div>
      </Card>

      {result && (
        <Card className="p-6 space-y-3 shadow-[var(--shadow-card)] border-primary/20 animate-scale-in">
          <div className="flex items-center gap-2">
            <div className="h-1 w-12 bg-gradient-to-r from-primary to-accent rounded-full" />
            <h2 className="text-lg font-semibold text-foreground">AI Result</h2>
          </div>
          <div className="prose prose-sm max-w-none text-foreground/90 leading-relaxed">
            {result}
          </div>
        </Card>
      )}
    </div>
  );
};