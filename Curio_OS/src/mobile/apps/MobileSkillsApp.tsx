import React from 'react';
import { skillsData } from '../../data/skillsData';
import { Code2, Layers, Database, Wrench } from 'lucide-react';

const CATEGORIES = [
  { id: 'languages', title: 'Languages', icon: Code2, skills: skillsData.languages },
  {
    id: 'frameworks',
    title: 'Frameworks & Libraries',
    icon: Layers,
    skills: skillsData.frameworksAndLibraries,
  },
  {
    id: 'backend',
    title: 'Backend & Databases',
    icon: Database,
    skills: skillsData.backendAndDatabases,
  },
  { id: 'tools', title: 'Tools & Platforms', icon: Wrench, skills: skillsData.toolsAndPlatforms },
];

export const MobileSkillsApp: React.FC = () => {
  return (
    <div className="p-4 space-y-3.5 pb-8">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        return (
          <section
            key={cat.id}
            className="rounded-2xl bg-slate-900 border border-white/10 p-4 space-y-3"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Icon className="w-4 h-4" />
              </span>
              <h2 className="font-display font-semibold text-base text-white">{cat.title}</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {cat.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
