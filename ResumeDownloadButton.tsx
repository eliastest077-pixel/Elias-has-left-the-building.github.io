import React from "react";
import { Download } from "lucide-react";
import "./ResumeDownloadButton.css";

export default function ResumeDownloadButton() {
  const resumeUrl =
    "https://pitkk-my.sharepoint.com/:w:/g/personal/elia4251_undervisning_kk_dk/IQAugwqJRETtQLpq1Xy1rWeTAQI0kA0QRf4l7vcuelfNlBQ?e=3XlZ0T";

  return (
    <div
      id="resume-download-corner"
      className="resume-download-corner"
    >
      <a
        href={resumeUrl}
        target="_blank"
        rel="noopener noreferrer"
        download="CV_job.docx"
        id="download-resume-btn"
        data-cursor="RESUME"
        className="flex items-center gap-2 bg-[#1a1712]/92 backdrop-blur-md border border-[#c3a47b]/60 hover:border-[#c3a47b] hover:bg-[#c3a47b]/15 text-[#e6d5b8] hover:text-[#fff6e5] rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-[11px] sm:text-[13px] font-mono tracking-wide shadow-[0_4px_16px_rgba(0,0,0,0.55)] transition-all hover:scale-[1.04] active:scale-95 group"
        title="Download full resume"
        aria-label="Download full resume"
      >
        <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-y-0.5 text-[#c3a47b]" />
        <span className="font-serif tracking-wider text-[11.5px] sm:text-[13.5px] uppercase font-semibold whitespace-nowrap">
          Download Resume
        </span>
      </a>
    </div>
  );
}
