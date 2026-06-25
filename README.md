# 讲华语 · Mandarin Sales Assistant

A sales-aware English→Mandarin helper for cold calls at **Skills Development
Academy** ([sda.edu.sg](https://sda.edu.sg)). Instead of literal translation,
you type a short **keyword** (or tap a **preset**) and it gives you something
natural to *say* to a Mandarin-speaking prospect — designed to spark curiosity
and steer toward an in-person meeting with your senior.

Every response shows three things:

1. **Hanzi** (汉字) — what to say
2. **Pinyin** (拼音, tone-marked) — how to say it
3. **English** — what you're saying

It also has a **🔊 Speak** button (zh-CN text-to-speech) and **⧉ Copy**.

## How it works (Hybrid engine)

- **Presets** — a curated library (intro, construction, beauty, hawker/F&B,
  retail, email, courses, subsidy, cost, objections, arrange-meeting). Instant
  and offline.
- **Scheduling** — typing `Schedule Monday 10am`, or using the day/time picker,
  computes the actual upcoming date and produces e.g. `您6月29日星期一上午10点有空吗？`.
- **AI fallback** — any free-text keyword not in the library is sent to
  **DeepSeek**, which "thinks" on your behalf and returns a short, on-brand
  Mandarin line. The API key stays server-side.

## Setup

```bash
npm install
cp .env.example .env        # then put your DeepSeek key in .env
npm start                   # http://localhost:3000
```

`DEEPSEEK_API_KEY` is only needed for the AI fallback — presets and scheduling
work without it.

## Examples

| You type | App says (Hanzi) |
| --- | --- |
| `intro` | 你好，我叫Bryan，来自 Skills Development Academy… |
| `construction` | 建筑公司同样可以利用人工智能… |
| `schedule meeting` | 很高兴您感兴趣。我无法在电话里详细说明所有细节，但我可以安排您与我的上级会面… |
| `Schedule Monday 10am` | 您6月29日星期一上午10点有空吗？ |

## Adding / editing presets

Edit the `PRESETS` array in [`public/app.js`](public/app.js). Each entry needs
`hanzi` + `english` and a list of matching `keywords` — pinyin is generated
automatically.

## Project layout

```
server.js          Express server + DeepSeek proxy (/api/generate)
public/            Front-end (index.html, style.css, app.js)
legacy/            Previous alumni-network visualization
```
