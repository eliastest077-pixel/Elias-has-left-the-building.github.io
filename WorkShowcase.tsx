import React, { useState } from "react";
import TiltedCard from "./TiltedCard";
import { ExternalLink, Sparkles, Layers, Info, X } from "lucide-react";

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageSrc: string;
  altText: string;
  captionText: string;
  tags: string[];
  link?: string;
}

const projects: ProjectItem[] = [
  {
    id: "wanderwort",
    title: "WanderWort",
    subtitle: "Passport & Interactive Travel Hub",
    description:
      "Interactive digital passport issuance modal for WanderWort, featuring Reisebass credentials, playful mascot interactions, and responsive 3D card perspective tilt.",
    imageSrc: "/operation_weserubung.jpg",
    altText: "WanderWort Reisepass UI",
    captionText: "WanderWort",
    tags: ["Travel Passport", "Interactive UI", "Creative Dev", "3D Tilt"],
    link: "https://tinyurl.com/OperationWeserubung"
  },
  {
    id: "f1-grand-prix",
    title: "F1 Grand Prix",
    subtitle: "3D Racing & Realtime Multiplayer",
    description:
      "High-speed 3D Formula 1 web racing experience featuring real-time multiplayer grid leaderboards, telemetry HUD, dynamic track minimap, nitro boost mechanics, and responsive camera perspectives.",
    imageSrc: "/f1_grand_prix.jpg",
    altText: "F1 Grand Prix 3D Web Game",
    captionText: "F1 Grand Prix",
    tags: ["Three.js / 3D", "Web Game", "Multiplayer Grid", "Interactive HUD"],
    link: "https://f1-grand-prix-3d-1.vercel.app/"
  },
  {
    id: "crazy-cube",
    title: "Crazy Cube Game",
    subtitle: "Arcade Survival & Stark Mono",
    description:
      "High-intensity grid survival arcade web game featuring Stark Mono aesthetics, dynamic threat avoidance, score multipliers, and reactive keyboard controls.",
    imageSrc: "/crazy_cube_game.jpg",
    altText: "Crazy Cube Arcade Game",
    captionText: "Crazy Cube Game",
    tags: ["Arcade Game", "Canvas / 2D", "Stark Mono", "Survival Mechanics"],
    link: "https://crazy-cube-sable.vercel.app/"
  },
  {
    id: "spotixy",
    title: "Spotixy",
    subtitle: "Live Web App & Interactive Experience",
    description:
      "Spotixy web application built and deployed at spotixy-eu-2026.web.app, combining crisp interactive UI, fast client-side navigation, and modern responsive web design.",
    imageSrc: "/this_website.jpg",
    altText: "Spotixy web application showcase",
    captionText: "Spotixy",
    tags: ["Web App", "Interactive UI", "Firebase Hosting", "Responsive"],
    link: "https://spotixy-eu-2026.web.app/"
  }
];

