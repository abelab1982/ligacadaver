import { Mail } from "lucide-react";

const address = "digital.trendy00@gmail.com";

export function FeedbackFooter({ section }: { section: string }) {
  const subject = encodeURIComponent("Liga1Calc · " + section);
  return (
    <footer className="shrink-0 border-t border-border bg-card/50 px-4 py-5 text-center text-sm">
      <div className="mx-auto flex flex-col items-center justify-center gap-x-4 sm:flex-row">
        <p className="text-foreground">¿Tienes una sugerencia o viste un error?</p>
        <a
          href={"mailto:" + address + "?subject=" + subject}
          className="inline-flex min-h-11 max-w-full items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline"
        >
          <Mail size={17} aria-hidden="true" />
          <span className="min-w-0 break-words">{address}</span>
        </a>
      </div>
    </footer>
  );
}
