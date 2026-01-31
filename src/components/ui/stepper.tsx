import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type StepProps = {
  title: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
}

const Step = ({ title, description, status, isLastStep }: { title: string, description: string, status: 'completed' | 'current' | 'upcoming', isLastStep: boolean }) => {
  return (
    <div className="flex gap-4 relative">
      <div className="flex flex-col items-center -mt-1">
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center border-2",
            status === 'completed' && "bg-primary border-primary text-primary-foreground",
            status === 'current' && "border-primary",
            status === 'upcoming' && "border-border bg-muted"
          )}
        >
          {status === 'completed' ? (
            <Check className="w-5 h-5" />
          ) : (
            <span className={cn(
              "h-2.5 w-2.5 rounded-full",
              status === 'current' && "bg-primary animate-pulse",
              status === 'upcoming' && "bg-muted-foreground/30"
            )}></span>
          )}
        </div>
        {!isLastStep && (
          <div className={cn("w-px flex-1 my-2", status === 'completed' ? 'bg-primary' : 'bg-border')} />
        )}
      </div>
      <div className={cn(
        "pb-8",
        status === 'upcoming' && "text-muted-foreground"
      )}>
        <p className="font-semibold">{title}</p>
        <p className="text-sm">{description}</p>
      </div>
    </div>
  );
};

export const Stepper = ({ steps }: { steps: StepProps[] }) => {
  return (
    <div>
      {steps.map((step, index) => (
        <Step key={index} {...step} isLastStep={index === steps.length - 1} />
      ))}
    </div>
  );
};
