import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, CheckCircle2, Code2, Send, Sparkles } from 'lucide-react';
import './style.css';
import './rich.css';

const A = 'http://localhost:8000/api';

type E = { title: string; code: string; expected_output: string; result_explanation: string; line_by_line: string };
type Q = { question: string; answer: string; explanation?: string };
type CE = { error: string; reason: string; fix: string };
type KT = { term: string; definition: string };
type REF = { source: string; chapter: string; url: string };
type FR = { title: string; url: string; why: string };
type C = {
  name: string;
  explanation: string;
  analogy: string;
  real_application: string;
  math?: string;
  tools?: string[];
  code_examples?: E[];
};
type D = {
  day: number;
  title: string;
  phase?: string;
  goal?: string;
  learning_time?: string;
  learning_objectives?: string[];
  time_allocation?: { part: string; minutes: number }[];
  introduction?: string;
  concepts?: C[];
  math?: string;
  tools?: string[];
  code_examples?: E[];
  practice?: string;
  quiz?: Q[];
  common_errors?: CE[];
  challenge?: string;
  summary?: string;
  key_terms?: KT[];
  references?: REF[];
  further_reading?: FR[];
  points?: any[];
};
type H = { completed: number; percent: number; level: string; progress: { day: number; status: string }[] };

function RichText({ text }: { text?: string }) {
  if (!text) return null;
  const blocks = text.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return (
    <div className="rich-text">
      {blocks.map((block, i) => {
        const m = block.match(/^【(.+?)】$/);
        if (m) return <h4 key={i} className="subhead">{m[1]}</h4>;
        return <p key={i} className="long-text">{block}</p>;
      })}
    </div>
  );
}

function ExperimentLab({ e, day }: { e: E; day: number }) {
  const [code, setCode] = useState(e.code);
  const [out, setOut] = useState('');
  const run = async () => {
    setOut('运行中…');
    const r = await fetch(A + '/run-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    }).then(x => x.json());
    const t = r.error
      ? `错误：${r.error}\n解释：${r.explanation}`
      : `输出：${r.output}\n\n${r.explanation}`;
    setOut(t);
    await fetch(A + '/experiments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, code, output: t, success: !r.error })
    });
  };
  return (
    <div className="sub-lab">
      <h3><Code2 /> {e.title}</h3>
      <RichText text={e.line_by_line} />
      <p className="pre-line"><b>预期结果：</b>{e.expected_output}</p>
      <p>{e.result_explanation}</p>
      <textarea value={code} onChange={ev => setCode(ev.target.value)} />
      <button onClick={run}>运行代码并记录结果</button>
      <pre>{out || '输出会显示在这里。'}</pre>
    </div>
  );
}

function QuizItem({ q, day }: { q: Q; day: number }) {
  const [reply, setReply] = useState('');
  const [fb, setFb] = useState('');
  const check = async () => {
    const ok = reply.trim().includes(q.answer.slice(0, 6));
    setFb(ok ? '回答方向正确。请用自己的话再复述一次。' : `参考答案：${q.answer}${q.explanation ? `；${q.explanation}` : ''}`);
    if (!ok) {
      await fetch(A + '/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day, question: q.question, user_answer: reply, correct_answer: q.answer })
      });
    }
  };
  return (
    <div className="quiz-item">
      <p><b>{q.question}</b></p>
      <textarea className="short" value={reply} onChange={ev => setReply(ev.target.value)} placeholder="用自己的话回答；未通过会进入错题记录" />
      <button onClick={check}>检查并记录</button>
      {fb && <p className="feedback">{fb}</p>}
    </div>
  );
}

