import type { Locale } from "@/lib/i18n";
import { st as siteCopy } from "@/lib/site-copy";

/** Says the explorer's figures are Cardano L1 only while Masumi runs on Hydra. */
export default function ExplorerNotice({ locale }: { locale: Locale }) {
  const st = siteCopy(locale);
  return (
    <div
      role="note"
      className="mb-10 flex items-start gap-3 border border-black/[0.08] bg-[#FCFCFC] px-5 py-4"
    >
      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#FA008C]" />
      <div>
        <p className="text-[15px] font-medium text-black">{st("EXPL8")}</p>
        <p className="mt-1 text-[14px] leading-[1.6] text-[#666] max-w-[760px]">{st("EXPL9")}</p>
      </div>
    </div>
  );
}
