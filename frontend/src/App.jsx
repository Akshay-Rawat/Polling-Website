import { useEffect, useMemo, useState } from 'react'

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000'

function cx(...classes) {
  return classes.filter(Boolean).join(' ')
}

function FieldLabel({ children }) {
  return (
    <div className="text-sm font-medium text-slate-200/90">{children}</div>
  )
}

function Card({ className, children }) {
  return (
    <div
      className={cx(
        'rounded-2xl border border-white/10 bg-white/5 shadow-[0_18px_60px_-40px_rgba(0,0,0,0.7)] backdrop-blur',
        className
      )}
    >
      {children}
    </div>
  )
}

function App() {
  const [tab, setTab] = useState('polls') // 'polls' | 'create'
  const [polls, setPolls] = useState([])
  const [selectedPollId, setSelectedPollId] = useState(null)
  const [selectedPoll, setSelectedPoll] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const selected = useMemo(() => {
    if (!selectedPollId) return null
    return polls.find((p) => p._id === selectedPollId) || null
  }, [polls, selectedPollId])

  async function api(path, opts) {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    })

    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const message =
        data?.message || data?.error || `Request failed (${res.status})`
      const err = new Error(message)
      err.status = res.status
      err.data = data
      throw err
    }
    return data
  }

  async function refreshPolls() {
    setError('')
    setLoading(true)
    try {
      const data = await api('/polls')
      setPolls(data.polls)
      if (selectedPollId && !data.polls.some((p) => p._id === selectedPollId)) {
        setSelectedPollId(null)
        setSelectedPoll(null)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadPoll(id) {
    setError('')
    setSelectedPoll(null)
    try {
      const data = await api(`/polls/${id}`)
      setSelectedPoll(data.poll)
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    refreshPolls()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!selectedPollId) return
    loadPoll(selectedPollId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPollId])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(t)
  }, [toast])

  async function handleVote(optionIndex) {
    if (!selectedPollId) return
    setError('')
    try {
      await api(`/polls/${selectedPollId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionIndex }),
      })
      setToast('Vote counted')
      await loadPoll(selectedPollId)
      await refreshPolls()
    } catch (e) {
      if (e.status === 409) {
        setError('You already voted on this poll from this IP.')
        return
      }
      setError(e.message)
    }
  }

  async function handleCreate({ question, options }) {
    setError('')
    try {
      const data = await api('/polls', {
        method: 'POST',
        body: JSON.stringify({ question, options }),
      })
      setToast('Poll created')
      setTab('polls')
      await refreshPolls()
      setSelectedPollId(data.poll._id)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-slate-950/60 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <div className="text-lg font-semibold tracking-tight">
              Polling (MERN)
            </div>
            <div className="text-xs text-slate-300/70">
              API: <span className="font-mono">{API_BASE}</span>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <button
              className={cx(
                'rounded-xl px-3 py-2 text-sm font-medium transition',
                tab === 'polls'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-200/80 hover:bg-white/5 hover:text-white'
              )}
              onClick={() => setTab('polls')}
            >
              Polls
            </button>
            <button
              className={cx(
                'rounded-xl px-3 py-2 text-sm font-medium transition',
                tab === 'create'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-200/80 hover:bg-white/5 hover:text-white'
              )}
              onClick={() => setTab('create')}
            >
              Create
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        {toast ? (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {toast}
          </div>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          <Card className="md:col-span-2">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="text-sm font-semibold text-slate-100">All polls</div>
              <button
                onClick={refreshPolls}
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-200/80 hover:bg-white/5 hover:text-white"
              >
                Refresh
              </button>
            </div>

            <div className="p-2">
              {loading ? (
                <div className="p-4 text-sm text-slate-300/80">Loading…</div>
              ) : null}

              {!loading && polls.length === 0 ? (
                <div className="p-4 text-sm text-slate-300/80">
                  No polls yet. Create one.
                </div>
              ) : null}

              <div className="flex flex-col gap-1">
                {polls.map((p) => (
                  <button
                    key={p._id}
                    onClick={() => {
                      setTab('polls')
                      setSelectedPollId(p._id)
                    }}
                    className={cx(
                      'rounded-xl border px-3 py-2 text-left transition',
                      p._id === selectedPollId
                        ? 'border-white/20 bg-white/10'
                        : 'border-white/10 bg-white/0 hover:bg-white/5'
                    )}
                  >
                    <div className="text-sm font-medium text-slate-100">
                      {p.question}
                    </div>
                    <div className="mt-1 text-xs text-slate-300/70">
                      {p.options?.length || 0} options ·{' '}
                      {p.totalVotes ?? 0} votes
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <div className="md:col-span-3">
            {tab === 'create' ? (
              <CreatePoll onCreate={handleCreate} />
            ) : (
              <PollDetails
                poll={selectedPoll}
                fallbackQuestion={selected?.question}
                onVote={handleVote}
              />
            )}
          </div>
        </div>

        <div className="mt-6 text-xs text-slate-400/70">
          Tip: open Swagger at{' '}
          <a
            className="underline decoration-white/30 underline-offset-4 hover:text-slate-200"
            href={`${API_BASE}/docs`}
            target="_blank"
            rel="noreferrer"
          >
            /docs
          </a>
        </div>
      </main>
    </div>
  )
}

function CreatePoll({ onCreate }) {
  const [question, setQuestion] = useState('')
  const [optionsRaw, setOptionsRaw] = useState('Option A\nOption B')
  const [submitting, setSubmitting] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const options = optionsRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    setSubmitting(true)
    try {
      await onCreate({ question: question.trim(), options })
      setQuestion('')
      setOptionsRaw('Option A\nOption B')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <div className="border-b border-white/10 px-4 py-3">
        <div className="text-sm font-semibold text-slate-100">Create poll</div>
        <div className="mt-1 text-xs text-slate-300/70">
          Provide a question and at least 2 options (one per line).
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4 p-4">
        <div className="space-y-2">
          <FieldLabel>Question</FieldLabel>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 outline-none ring-0 placeholder:text-slate-400/60 focus:border-white/20"
            placeholder="What should we build next?"
          />
        </div>

        <div className="space-y-2">
          <FieldLabel>Options</FieldLabel>
          <textarea
            value={optionsRaw}
            onChange={(e) => setOptionsRaw(e.target.value)}
            rows={6}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-400/60 focus:border-white/20"
          />
        </div>

        <button
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Creating…' : 'Create poll'}
        </button>
      </form>
    </Card>
  )
}

function PollDetails({ poll, fallbackQuestion, onVote }) {
  if (!poll) {
    return (
      <Card className="h-full">
        <div className="border-b border-white/10 px-4 py-3">
          <div className="text-sm font-semibold text-slate-100">Poll details</div>
          <div className="mt-1 text-xs text-slate-300/70">
            Select a poll from the left.
          </div>
        </div>
        <div className="p-4 text-sm text-slate-300/80">
          {fallbackQuestion ? (
            <div>
              Loading <span className="font-medium">{fallbackQuestion}</span>…
            </div>
          ) : (
            <div>No poll selected.</div>
          )}
        </div>
      </Card>
    )
  }

  const totalVotes = poll.options.reduce((sum, o) => sum + (o.votes || 0), 0)

  return (
    <Card>
      <div className="border-b border-white/10 px-4 py-3">
        <div className="text-sm font-semibold text-slate-100">Poll details</div>
        <div className="mt-1 text-xs text-slate-300/70">
          {totalVotes} total votes
        </div>
      </div>

      <div className="space-y-4 p-4">
        <div className="text-xl font-semibold tracking-tight text-white">
          {poll.question}
        </div>

        <div className="space-y-2">
          {poll.options.map((o, idx) => {
            const pct = totalVotes ? Math.round((o.votes / totalVotes) * 100) : 0
            return (
              <div
                key={o._id}
                className="rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-100">
                      {o.text}
                    </div>
                    <div className="mt-1 text-xs text-slate-300/70">
                      {o.votes} votes · {pct}%
                    </div>
                  </div>
                  <button
                    onClick={() => onVote(idx)}
                    className="shrink-0 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                  >
                    Vote
                  </button>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-indigo-500/70"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

export default App
