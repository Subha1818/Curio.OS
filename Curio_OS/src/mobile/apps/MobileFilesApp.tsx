import React, { useState, useMemo, useRef } from 'react';
import {
  Folder,
  FileText,
  Lock,
  Search,
  ChevronRight,
  Code2,
  Trophy,
  Camera,
  Pen,
  Briefcase,
  GraduationCap,
  ExternalLink,
  Download,
  X,
  RotateCw,
  Unlock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '../../utils/sound';
import {
  FOLDER_DEFINITIONS,
  STATIC_DOCUMENTS,
  RESUME_FILES,
  SECRET_FOLDER_FILES,
  type FolderId,
  type FileItem,
} from '../../data/fileSystemData';
import {
  portfolioContent,
  type PortfolioAchievement,
  type PortfolioPhoto,
  type PortfolioDrawing,
} from '../../data/portfolioContent';
import { educationData } from '../../data/educationData';
import { MobileBottomSheet } from '../components/MobileBottomSheet';
import { MobileSecretUnlocker } from './MobileSecretUnlocker';

function renderFolderIcon(iconName: string) {
  switch (iconName) {
    case 'Code':
      return <Code2 className="w-5 h-5 text-cyan-400" />;
    case 'Trophy':
      return <Trophy className="w-5 h-5 text-amber-400" />;
    case 'Camera':
      return <Camera className="w-5 h-5 text-pink-400" />;
    case 'Pen':
      return <Pen className="w-5 h-5 text-purple-400" />;
    case 'Briefcase':
      return <Briefcase className="w-5 h-5 text-rose-400" />;
    case 'Lock':
      return <Lock className="w-5 h-5 text-rose-500" />;
    case 'GraduationCap':
      return <GraduationCap className="w-5 h-5 text-emerald-400" />;
    default:
      return <Folder className="w-5 h-5 text-amber-400" />;
  }
}

function getFolderCount(id: FolderId): number {
  switch (id) {
    case 'projects':
      return portfolioContent.projects.length;
    case 'achievements':
      return portfolioContent.achievements.length;
    case 'photography':
      return portfolioContent.photography.length;
    case 'drawings':
      return portfolioContent.drawings.length;
    case 'documents':
      return STATIC_DOCUMENTS.length;
    case 'education':
      return educationData.length;
    case 'resume':
      return RESUME_FILES.length;
    case 'secret':
      return SECRET_FOLDER_FILES.length;
    default:
      return 0;
  }
}

interface MobileFilesAppProps {
  folderId?: FolderId;
  projectId?: string;
  docId?: string;
  onPushFolder: (folderId: FolderId, title: string) => void;
  onPushProject: (projectId: string, title: string) => void;
  onPushDoc: (docId: string, title: string) => void;
}

export const MobileFilesApp: React.FC<MobileFilesAppProps> = ({
  folderId,
  projectId,
  docId,
  onPushFolder,
  onPushProject,
  onPushDoc,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAchievement, setSelectedAchievement] = useState<PortfolioAchievement | null>(null);
  const [secretUnlocked, setSecretUnlocked] = useState(false);

  // Full-screen gallery viewer state (Photography / Drawings)
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [showCaption, setShowCaption] = useState(true);
  const [rotation, setRotation] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const filteredFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FOLDER_DEFINITIONS;
    return FOLDER_DEFINITIONS.filter((f) => f.name.toLowerCase().includes(q));
  }, [searchQuery]);

  // ── 1. Project Detail Screen ──────────────────────────────────────────────
  if (projectId) {
    const project = portfolioContent.projects.find((p) => p.id === projectId);
    if (!project) {
      return <div className="p-5 text-sm text-slate-400">Project not found.</div>;
    }

    return (
      <div className="pb-8">
        <div className="w-full aspect-video bg-slate-900 overflow-hidden">
          <img
            src={project.banner}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-5 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-white">{project.title}</h2>
            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{project.description}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-200 border border-violet-500/30 text-xs font-mono"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl.startsWith('http') ? project.liveUrl : `https://${project.liveUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="w-full min-h-[48px] rounded-xl bg-violet-600 active:scale-[0.97] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg transition-transform"
              >
                <ExternalLink className="w-4 h-4" /> View live
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="w-full min-h-[48px] rounded-xl bg-slate-800 border border-slate-700 active:scale-[0.97] text-slate-200 font-medium text-sm flex items-center justify-center gap-2 transition-transform"
              >
                GitHub
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 2. Personal / Secret Text Document Reader Screen ──────────────────────
  if (docId) {
    const allDocs: FileItem[] = [...STATIC_DOCUMENTS, ...SECRET_FOLDER_FILES];
    const file = allDocs.find((d) => d.id === docId);
    if (!file) {
      return <div className="p-5 text-sm text-slate-400">Document not found.</div>;
    }

    return (
      <div className="p-5 pb-10">
        {file.type === 'image' && file.previewUrl ? (
          <img
            src={file.previewUrl}
            alt={file.name}
            className="w-full rounded-2xl object-contain"
          />
        ) : (
          <pre className="whitespace-pre-wrap font-sans text-[16px] leading-[1.6] text-slate-200">
            {file.content}
          </pre>
        )}
      </div>
    );
  }

  // ── 3. Folder Screens ─────────────────────────────────────────────────────
  if (folderId === 'projects') {
    return (
      <div className="p-4 space-y-4 pb-8">
        {portfolioContent.projects.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => {
              sound.playClick();
              onPushProject(project.id, project.title);
            }}
            className="w-full text-left rounded-2xl bg-slate-900 border border-white/10 overflow-hidden active:scale-[0.98] transition-transform shadow-md"
          >
            <div className="w-full aspect-video bg-slate-950 overflow-hidden">
              <img
                src={project.thumbnail || project.banner}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-semibold text-base text-slate-100 truncate">
                  {project.title}
                </h3>
                {project.liveUrl && (
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                    title="Live"
                  />
                )}
              </div>
              <p className="text-sm text-slate-400 line-clamp-1">{project.description}</p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {project.techStack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-300 border border-violet-500/25 text-[11px] font-mono"
                  >
                    {tech}
                  </span>
                ))}
                {project.techStack.length > 3 && (
                  <span className="text-[11px] text-slate-400 font-mono">
                    +{project.techStack.length - 3}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    );
  }

  if (folderId === 'resume') {
    const resumeFile = RESUME_FILES[0];
    return (
      <div className="p-4 space-y-4 pb-8">
        {/* File Card */}
        <div className="rounded-2xl bg-slate-900 border border-white/10 p-4 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6 text-rose-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold text-sm text-slate-100 truncate">
              {resumeFile.name}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {resumeFile.size} · PDF document
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <a
            href="/assets/resume/Subha_Resume_September_2026.pdf"
            download="Subha_Resume_September_2026.pdf"
            onClick={() => sound.playClick()}
            className="w-full min-h-[48px] rounded-xl bg-violet-600 active:scale-[0.97] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg transition-transform"
          >
            <Download className="w-4 h-4" /> Download resume
          </a>
          <a
            href="/assets/resume/Subha_Resume_September_2026.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound.playClick()}
            className="w-full min-h-[48px] rounded-xl bg-slate-800 border border-slate-700 active:scale-[0.97] text-slate-200 font-medium text-sm flex items-center justify-center gap-2 transition-transform"
          >
            <ExternalLink className="w-4 h-4" /> Open in browser
          </a>
        </div>

        {/* Page 1 Image Preview (never an embedded PDF iframe on mobile) */}
        <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
          <img
            src="/assets/resume/resume-preview.webp"
            alt="Resume page 1 preview"
            width={600}
            height={800}
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    );
  }

  if (folderId === 'photography' || folderId === 'drawings') {
    const items: (PortfolioPhoto | PortfolioDrawing)[] =
      folderId === 'photography' ? portfolioContent.photography : portfolioContent.drawings;

    const activeGalleryItem = galleryIndex !== null ? items[galleryIndex] : null;

    return (
      <>
        <div className="p-4 grid grid-cols-2 gap-3 pb-8">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setGalleryIndex(idx);
                setRotation(0);
                setShowCaption(true);
              }}
              aria-label={item.caption || `${folderId} item ${idx + 1}`}
              className="aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-white/10 active:scale-[0.96] transition-transform"
            >
              <img
                src={item.thumbnail || item.image}
                alt={item.caption || ''}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Full-screen Gallery Viewer: swipe left/right, tap to toggle caption, swipe down to close */}
        {activeGalleryItem && galleryIndex !== null && (
          <div
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between mobile-pt-safe mobile-pb-safe"
            onTouchStart={(e) => {
              touchStartRef.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              if (!touchStartRef.current) return;
              const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
              const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
              touchStartRef.current = null;

              // Swipe down to close
              if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
                sound.playClick();
                setGalleryIndex(null);
                return;
              }
              // Swipe left -> next
              if (dx < -50 && Math.abs(dx) > Math.abs(dy)) {
                sound.playClick();
                setRotation(0);
                setGalleryIndex((galleryIndex + 1) % items.length);
                return;
              }
              // Swipe right -> prev
              if (dx > 50 && Math.abs(dx) > Math.abs(dy)) {
                sound.playClick();
                setRotation(0);
                setGalleryIndex((galleryIndex - 1 + items.length) % items.length);
              }
            }}
          >
            {/* Top Controls */}
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                {galleryIndex + 1} / {items.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setRotation((r) => (r + 90) % 360);
                  }}
                  aria-label="Rotate image"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-900 border border-white/15 flex items-center justify-center text-slate-200 active:scale-[0.95]"
                >
                  <RotateCw className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setGalleryIndex(null);
                  }}
                  aria-label="Close viewer"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-900 border border-white/15 flex items-center justify-center text-slate-200 active:scale-[0.95]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div
              className="flex-1 min-h-0 flex items-center justify-center p-4"
              onClick={() => setShowCaption((prev) => !prev)}
            >
              <img
                src={activeGalleryItem.image}
                alt={activeGalleryItem.caption || ''}
                style={{ transform: `rotate(${rotation}deg)` }}
                className={`rounded-xl object-contain transition-transform duration-200 ${
                  rotation % 180 !== 0 ? 'max-h-[68%] max-w-[68%]' : 'max-h-full max-w-full'
                }`}
              />
            </div>

            {/* Caption */}
            <div className="px-5 pb-5 min-h-[48px] flex items-center justify-center">
              {showCaption && activeGalleryItem.caption && (
                <p className="text-center text-sm text-slate-300">{activeGalleryItem.caption}</p>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  if (folderId === 'achievements') {
    return (
      <>
        <div className="p-4 space-y-2.5 pb-8">
          {portfolioContent.achievements.map((ach) => (
            <button
              key={ach.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedAchievement(ach);
              }}
              className="w-full text-left p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-3.5 active:scale-[0.98] transition-transform min-h-[68px]"
            >
              <img
                src={ach.thumbnail || ach.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-16 h-12 rounded-xl object-cover bg-slate-950 shrink-0"
              />
              <span className="flex-1 text-sm font-medium text-slate-100 line-clamp-2">
                {ach.title}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          ))}
        </div>

        <MobileBottomSheet
          isOpen={Boolean(selectedAchievement)}
          onClose={() => setSelectedAchievement(null)}
          title={selectedAchievement?.title}
        >
          {selectedAchievement && (
            <div className="space-y-4 pt-2">
              <img
                src={selectedAchievement.image}
                alt={selectedAchievement.title}
                className="w-full rounded-xl object-contain max-h-[50dvh] bg-slate-950"
              />
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedAchievement.description}
              </p>
            </div>
          )}
        </MobileBottomSheet>
      </>
    );
  }

  if (folderId === 'education') {
    return (
      <div className="p-4 pb-8">
        <div className="relative pl-5 border-l-2 border-emerald-500/35 space-y-4">
          {educationData.map((edu) => {
            const period = edu.duration || edu.year || '';
            const metric = edu.result || (edu.cgpa ? `CGPA ${edu.cgpa}` : '');
            const heading = edu.degree || (edu.board ? `${edu.board} · ${edu.stage.toLowerCase()}` : edu.stage);
            return (
              <div
                key={edu.id}
                className="relative rounded-2xl bg-slate-900 border border-white/10 p-4 space-y-1.5"
              >
                <span className="absolute -left-[27px] top-5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-emerald-400">{period}</span>
                  {metric && (
                    <span className="text-xs font-semibold text-slate-200 bg-slate-800 px-2 py-0.5 rounded-md">
                      {metric}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-semibold text-base text-white capitalize">{heading}</h3>
                <p className="text-sm text-slate-300">{edu.institution}</p>
                {edu.status && (
                  <p className="text-xs text-emerald-300 pt-0.5 capitalize">{edu.status.toLowerCase()}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (folderId === 'documents') {
    return (
      <div className="p-4 space-y-2.5 pb-8">
        {STATIC_DOCUMENTS.map((doc) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => {
              sound.playClick();
              onPushDoc(doc.id, doc.name);
            }}
            className="w-full text-left px-4 py-3.5 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-3 active:scale-[0.98] transition-transform min-h-[56px]"
          >
            <FileText className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="flex-1 text-sm font-medium text-slate-100 truncate">{doc.name}</span>
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
          </button>
        ))}
      </div>
    );
  }

  if (folderId === 'secret') {
    if (!secretUnlocked) {
      return (
        <MobileSecretUnlocker
          onUnlock={() => {
            setSecretUnlocked(true);
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
          }}
          onMailSubbu={() => {
            window.open(
              'mailto:subhajitpatra1818@gmail.com?subject=Permission%20for%20Secret%20Folder%20Access',
              '_blank'
            );
          }}
          onDonate={() => {
            alert('Thank you for your ₹1 thought! UPI QR donation terminal active in v2.0 ❤️');
          }}
        />
      );
    }

    return (
      <div className="p-4 space-y-3 pb-8">
        <div className="px-4 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-300 flex items-center gap-2">
            <Unlock className="w-4 h-4" /> Archive unlocked
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSecretUnlocked(false);
            }}
            className="text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-slate-800 min-h-[32px]"
          >
            Lock
          </button>
        </div>

        {SECRET_FOLDER_FILES.map((file) => (
          <button
            key={file.id}
            type="button"
            onClick={() => {
              sound.playClick();
              onPushDoc(file.id, file.name);
            }}
            className="w-full text-left px-4 py-3.5 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-3 active:scale-[0.98] transition-transform min-h-[56px]"
          >
            <FileText className="w-5 h-5 text-rose-400 shrink-0" />
            <span className="flex-1 text-sm font-medium text-slate-100 truncate">{file.name}</span>
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
          </button>
        ))}
      </div>
    );
  }

  // ── 4. Root Files Screen ──────────────────────────────────────────────────
  return (
    <div className="p-4 space-y-4 pb-8">
      <h2 className="font-display font-bold text-2xl text-white px-1">Files</h2>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search folders"
          className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-slate-900 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
        />
      </div>

      {/* Folder list */}
      <div className="space-y-2">
        {filteredFolders.map((folder) => {
          const count = getFolderCount(folder.id);
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => {
                sound.playClick();
                onPushFolder(folder.id, folder.name);
              }}
              className="w-full text-left px-4 py-3.5 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-3.5 active:scale-[0.98] transition-transform min-h-[58px]"
            >
              <span className="w-10 h-10 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-center shrink-0">
                {renderFolderIcon(folder.iconName)}
              </span>

              <span className="flex-1 min-w-0 font-display font-medium text-base text-slate-100 truncate">
                {folder.name}
              </span>

              {folder.badge && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold shrink-0 ${
                    folder.id === 'resume'
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      : 'bg-rose-950 text-rose-400 border border-rose-500/40'
                  }`}
                >
                  {folder.badge}
                </span>
              )}

              <span className="text-xs text-slate-500 font-medium shrink-0">{count}</span>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
