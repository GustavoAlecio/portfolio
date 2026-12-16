"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const LANES = ["Você", "Skills", "Engine", "Código"] as const;
const LANE_W = 170;
const HEADER_H = 40;
const ROW_H = 62;
const NODE_W = 140;
const NODE_H = 42;
const VIEW_W = LANE_W * LANES.length;
const VIEW_H = HEADER_H + ROW_H * 8 + 12;

const TIERS = ["haiku", "sonnet", "opus", "fable"] as const;
type Tier = (typeof TIERS)[number];

type NodeId =
  | "specify"
  | "challenge"
  | "plan"
  | "tasks"
  | "tasksCheck"
  | "implement"
  | "g0"
  | "g1"
  | "diag"
  | "verify"
  | "decide"
  | "complete"
  | "prGate"
  | "completeCheck";

const NODES: Record<NodeId, { label: string; lane: number; row: number }> = {
  specify: { label: "/specify", lane: 1, row: 1 },
  challenge: { label: "/challenge-spec", lane: 1, row: 2 },
  plan: { label: "/plan", lane: 1, row: 3 },
  tasks: { label: "/tasks", lane: 1, row: 4 },
  tasksCheck: { label: "tasks-check", lane: 3, row: 4 },
  implement: { label: "/implement", lane: 2, row: 5 },
  g0: { label: "G0", lane: 3, row: 5 },
  diag: { label: "parada dura", lane: 0, row: 5 },
  g1: { label: "G1 revisor", lane: 2, row: 6 },
  verify: { label: "/verify", lane: 2, row: 7 },
  decide: { label: "decide()", lane: 3, row: 7 },
  complete: { label: "/complete", lane: 1, row: 8 },
  prGate: { label: "gate de PR", lane: 0, row: 8 },
  completeCheck: { label: "complete-check", lane: 3, row: 8 },
};

const MAIN_PATH: NodeId[] = [
  "specify",
  "challenge",
  "plan",
  "tasks",
  "tasksCheck",
  "implement",
  "g0",
  "g1",
  "verify",
  "decide",
  "complete",
  "prGate",
  "completeCheck",
];

type Status = "idle" | "active" | "done" | "pass" | "fail" | "ask";

type Step = {
  to: NodeId;
  text: string;
  status?: Status;
  tier?: Tier;
  back?: boolean;
  fast?: boolean;
};

type Scenario = { id: string; label: string; steps: Step[] };

const plan = (fast: boolean): Step[] => [
  { to: "specify", text: "A spec sai com regras e critérios de aceite, ancorada no código.", fast },
  { to: "challenge", status: "pass", text: "Um agente adversário ataca a spec. Ela sobrevive.", fast },
  { to: "plan", status: "pass", text: "Plano e mapa de arquitetura. O gate passa sozinho.", fast },
  { to: "tasks", text: "Tarefas com arquivos, testes, risco e modelo inicial.", fast },
  { to: "tasksCheck", status: "pass", text: "Um script recusa tarefa que o G0 não consegue aprovar.", fast },
];

const close = (fast: boolean): Step[] => [
  { to: "verify", text: "Revisores leem o diff do ciclo. O QA prova cada critério com o app rodando.", fast },
  { to: "decide", status: "pass", text: "decide() devolve verified: a lista de motivos está vazia.", fast },
  { to: "complete", text: "ADRs, lições e roteamento são propostos.", fast },
  { to: "prGate", status: "ask", text: "A primeira pergunta do ciclo: os pontos do diff que valem atenção." },
  { to: "completeCheck", status: "pass", text: "Fecha só com verified para a árvore em disco." },
];

