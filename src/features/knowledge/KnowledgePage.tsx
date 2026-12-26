import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  AudioWaveform,
  BarChart3,
  BookOpen,
  Box,
  Cable,
  CheckCircle2,
  Clock,
  Compass,
  Gauge,
  GitCompare,
  Mic,
  Radio,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Speaker,
  TrendingUp,
  Waves,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Page,
  PageHeader,
  Panel,
  SearchInput,
  Tabs,
  stagger,
} from '@/components/ui';
import {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_TOPICS,
  type KnowledgeCategory,
  type KnowledgeIconName,
} from '@/data/knowledge';
import { useLocalState } from '@/lib/hooks';
import { cn, matchesQuery } from '@/lib/utils';
import { SignalGeneratorPanel } from './components/SignalGeneratorPanel';
import { KnowledgeDiagram } from './diagrams/KnowledgeDiagrams';

const TOPIC_ICONS: Record<KnowledgeIconName, LucideIcon> = {
  Gauge,
  BarChart3,
  Workflow,
  Radio,
  Waves,
  GitCompare,
  Shield,
  Cable,
  Zap,
  Box,
  Speaker,
  AudioLines,
  SlidersHorizontal,
  AudioWaveform,
  Sparkles,
  Activity,
  TrendingUp,
  Compass,
  Mic,
};

