export function Footer() {
  return (
    <footer className="border-t border-border px-6 py-10 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <span className="font-display text-xl text-foreground">Ember</span>
        <p>© {new Date().getFullYear()} Ember Delivery. Cooked nearby, delivered hot.</p>
      </div>
    </footer>
  );
}
