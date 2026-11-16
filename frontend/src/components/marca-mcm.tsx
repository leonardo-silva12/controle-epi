import logoMcm from "@/assets/logo-mcm.png.asset.json";

export function MarcaMcm({ compacto = false }: { compacto?: boolean }) {
  return (
    <div className="flex min-w-0 shrink-0 items-center gap-3">
      <img
        src={logoMcm.url}
        alt="MCM Engenharia e Montagens"
        className={compacto ? "h-8 w-auto shrink-0 dark:rounded-sm dark:bg-brand-surface" : "h-8 w-auto max-w-32 shrink-0 object-contain dark:rounded-sm dark:bg-brand-surface sm:max-w-36"}
      />
      {!compacto && (
        <span className="hidden shrink-0 border-l pl-3 text-sm font-semibold leading-tight text-foreground md:block">
          Central de EPIs
        </span>
      )}
    </div>
  );
}