export default function KnowledgePage() {
  const { topicId } = useParams<{ topicId?: string }>();
  const [category, setCategory] = useState<'All' | KnowledgeCategory>('All');
  const [query, setQuery] = useState('');
  const [readIds, setReadIds] = useLocalState<string[]>('knowledge-read-topics', []);

  const filtered = useMemo(() => {
    return KNOWLEDGE_TOPICS.filter((t) => (category === 'All' ? true : t.category === category)).filter((t) =>
      matchesQuery(`${t.title} ${t.summary} ${t.category} ${t.keywords.join(' ')}`, query),
    );
  }, [category, query]);

  // Detail View when /knowledge/:topicId is matched
  if (topicId) {
    const topic = KNOWLEDGE_TOPICS.find((t) => t.id === topicId);
    if (!topic) {
      return (
        <Page>
          <EmptyState
            icon={Compass}
            title="Topic not found"
            description={`No knowledge article matches "${topicId}".`}
            action={
              <Link to="/knowledge">
                <Button variant="primary">Back to Knowledge Centre</Button>
              </Link>
            }
            className="mt-16"
          />
        </Page>
      );
    }

    const idx = KNOWLEDGE_TOPICS.findIndex((t) => t.id === topic.id);
    const prev = idx > 0 ? KNOWLEDGE_TOPICS[idx - 1] : null;
    const next = idx < KNOWLEDGE_TOPICS.length - 1 ? KNOWLEDGE_TOPICS[idx + 1] : null;
    const Icon = TOPIC_ICONS[topic.icon];
    const isRead = readIds.includes(topic.id);

    const toggleRead = () => {
      setReadIds((prevIds) =>
        prevIds.includes(topic.id) ? prevIds.filter((x) => x !== topic.id) : [...prevIds, topic.id],
      );
    };

    return (
      <Page>
        <PageHeader
          eyebrow={`${topic.category} · ${topic.difficulty} · ${topic.readMinutes} min read`}
          title={topic.title}
          subtitle={topic.summary}
          icon={Icon}
          image="knowledge"
          actions={
            <div className="flex flex-wrap gap-2">
              <Link to="/knowledge">
                <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
                  All 19 Topics
                </Button>
              </Link>
              <Button
                variant={isRead ? 'amber' : 'primary'}
                icon={<CheckCircle2 className="h-4 w-4" />}
                onClick={toggleRead}
              >
                {isRead ? 'Completed' : 'Mark as Read'}
              </Button>
            </div>
          }
        />

        <div className="space-y-6">
          {/* Interactive Diagram */}
          <Panel title="Interactive Technical Diagram" subtitle={topic.diagramCaption} accent="accent" screws>
            <KnowledgeDiagram id={topic.diagram} />
          </Panel>

          {/* Optional Live Web Audio Signal Generator for Pink/White Noise & RTA topics */}
          {topic.hasSignalGenerator && (
            <SignalGeneratorPanel defaultMode={topic.id === 'white-noise' ? 'white' : 'pink'} />
          )}

          {/* Simple Plain-English Explanation + Key Takeaways */}
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <Panel title="Plain-English Engineering Explanation" icon={BookOpen} accent="accent">
              <div className="space-y-3 text-sm leading-relaxed text-muted">
                {topic.simpleExplanation.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Panel>

            <Panel title="Key Takeaways" accent="led">
              <ul className="space-y-2.5 text-xs leading-relaxed text-fg">
                {topic.keyPoints.map((kp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-led" />
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          {/* Practical Live Example & Step-by-Step How-To */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Practical Live Sound Scenario" subtitle={topic.practicalExample.scenario} accent="amber">
              <p className="text-sm leading-relaxed text-muted">{topic.practicalExample.walkthrough}</p>
              {topic.practicalExample.m32Tip && (
                <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs text-fg">
                  <strong className="text-accent">Midas M32 Tip:</strong> {topic.practicalExample.m32Tip}
                </div>
              )}
            </Panel>

            {topic.howTo && (
              <Panel title={topic.howTo.title} accent="violet">
                <ol className="space-y-2 text-xs leading-relaxed text-muted">
                  {topic.howTo.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="lcd grid h-5 w-5 shrink-0 place-items-center text-[10px] font-bold">
                        {i + 1}
                      </span>
                      <span className="text-fg">{step}</span>
                    </li>
                  ))}
                </ol>
              </Panel>
            )}
          </div>

          {/* Common Mistakes */}
          <Panel title="Common Field Mistakes & Fixes" accent="danger">
            <div className="grid gap-4 md:grid-cols-2">
              {topic.commonMistakes.map((m, i) => (
                <div key={i} className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-xs">
                  <p className="flex items-start gap-2 font-display text-base font-bold text-fg">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                    {m.mistake}
                  </p>
                  <p className="mt-2 text-muted">
                    <strong className="text-led">Fix:</strong> {m.fix}
                  </p>
                </div>
              ))}
            </div>
          </Panel>

          {/* Related Topics */}
          {topic.relatedTopics.length > 0 && (
            <Panel title="Related Knowledge Topics" accent="accent">
              <div className="flex flex-wrap gap-2">
                {topic.relatedTopics.map((rid) => {
                  const rel = KNOWLEDGE_TOPICS.find((x) => x.id === rid);
                  if (!rel) return null;
                  return (
                    <Link key={rid} to={`/knowledge/${rid}`}>
                      <Button size="sm" variant="secondary" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                        {rel.title}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            </Panel>
          )}

          {/* Prev / Next */}
          <div className="flex flex-wrap justify-between gap-3 pt-2">
            {prev ? (
              <Link to={`/knowledge/${prev.id}`}>
                <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
                  {prev.title}
                </Button>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to={`/knowledge/${next.id}`}>
                <Button variant="secondary" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {next.title}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Page>
    );
  }

  // Library Index View (/knowledge)
  return (
    <Page>
      <PageHeader
        eyebrow="Live Audio Reference & Signal Generator"
        title="Audio Engineering Knowledge Centre"
        subtitle="19 illustrated guides covering gain staging, headroom, signal flow, feedback, phase vs polarity, balanced lines, XLR/TRS, +48V, DI boxes, speakers, subs, crossovers, pink/white noise, RTA & Smaart concepts."
        icon={BookOpen}
        image="knowledge"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Badge tone="led" dot>
            {readIds.length} / {KNOWLEDGE_TOPICS.length} Topics Completed
          </Badge>
          <span className="text-slate-300">Includes interactive phase/gain diagrams & Web Audio test generator</span>
        </div>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs<'All' | KnowledgeCategory>
          layoutId="knowledge-cat-tabs"
          value={category}
          onChange={setCategory}
          tabs={[
            { value: 'All', label: 'All Topics', count: KNOWLEDGE_TOPICS.length },
            ...KNOWLEDGE_CATEGORIES.map((c) => ({
              value: c,
              label: c,
              count: KNOWLEDGE_TOPICS.filter((t) => t.category === c).length,
            })),
          ]}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search phase, phantom, DI, Smaart, subs…"
          className="w-full sm:w-80"
        />
      </div>

      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {filtered.map((t) => {
          const Icon = TOPIC_ICONS[t.icon];
          const done = readIds.includes(t.id);
          return (
            <motion.div key={t.id} variants={stagger.item} whileHover={{ y: -4 }}>
              <Link
                to={`/knowledge/${t.id}`}
                className={cn(
                  'panel group flex h-full flex-col justify-between p-5 transition hover:border-accent/60',
                  done && 'border-led/40',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      {done && <Badge tone="led">Read</Badge>}
                      <Badge tone="neutral">{t.difficulty}</Badge>
                    </div>
                  </div>
                  <p className="label-caps mt-3">{t.category}</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-fg group-hover:text-accent">
                    {t.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">{t.summary}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3 text-xs">
                  <span className="flex items-center gap-1 text-subtle">
                    <Clock className="h-3.5 w-3.5" /> {t.readMinutes} min · Diagram
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-accent">
                    Study <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="mt-8">
        <SignalGeneratorPanel defaultMode="pink" />
      </div>
    </Page>
  );
}
