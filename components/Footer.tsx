export function Footer({ text }: { text: string }) {
  return (
    <footer className="wrap pt-7 pb-27 text-center text-sm text-muted-foreground">
      {text}
    </footer>
  );
}