const SCENARIOS: Scenario[] = [
  {
    id: "feliz",
    label: "Caminho feliz",
    steps: [
      ...plan(false),
      { to: "implement", tier: "sonnet", text: "A tarefa começa no menor modelo que o tamanho e o risco permitem." },
      { to: "g0", status: "pass", text: "G0 é script: formato, analyzer e testes. Nenhum modelo no meio." },
      { to: "g1", status: "pass", text: "G1 revisa o diff contra as regras, os ADRs e o plano." },
      ...close(false),
    ],
  },
  {
    id: "escada",
    label: "G0 vermelho",
    steps: [
      ...plan(true),
      { to: "implement", tier: "haiku", text: "Tarefa pequena: começa no haiku." },
      { to: "g0", status: "fail", text: "Teste vermelho. A tentativa está reprovada." },
      { to: "implement", tier: "haiku", back: true, text: "Retry no mesmo tier: mantém o diff e corrige os achados." },
      { to: "g0", status: "fail", text: "Reprovou de novo no haiku." },
      { to: "implement", tier: "sonnet", back: true, text: "Escala: o checkpoint é restaurado e o sonnet começa do zero." },
      { to: "g0", status: "pass", text: "Testes verdes." },
      { to: "g1", status: "pass", text: "G1 aprova. Próxima tarefa." },
      ...close(true),
    ],
  },
  {
    id: "breaker",
    label: "Circuit breaker",
    steps: [
      ...plan(true),
      { to: "implement", tier: "sonnet", text: "Tarefa média: começa no sonnet." },
      { to: "g0", status: "pass", text: "G0 passa." },
      { to: "g1", status: "fail", text: "G1 aponta um achado major numa regra de arquitetura." },
      { to: "implement", tier: "opus", back: true, text: "Depois das tentativas no sonnet, a escada sobe para opus." },
      { to: "g0", status: "pass", text: "G0 passa." },
      { to: "g1", status: "fail", text: "O mesmo achado, no mesmo arquivo, em outro tier." },
      { to: "diag", status: "ask", text: "Circuit breaker: o problema é a spec ou o plano. Três diagnósticos, e a decisão é sua." },
    ],
  },
  {
    id: "verify",
    label: "Verify reprova",
    steps: [
      ...plan(true),
      { to: "implement", tier: "sonnet", text: "Tarefas implementadas.", fast: true },
      { to: "g0", status: "pass", text: "G0 passa.", fast: true },
      { to: "g1", status: "pass", text: "G1 passa.", fast: true },
      { to: "verify", text: "O QA passa critério por critério, com o app rodando." },
      { to: "decide", status: "fail", text: "decide(): CRITERIA_FAILED. Um critério não passou." },
      { to: "implement", tier: "sonnet", back: true, text: "O achado volta para a tarefa que tocou o arquivo, no tier que ela já tinha." },
      { to: "g0", status: "pass", text: "G0 passa." },
      { to: "g1", status: "pass", text: "G1 passa." },
      ...close(false),
    ],
  },
  {
    id: "backtrack",
    label: "Backtrack",
    steps: [
      ...plan(true),
      { to: "implement", tier: "opus", text: "Tarefa grande: começa no opus." },
      { to: "diag", status: "ask", text: "O implementador descobre que o plano é inviável. Parada dura." },
      { to: "plan", status: "pass", back: true, text: "Você aprova a mudança e o plano é refeito." },
      { to: "tasks", text: "As tarefas pendentes são refeitas.", fast: true },
      { to: "tasksCheck", status: "pass", text: "tasks-check passa.", fast: true },
      { to: "implement", tier: "opus", text: "A implementação retoma das tarefas pendentes." },
      { to: "g0", status: "pass", text: "G0 passa.", fast: true },
      { to: "g1", status: "pass", text: "G1 passa.", fast: true },
      ...close(true),
    ],
  },
  {
    id: "pr",
    label: "PR: muda",
    steps: [
      ...plan(true),
      { to: "implement", tier: "sonnet", text: "Tarefas implementadas.", fast: true },
      { to: "g0", status: "pass", text: "G0 passa.", fast: true },
      { to: "g1", status: "pass", text: "G1 passa.", fast: true },
      ...close(true).slice(0, 3),
      { to: "prGate", status: "fail", text: "Você marca um ponto do diff como muda." },
      { to: "implement", tier: "opus", back: true, text: "Ele vira a tarefa P1.1: risco alto, começa no opus." },
      { to: "g0", status: "pass", text: "G0 passa." },
      { to: "g1", status: "pass", text: "G1 passa." },
      { to: "verify", text: "Nova verificação do ciclo." },
      { to: "decide", status: "pass", text: "verified." },
      { to: "complete", text: "Segunda rodada do gate." },
      { to: "prGate", status: "pass", text: "Os pontos agora estão ok." },
      { to: "completeCheck", status: "pass", text: "Ciclo fechado." },
    ],
  },
];