function App() {
  const [days, setDays] = useState<D[]>([]);
  const [dash, setDash] = useState<H | null>(null);
  const [day, setDay] = useState<D | null>(null);
  const [code, setCode] = useState('print("Hello, AI")');
  const [out, setOut] = useState('');
  const [q, setQ] = useState('');
  const [ans, setAns] = useState('');
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{ id: number; content: string }[]>([]);
  const [records, setRecords] = useState(0);

  const load = async () => {
    const [c, h] = await Promise.all([
      fetch(A + '/courses').then(x => x.json()),
      fetch(A + '/dashboard').then(x => x.json())
    ]);
    setDays(c.days);
    setDash(h);
    setDay(x => x || c.days[0]);
  };

  useEffect(() => {
    load().catch(() => setOut('无法连接后端。请确认 http://localhost:8000 正在运行。'));
  }, []);

  useEffect(() => {
    if (!day) return;
    const hasConceptLabs = !!day.concepts?.some(c => c.code_examples?.length);
    setCode(hasConceptLabs ? 'print("Hello, AI")' : day.code_examples?.[0]?.code || day.points?.[0]?.code || 'print("Hello, AI")');
    setOut('');
    setAns('');
    setNote('');
    Promise.all([
      fetch(`${A}/notes/${day.day}`).then(x => x.json()),
      fetch(`${A}/experiments/${day.day}`).then(x => x.json())
    ]).then(([n, r]) => {
      setNotes(n);
      setRecords(r.length);
    }).catch(() => {});
  }, [day?.day]);

  const complete = async () => {
    if (!day) return;
    await fetch(`${A}/progress/${day.day}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed', score: 100 })
    });
    load();
  };

  const run = async () => {
    if (!day) return;
    setOut('运行中…');
    const r = await fetch(A + '/run-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    }).then(x => x.json());
    const t = r.error
      ? `错误：${r.error}\n解释：${r.explanation}`
      : `输出：${r.output}\n\n${r.explanation}`;
    setOut(t);
    await fetch(A + '/experiments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day: day.day, code, output: t, success: !r.error })
    });
    setRecords(x => x + 1);
  };

  const save = async () => {
    if (!day || !note.trim()) return;
    await fetch(A + '/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day: day.day, content: note })
    });
    setNotes(x => [{ id: Date.now(), content: note }, ...x]);
    setNote('');
  };

  const ask = async () => {
    const r = await fetch(A + '/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, context: day?.title || '' })
    }).then(x => x.json());
    setAns(r.answer);
  };

  if (!dash || !day) return <main className="loading">正在加载你的 AI 学习空间…</main>;

  const rich = !!day.introduction;
  const old = day.points?.[0];
  const pct = dash.progress.find(x => x.day === day.day)?.status === 'completed' ? 100 : 25;
  const hasConceptLabs = !!day.concepts?.some(c => c.code_examples?.length);

  return (
    <main>
      <aside>
        <div className="brand"><Sparkles /> AI 学习实验室</div>
        <p className="muted">30 天，从理解到训练模型</p>
        <nav>
          {days.map(x => (
            <button key={x.day} onClick={() => setDay(x)} className={x.day === day.day ? 'active' : ''}>
              <span>第 {x.day} 天</span>
              <small>{x.title}</small>
            </button>
          ))}
        </nav>
      </aside>
      <section className="content">
        <header>
          <div>
            <span className="eyebrow">{day.phase || '系统课程'} · DAY {day.day} · {day.learning_time || '约 2 小时'}</span>
            <h1>{day.title}</h1>
            <p>{day.goal || day.learning_objectives?.join(' · ')}</p>
            <div className="lesson-progress"><span style={{ width: `${pct}%` }} /></div>
            <small>本课学习进度 {pct}%</small>
          </div>
          <button className="complete" onClick={complete}><CheckCircle2 /> 我理解了 / 完成本课</button>
        </header>
        <div className="cards">
          <article><BookOpen /><span>当前进度</span><strong>{dash.percent}%</strong><small>已完成 {dash.completed}/30 天</small></article>
          <article><Sparkles /><span>学习等级</span><strong>{dash.level}</strong><small>坚持每天一点点</small></article>
          <article><Code2 /><span>实验记录</span><strong>{records} 条</strong><small>运行结果已保存在本地</small></article>
        </div>
        {rich ? (
          <>
            <article className="lesson">
              <h2>本课导读</h2>
              <RichText text={day.introduction} />
              <h3>学习目标</h3>
              <ul>{day.learning_objectives?.map(x => <li key={x}>{x}</li>)}</ul>
              {day.time_allocation?.length ? (
                <>
                  <h3>时间分配（{day.time_allocation.reduce((s, t) => s + t.minutes, 0)} 分钟）</h3>
                  <ul>{day.time_allocation.map((t, i) => <li key={i}>{t.part}：{t.minutes} 分钟</li>)}</ul>
                </>
              ) : null}
            </article>
            {day.concepts?.map(c => (
              <article className="lesson" key={c.name}>
                <h2>{c.name}</h2>
                <h3>专业概念</h3>
                <RichText text={c.explanation} />
                <div className="explain">
                  <div><h3>生活类比</h3><RichText text={c.analogy} /></div>
                  <div><h3>真实 AI 应用</h3><RichText text={c.real_application} /></div>
                  <div><h3>先直觉，后数学</h3><RichText text={c.math || day.math} /></div>
                  <div>
                    <h3>工具教学</h3>
                    {c.tools?.length || day.tools?.length ? (
                      <ul>{(c.tools || day.tools || []).map(t => <li key={t}>{t}</li>)}</ul>
                    ) : <p>本课暂无工具清单</p>}
                  </div>
                </div>
                {c.code_examples?.map(e => <ExperimentLab key={e.title} e={e} day={day.day} />)}
              </article>
            ))}
          </>
        ) : (
          <article className="lesson">
            <h2>{old?.name}</h2>
            <div className="explain">
              <div><h3>直觉</h3><p>{old?.simple}</p></div>
              <div><h3>类比</h3><p>{old?.analogy}</p></div>
              <div><h3>专业解释</h3><p>{old?.professional}</p></div>
              <div><h3>数学</h3><code>{old?.math}</code></div>
            </div>
          </article>
        )}
        <div className="workspace">
          <article>
            <h2><Code2 /> {hasConceptLabs ? '自由实验' : `代码实验：${day.code_examples?.[0]?.title || '自由实验'}`}</h2>
            {!hasConceptLabs && day.code_examples?.[0] && (
              <>
                <RichText text={day.code_examples[0].line_by_line} />
                <p className="pre-line"><b>预期结果：</b>{day.code_examples[0].expected_output}</p>
                <p>{day.code_examples[0].result_explanation}</p>
              </>
            )}
            <textarea value={code} onChange={ev => setCode(ev.target.value)} />
            <button onClick={run}>运行代码并记录结果</button>
            <pre>{out || '输出会显示在这里。'}</pre>
          </article>
          <article className="tutor">
            <h2><Sparkles /> 导师与学习笔记</h2>
            <textarea className="short" placeholder="写下你的理解、疑问或下一步计划…" value={note} onChange={ev => setNote(ev.target.value)} />
            <button onClick={save}>保存学习笔记</button>
            {notes.slice(0, 2).map(x => <p className="note" key={x.id}>{x.content}</p>)}
            <textarea className="short" placeholder="例如：为什么梯度要取反方向？" value={q} onChange={ev => setQ(ev.target.value)} />
            <button onClick={ask}><Send /> 问导师</button>
            <pre>{ans || '默认模拟导师已就绪。'}</pre>
          </article>
        </div>
        {rich && (
          <article className="lesson">
            <h2>实践任务、知识检测与挑战</h2>
            <h3>动手实践</h3>
            <RichText text={day.practice} />
            <h3>知识检测</h3>
            {day.quiz?.map((qz, i) => <QuizItem key={i} q={qz} day={day.day} />)}
            <h3>常见错误分析</h3>
            {day.common_errors?.map(e => <p key={e.error}><b>{e.error}</b>：{e.reason} 修复：{e.fix}</p>)}
            <h3>课后挑战</h3>
            <RichText text={day.challenge} />
            {day.summary ? (<><h3>今日小结</h3><RichText text={day.summary} /></>) : null}
            {day.key_terms?.length ? (
              <><h3>术语表</h3><ul>{day.key_terms.map(t => <li key={t.term}><b>{t.term}</b>：{t.definition}</li>)}</ul></>
            ) : null}
            {day.references?.length ? (
              <><h3>参考资料</h3><ul>{day.references.map((r, i) => <li key={i}>{r.source}（{r.chapter}） <a href={r.url} target="_blank" rel="noreferrer">{r.url}</a></li>)}</ul></>
            ) : null}
            {day.further_reading?.length ? (
              <><h3>延伸阅读</h3><ul>{day.further_reading.map((f, i) => <li key={i}><a href={f.url} target="_blank" rel="noreferrer">{f.title}</a>：{f.why}</li>)}</ul></>
            ) : null}
          </article>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