export default function WorkShowcase() {
  const [activeProject, setActiveProject] = useState<ProjectItem>(projects[0]);
  const [examiningProject, setExaminingProject] = useState<ProjectItem | null>(null);

  const handleExamine = (project: ProjectItem) => {
    setExaminingProject(project);
  };

  return (
    <div className="work-showcase-container w-full text-[#e0d6c3] flex flex-col gap-6 py-2">
      {/* Header kicker */}
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#c3a47b]">
        <Layers size={14} />
        <span>Selected Works & Interactive Cards</span>
      </div>

      {/* Main interactive TiltedCard preview */}
      <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-black/40 border border-[#c3a47b]/20 shadow-2xl relative overflow-hidden group">
        <div className="py-2 w-full flex justify-center items-center">
          <TiltedCard
            imageSrc={activeProject.imageSrc}
            altText={activeProject.altText}
            captionText={activeProject.captionText}
            containerHeight="320px"
            containerWidth="100%"
            imageHeight="280px"
            imageWidth="280px"
            rotateAmplitude={30}
            scaleOnHover={1.12}
            showMobileWarning={false}
            showTooltip={true}
            displayOverlayContent={true}
            overlayContent={
              <p className="tilted-card-demo-text">
                {activeProject.title}
              </p>
            }
          />
        </div>
        <p className="text-[11px] text-[#a19682] mt-2 flex items-center gap-1">
          <Sparkles size={12} className="text-[#c3a47b]" />
          Hover and tilt with cursor to test 3D perspective
        </p>
      </div>

      {/* Project selector cards */}
      <div className="flex flex-col gap-2">
        <span className="text-xs uppercase tracking-wider text-[#9b8d78]">
          Switch Project Showcase
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {projects.map((p) => {
            const isSelected = p.id === activeProject.id;
            return (
              <button
                key={p.id}
                type="button"
                data-cursor="READ"
                onClick={() => {
                  setActiveProject(p);
                }}
                className={`text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-[#c3a47b]/15 border-[#c3a47b] text-white shadow-lg"
                    : "bg-white/5 border-white/10 text-[#d0c6b4] hover:bg-white/10 hover:border-white/20"
                }`}
              >
                <div className="text-xs font-semibold">{p.title}</div>
                <div className="text-[11px] text-[#a09480] line-clamp-1">
                  {p.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active project details */}
      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between">
            <h4 className="text-base font-medium text-[#f2ebd9]">
              {activeProject.title}
            </h4>
            <span className="text-xs text-[#c3a47b] italic">
              {activeProject.subtitle}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#b5a995] mt-1.5">
            {activeProject.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeProject.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full bg-[#c3a47b]/20 text-[#e6d8c3] border border-[#c3a47b]/30"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Launch & Examine Action Buttons */}
        <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
          <a
            href={activeProject.link || "#"}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#c3a47b]/30 to-[#a38054]/25 hover:from-[#c3a47b]/45 hover:to-[#a38054]/40 border border-[#c3a47b]/50 text-xs font-medium text-[#fcedd7] hover:text-white transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <span>Launch Project</span>
            <ExternalLink size={12} />
          </a>
          <button
            type="button"
            data-cursor="READ"
            onClick={() => handleExamine(activeProject)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-[#cfc4b2] hover:text-white transition-all active:scale-95 cursor-pointer"
          >
            <Info size={12} />
            <span>Examine Specs</span>
          </button>
        </div>
      </div>

      {/* Artifact / Case Study Examination Modal */}
      {examiningProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => {
            setExaminingProject(null);
          }}
        >
          <div
            className="relative w-full max-w-lg bg-[#14120e] border border-[#c3a47b]/40 rounded-2xl p-6 shadow-2xl flex flex-col gap-4 text-[#e0d6c3]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#c3a47b]/20 pb-3">
              <div>
                <span className="text-[10px] tracking-widest uppercase text-[#c3a47b] font-medium">
                  Field Artifact Specs &amp; Case Study
                </span>
                <h3 className="text-lg font-semibold text-[#f7eedc] mt-0.5">
                  {examiningProject.title}
                </h3>
                <p className="text-xs text-[#a89c87]">
                  {examiningProject.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExaminingProject(null);
                }}
                className="p-1.5 rounded-lg text-[#baa991] hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex flex-col gap-3">
              <div className="w-full h-44 rounded-xl overflow-hidden border border-[#c3a47b]/25 bg-black/50 relative">
                <img
                  src={examiningProject.imageSrc}
                  alt={examiningProject.altText}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-xs leading-relaxed text-[#c7bcab]">
                {examiningProject.description}
              </p>

              <div className="bg-[#1c1914] p-3 rounded-xl border border-white/5 text-[11px] flex flex-col gap-1.5">
                <span className="text-[#c3a47b] font-semibold uppercase tracking-wider text-[10px]">
                  Technical Highlights
                </span>
                <div className="flex flex-wrap gap-1">
                  {examiningProject.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-[#2a241c] text-[#dfd4c1] border border-[#c3a47b]/20"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#c3a47b]/20">
              <button
                type="button"
                onClick={() => {
                  setExaminingProject(null);
                }}
                className="px-4 py-2 rounded-xl text-xs text-[#b8ab96] hover:text-white hover:bg-white/5 transition-all"
              >
                Dismiss
              </button>
              <a
                href={examiningProject.link || examiningProject.imageSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c3a47b] hover:bg-[#d6b890] text-[#14120e] text-xs font-semibold shadow-lg transition-all"
              >
                <span>{examiningProject.link ? "Launch Live Project" : "View Fullscreen Artifact"}</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