// o português é a fonte; o inglês traduz pela própria frase, para os cenários não duplicarem
const EN: Record<string, string> = {
  Você: "You",
  Código: "Code",
  "parada dura": "hard stop",
  "gate de PR": "PR gate",
  "G1 revisor": "G1 reviewer",
  "Caminho feliz": "Happy path",
  "G0 vermelho": "G0 red",
  "Verify reprova": "Verify fails",
  "PR: muda": "PR: change it",
  "A spec sai com regras e critérios de aceite, ancorada no código.": "The spec comes out with rules and acceptance criteria, grounded in the code.",
  "Um agente adversário ataca a spec. Ela sobrevive.": "An adversarial agent attacks the spec. It survives.",
  "Plano e mapa de arquitetura. O gate passa sozinho.": "Plan and architecture map. The gate passes on its own.",
  "Tarefas com arquivos, testes, risco e modelo inicial.": "Tasks with files, tests, risk and a starting model.",
  "Um script recusa tarefa que o G0 não consegue aprovar.": "A script rejects any task G0 cannot approve.",
  "Revisores leem o diff do ciclo. O QA prova cada critério com o app rodando.": "Reviewers read the cycle's diff. QA proves each criterion with the app running.",
  "decide() devolve verified: a lista de motivos está vazia.": "decide() returns verified: the list of reasons is empty.",
  "ADRs, lições e roteamento são propostos.": "ADRs, lessons and routing are proposed.",
  "A primeira pergunta do ciclo: os pontos do diff que valem atenção.": "The cycle's first question: the points of the diff worth a look.",
  "Fecha só com verified para a árvore em disco.": "It closes only with verified for the tree on disk.",
  "A tarefa começa no menor modelo que o tamanho e o risco permitem.": "The task starts on the smallest model its size and risk allow.",
  "G0 é script: formato, analyzer e testes. Nenhum modelo no meio.": "G0 is a script: format, analyzer and tests. No model in between.",
  "G1 revisa o diff contra as regras, os ADRs e o plano.": "G1 reviews the diff against the rules, the ADRs and the plan.",
  "Tarefa pequena: começa no haiku.": "Small task: starts on haiku.",
  "Teste vermelho. A tentativa está reprovada.": "Red test. The attempt fails.",
  "Retry no mesmo tier: mantém o diff e corrige os achados.": "Retry on the same tier: keep the diff and fix the findings.",
  "Reprovou de novo no haiku.": "Failed again on haiku.",
  "Escala: o checkpoint é restaurado e o sonnet começa do zero.": "Escalate: the checkpoint is restored and sonnet starts from scratch.",
  "Testes verdes.": "Tests green.",
  "G1 aprova. Próxima tarefa.": "G1 approves. Next task.",
  "Tarefa média: começa no sonnet.": "Medium task: starts on sonnet.",
  "G0 passa.": "G0 passes.",
  "G1 aponta um achado major numa regra de arquitetura.": "G1 reports a major finding on an architecture rule.",
  "Depois das tentativas no sonnet, a escada sobe para opus.": "After the attempts on sonnet, the ladder climbs to opus.",
  "O mesmo achado, no mesmo arquivo, em outro tier.": "The same finding, in the same file, on another tier.",
  "Circuit breaker: o problema é a spec ou o plano. Três diagnósticos, e a decisão é sua.": "Circuit breaker: the problem is the spec or the plan. Three diagnoses, and the call is yours.",
  "Tarefas implementadas.": "Tasks implemented.",
  "G1 passa.": "G1 passes.",
  "O QA passa critério por critério, com o app rodando.": "QA goes criterion by criterion, with the app running.",
  "decide(): CRITERIA_FAILED. Um critério não passou.": "decide(): CRITERIA_FAILED. One criterion did not pass.",
  "O achado volta para a tarefa que tocou o arquivo, no tier que ela já tinha.": "The finding goes back to the task that touched the file, on the tier it had reached.",
  "Tarefa grande: começa no opus.": "Large task: starts on opus.",
  "O implementador descobre que o plano é inviável. Parada dura.": "The implementer finds the plan infeasible. Hard stop.",
  "Você aprova a mudança e o plano é refeito.": "You approve the change and the plan is redone.",
  "As tarefas pendentes são refeitas.": "The pending tasks are redone.",
  "tasks-check passa.": "tasks-check passes.",
  "A implementação retoma das tarefas pendentes.": "Implementation resumes from the pending tasks.",
  "Você marca um ponto do diff como muda.": "You mark a point of the diff as change it.",
  "Ele vira a tarefa P1.1: risco alto, começa no opus.": "It becomes task P1.1: high risk, starts on opus.",
  "Nova verificação do ciclo.": "The cycle is verified again.",
  "verified.": "verified.",
  "Segunda rodada do gate.": "Second round of the gate.",
  "Os pontos agora estão ok.": "The points are fine now.",
  "Ciclo fechado.": "Cycle closed.",
  "Escolha um cenário para ver o ciclo andar pela esteira.": "Pick a scenario to watch the cycle move along the pipeline.",
  "Cenários do Fluxo Smart": "Smart Flow scenarios",
  "Esteira do Fluxo Smart em quatro raias: você, skills, engine e código. Specify, challenge-spec, plan e tasks rodam como skills; tasks-check, G0 e decide são código; implement, G1 e verify rodam na engine. O único ponto na raia do desenvolvedor é o gate de pull request, além das paradas duras.":
    "Smart Flow pipeline in four lanes: you, skills, engine and code. Specify, challenge-spec, plan and tasks run as skills; tasks-check, G0 and decide are code; implement, G1 and verify run on the engine. The only point in the developer's lane is the pull request gate, besides the hard stops.",
  passou: "passed",
  "reprovou ou voltou": "failed or went back",
  "decisão sua": "your call",
  "rodar de novo": "run again",
};

type Lang = "pt" | "en";

const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
const DWELL = 1500;
const DWELL_FAST = 420;

function center(id: NodeId) {
  const n = NODES[id];
  return {
    x: n.lane * LANE_W + LANE_W / 2,
    y: HEADER_H + (n.row - 0.5) * ROW_H,
  };
}

// a volta é curva para não se confundir com a ida, que é ortogonal
function edgePath(a: NodeId, b: NodeId, back: boolean) {
  const A = center(a);
  const B = center(b);

  if (back) {
    if (A.y === B.y) {
      const bow = A.y + 54;
      return `M ${A.x} ${A.y} C ${A.x} ${bow}, ${B.x} ${bow}, ${B.x} ${B.y}`;
    }
    const mx = (A.x + B.x) / 2;
    const my = (A.y + B.y) / 2;
    const side = mx >= VIEW_W / 2 ? 1 : -1;
    return `M ${A.x} ${A.y} Q ${mx + side * 90} ${my}, ${B.x} ${B.y}`;
  }

  if (A.y === B.y) {
    const blocked = Object.values(NODES).some((n) => {
      const c = n.lane * LANE_W + LANE_W / 2;
      return (
        HEADER_H + (n.row - 0.5) * ROW_H === A.y &&
        c > Math.min(A.x, B.x) &&
        c < Math.max(A.x, B.x)
      );
    });
    if (!blocked) return `M ${A.x} ${A.y} H ${B.x}`;
    const below = A.y + NODE_H / 2 + 8;
    return `M ${A.x} ${A.y} V ${below} H ${B.x} V ${B.y}`;
  }

  if (A.x === B.x) return `M ${A.x} ${A.y} V ${B.y}`;
  const my = (A.y + B.y) / 2;
  return `M ${A.x} ${A.y} V ${my} H ${B.x} V ${B.y}`;
}

type Trail = { key: string; d: string; back: boolean };

const STATUS_CLASS: Record<Status, string> = {
  idle: "stroke-line-strong fill-recess",
  active: "stroke-cyan fill-cyan-wash",
  done: "stroke-violet-line fill-recess",
  pass: "stroke-lime fill-[color-mix(in_srgb,var(--color-lime)_10%,transparent)]",
  fail: "stroke-rose fill-rose-wash",
  ask: "stroke-yellow fill-yellow-wash",
};

function initialStatuses() {
  return Object.fromEntries(
    Object.keys(NODES).map((k) => [k, "idle"]),
  ) as Record<NodeId, Status>;
}

export function FluxoSmartDiagram({ lang = "pt" }: { lang?: Lang }) {
  const t = useCallback(
    (text: string) => (lang === "en" ? (EN[text] ?? text) : text),
    [lang],
  );
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [statuses, setStatuses] = useState(initialStatuses);
  const [trail, setTrail] = useState<Trail[]>([]);
  const [tier, setTier] = useState<Tier | null>(null);
  const [caption, setCaption] = useState(t("Escolha um cenário para ver o ciclo andar pela esteira."));
  const [stepInfo, setStepInfo] = useState<{ i: number; n: number } | null>(null);
  const [finished, setFinished] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  const runRef = useRef(0);
  const startedRef = useRef(false);

  const run = useCallback(async (id: string) => {
    const scenario = SCENARIOS.find((s) => s.id === id)!;
    const token = ++runRef.current;
    const alive = () => token === runRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    setScenarioId(id);
    setStatuses(initialStatuses());
    setTrail([]);
    setTier(null);
    setFinished(false);

    const dot = dotRef.current!;
    const measure = measureRef.current!;
    dot.getAnimations().forEach((a) => a.cancel());

    let current: NodeId | null = null;
    for (const [i, step] of scenario.steps.entries()) {
      if (!alive()) return;
      setStepInfo({ i: i + 1, n: scenario.steps.length });

      if (current && current !== step.to) {
        const d = edgePath(current, step.to, !!step.back);
        setTrail((t) => [...t, { key: `${i}`, d, back: !!step.back }]);
        measure.setAttribute("d", d);
        const len = measure.getTotalLength();
        const frames = Array.from({ length: 25 }, (_, k) => {
          const p = measure.getPointAtLength((len * k) / 24);
          return { transform: `translate(${p.x}px, ${p.y}px)` };
        });
        const duration = reduce ? 0 : Math.min(900, Math.max(380, len * 2.2)) * (step.fast ? 0.6 : 1);
        await dot
          .animate(frames, { duration, easing: EASE_IN_OUT, fill: "forwards" })
          .finished.catch(() => {});
      } else {
        const c = center(step.to);
        dot.animate(
          [
            { transform: `translate(${c.x}px, ${c.y}px)`, opacity: 0 },
            { transform: `translate(${c.x}px, ${c.y}px)`, opacity: 1 },
          ],
          { duration: 200, easing: "ease-out", fill: "forwards" },
        );
      }
      if (!alive()) return;

      const prev = current;
      setStatuses((s) => {
        const next = { ...s };
        if (prev && prev !== step.to && next[prev] === "active") next[prev] = "done";
        next[step.to] = step.status ?? "active";
        return next;
      });
      if (step.tier) setTier(step.tier);
      setCaption(t(step.text));
      current = step.to;

      await sleep(step.fast ? DWELL_FAST : DWELL);
    }
    if (alive()) setFinished(true);
  }, [t]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          run(SCENARIOS[0].id);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      runRef.current++;
    };
  }, [run]);

  const tierIndex = tier ? TIERS.indexOf(tier) : -1;

  return (
    <figure ref={rootRef} className="my-10 grid gap-4">
      <div
        role="group"
        aria-label={t("Cenários do Fluxo Smart")}
        className="flex flex-wrap gap-2"
      >
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === scenarioId}
            onClick={() => {
              startedRef.current = true;
              run(s.id);
            }}
            className={cn(
              "border px-3 py-1.5 font-mono text-[12.5px] transition-[color,border-color,background-color] duration-150 ease-[ease]",
              s.id === scenarioId
                ? "border-cyan bg-cyan-wash text-fg"
                : "border-line-strong text-fg-3 hover:border-cyan-line hover:text-fg-2",
            )}
          >
            {t(s.label)}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto border border-line-strong bg-recess">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block w-full min-w-[560px]"
          role="img"
          aria-label={t("Esteira do Fluxo Smart em quatro raias: você, skills, engine e código. Specify, challenge-spec, plan e tasks rodam como skills; tasks-check, G0 e decide são código; implement, G1 e verify rodam na engine. O único ponto na raia do desenvolvedor é o gate de pull request, além das paradas duras.")}
        >
          {LANES.map((lane, i) => (
            <g key={lane}>
              <rect
                x={i * LANE_W}
                y={0}
                width={LANE_W}
                height={VIEW_H}
                className={i === 0 ? "fill-[color-mix(in_srgb,var(--color-yellow)_4%,transparent)]" : i % 2 ? "fill-surface/40" : "fill-transparent"}
              />
              {i > 0 ? (
                <line
                  x1={i * LANE_W}
                  x2={i * LANE_W}
                  y1={0}
                  y2={VIEW_H}
                  className="stroke-line-strong"
                  strokeDasharray="3 4"
                />
              ) : null}
              <text
                x={i * LANE_W + LANE_W / 2}
                y={25}
                textAnchor="middle"
                className={cn("font-mono text-[12px] uppercase tracking-[0.08em]", i === 0 ? "fill-yellow" : "fill-fg-3")}
              >
                {t(lane)}
              </text>
            </g>
          ))}

          {MAIN_PATH.slice(1).map((to, i) => (
            <path
              key={to}
              d={edgePath(MAIN_PATH[i], to, false)}
              fill="none"
              className="stroke-line-strong"
              strokeWidth={1.2}
            />
          ))}

          {trail.map((t) => (
            <path
              key={t.key}
              d={t.d}
              fill="none"
              strokeWidth={t.back ? 1.6 : 1.8}
              strokeDasharray={t.back ? "5 4" : undefined}
              className={cn("fx-trail", t.back ? "stroke-rose" : "stroke-cyan-line")}
            />
          ))}

          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const c = center(id);
            const tall = id === "implement";
            const h = tall ? NODE_H + 14 : NODE_H;
            return (
              <g key={id}>
                <rect
                  x={c.x - NODE_W / 2}
                  y={c.y - h / 2}
                  width={NODE_W}
                  height={h}
                  className="fill-recess"
                />
                <rect
                  x={c.x - NODE_W / 2}
                  y={c.y - h / 2}
                  width={NODE_W}
                  height={h}
                  strokeWidth={1.3}
                  className={cn(
                    "transition-[fill,stroke] duration-200 ease-[ease]",
                    STATUS_CLASS[statuses[id]],
                  )}
                />
                {tall
                  ? TIERS.map((t, k) => (
                      <g key={t}>
                        <rect
                          x={c.x - 58 + k * 30}
                          y={c.y + 6}
                          width={26}
                          height={14}
                          strokeWidth={1}
                          className={cn(
                            "transition-[fill,stroke] duration-200 ease-[ease]",
                            k === tierIndex
                              ? "fill-cyan-wash stroke-cyan"
                              : k < tierIndex
                                ? "fill-transparent stroke-violet-line"
                                : "fill-transparent stroke-line-strong",
                          )}
                        />
                        <text
                          x={c.x - 45 + k * 30}
                          y={c.y + 16.5}
                          textAnchor="middle"
                          className={cn(
                            "font-mono text-[9.5px]",
                            k === tierIndex ? "fill-cyan" : "fill-fg-3",
                          )}
                        >
                          {t.slice(0, 3)}
                        </text>
                      </g>
                    ))
                  : null}
              </g>
            );
          })}

          <path ref={measureRef} d="M 0 0" fill="none" stroke="none" />
          <g ref={dotRef} style={{ opacity: 0 }}>
            <circle r={6} className="fill-cyan fx-dot" />
          </g>

          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const c = center(id);
            return (
              <text
                key={id}
                x={c.x}
                y={id === "implement" ? c.y - 6 : c.y + 4.5}
                textAnchor="middle"
                className="pointer-events-none fill-fg font-mono text-[13px] [paint-order:stroke] stroke-recess stroke-[3px]"
              >
                {t(NODES[id].label)}
              </text>
            );
          })}
        </svg>
      </div>

      <figcaption className="grid gap-2">
        <p
          aria-live="polite"
          className="m-0 min-h-[3.2em] text-[15px] leading-[1.6] text-fg-2"
        >
          {stepInfo ? (
            <span className="label mr-2 text-[16px]">
              {String(stepInfo.i).padStart(2, "0")}/{String(stepInfo.n).padStart(2, "0")}
            </span>
          ) : null}
          {caption}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-fg-3">
          <Legend className="border-lime" label={t("passou")} />
          <Legend className="border-rose" label={t("reprovou ou voltou")} />
          <Legend className="border-yellow bg-yellow-wash" label={t("decisão sua")} />
          {finished ? (
            <button
              type="button"
              onClick={() => run(scenarioId)}
              className="ml-auto font-mono text-[12.5px] text-cyan underline-offset-4 hover:underline"
            >
              {t("rodar de novo")}
            </button>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn("inline-block size-3 border", className)} />
      {label}
    </span>
  );
}
